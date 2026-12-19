import { execFile, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { filtrarFlagsGcc } from './src/utils/flagsGcc.js';
import { buildSandboxedEnv } from './src/utils/security.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUILDS_DIR = path.join(__dirname, '.c_builds');
const MAX_BODY_BYTES = 256 * 1024;
const MAX_OUTPUT_BYTES = 256 * 1024;

// El cliente razona con números de señal (11 = SIGSEGV), no con nombres.
const SIGNALS = { SIGSEGV: 11, SIGABRT: 6, SIGFPE: 8, SIGBUS: 7, SIGILL: 4, SIGTERM: 15, SIGKILL: 9 };

if (!fs.existsSync(BUILDS_DIR)) {
  fs.mkdirSync(BUILDS_DIR, { recursive: true });
}

export function setupLocalCompiler(server) {
  server.middlewares.use(async (req, res, next) => {
    if (req.url === '/api/compile-local' && req.method === 'POST') {
      let body = '';
      let size = 0;
      let aborted = false;

      req.on('data', (chunk) => {
        size += chunk.length;
        if (size > MAX_BODY_BYTES) {
          aborted = true;
          res.writeHead(413, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            compileError: 'El código enviado supera el límite permitido (256 KB).',
            stdout: '',
            stderr: '',
            exitCode: -1,
          }));
          req.destroy();
          return;
        }
        body += chunk;
      });

      req.on('end', async () => {
        if (aborted) return;
        try {
          const {
            code,
            args = [],
            stdin = '',
            compilerOptionRaw = '',
            strictMoulinette = true,
            timeoutMs = 3000,
          } = JSON.parse(body || '{}');

          const result = await compileAndRunLocal(code, args, {
            stdin,
            compilerOptionRaw,
            strictMoulinette,
            timeoutMs,
          });
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        } catch (err) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            compileError: `Error interno de compilación local: ${err.message}`,
            stdout: '',
            stderr: '',
            exitCode: -1,
          }));
        }
      });
    } else {
      next();
    }
  });
}

function compileAndRunLocal(code, args, options = {}) {
  const { stdin = '', compilerOptionRaw = '', strictMoulinette = true, timeoutMs = 3000 } = options;
  return new Promise((resolve) => {
    if (!code || typeof code !== 'string') {
      return resolve({
        compileError: 'No se proporcionó código C para compilar.',
        stdout: '',
        stderr: '',
        exitCode: -1,
        signal: null,
      });
    }

    const fileId = `${Date.now()}_${Math.floor(Math.random() * 100000)}`;
    const sourcePath = path.join(BUILDS_DIR, `temp_${fileId}.c`);
    const binaryPath = path.join(BUILDS_DIR, `bin_${fileId}`);

    try {
      fs.writeFileSync(sourcePath, code, 'utf8');
    } catch (e) {
      return resolve({
        compileError: `Error al crear archivo temporal: ${e.message}`,
        stdout: '',
        stderr: '',
        exitCode: -1,
        signal: null,
      });
    }

    const flags = strictMoulinette ? ['-Wall', '-Wextra', '-Werror'] : [];
    const { flags: extraFlags, ignorados: flagsIgnorados } = filtrarFlagsGcc(compilerOptionRaw, flags);
    flags.push(...extraFlags);

    const argvGcc = [...flags, sourcePath, '-o', binaryPath];
    const avisoFlags = flagsIgnorados.length
      ? `[Opciones del compilador ignoradas: ${flagsIgnorados.join(' ')}]`
      : '';

    // execFile sin shell: previene inyección de comandos vía compilerOptionRaw
    execFile('gcc', argvGcc, { timeout: 10000, env: buildSandboxedEnv(BUILDS_DIR) }, (error, stdout, stderr) => {
      try { fs.unlinkSync(sourcePath); } catch {}

      if (error) {
        if (
          error.message.includes('not recognized') ||
          error.message.includes('CommandNotFoundException') ||
          error.message.includes('ENOENT')
        ) {
          resolve({
            compilerUnavailable: true,
            compileError: `El compilador 'gcc' no está instalado o no se encuentra en el PATH del sistema.\nPara compilar localmente, instala MinGW o WSL y añádelo al PATH.`,
            stdout: '',
            stderr: '',
            exitCode: -1,
          });
          return;
        }

        resolve({
          compileError: [avisoFlags, stderr || stdout || error.message].filter(Boolean).join('\n'),
          stdout: '',
          stderr: '',
          exitCode: -1,
          flagsIgnorados,
        });
        return;
      }

      let programStdout = '';
      let programStderr = '';
      const safeArgs = (Array.isArray(args) ? args : []).map((a) => String(a ?? ''));
      const clampedTimeout = Math.max(500, Math.min(Number(timeoutMs) || 3000, 6000));
      const child = spawn(binaryPath, safeArgs, {
        cwd: BUILDS_DIR,
        env: buildSandboxedEnv(BUILDS_DIR),
        timeout: clampedTimeout,
      });

      if (child.stdin) {
        child.stdin.on('error', () => {});
        child.stdin.end(String(stdin ?? ''));
      }

      child.stdout.on('data', (data) => {
        if (programStdout.length < MAX_OUTPUT_BYTES) {
          programStdout += data.toString();
        }
      });

      child.stderr.on('data', (data) => {
        if (programStderr.length < MAX_OUTPUT_BYTES) {
          programStderr += data.toString();
        }
      });

      child.on('error', (spawnErr) => {
        try { fs.unlinkSync(binaryPath); } catch {}
        resolve({
          compileError: `Error al ejecutar el binario: ${spawnErr.message}`,
          stdout: programStdout,
          stderr: programStderr,
          exitCode: -1,
        });
      });

      child.on('close', (exitCode, signal) => {
        try { fs.unlinkSync(binaryPath); } catch {}

        const porTiempo = signal === 'SIGTERM' || signal === 'SIGKILL' || child.killed;
        if (porTiempo) {
          resolve({
            compileError: 'Ejecución cancelada: tiempo excedido (posible bucle infinito).',
            stdout: programStdout,
            stderr: programStderr,
            exitCode: -1,
            signal: null,
            isTimeout: true,
          });
        } else {
          resolve({
            compileError: null,
            stdout: programStdout,
            stderr: [avisoFlags, programStderr].filter(Boolean).join('\n'),
            exitCode: exitCode ?? 0,
            signal: signal ? SIGNALS[signal] ?? null : null,
            isTimeout: false,
            flagsIgnorados,
          });
        }
      });
    });
  });
}
