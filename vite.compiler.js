import { exec, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BUILDS_DIR = path.join(__dirname, '.c_builds');

// El cliente razona con números de señal (11 = SIGSEGV), no con nombres.
const SIGNALS = { SIGSEGV: 11, SIGABRT: 6, SIGFPE: 8, SIGBUS: 7, SIGILL: 4, SIGTERM: 15, SIGKILL: 9 };

// Asegurar que exista el directorio de compilación
if (!fs.existsSync(BUILDS_DIR)) {
  fs.mkdirSync(BUILDS_DIR, { recursive: true });
}

export function setupLocalCompiler(server) {
  server.middlewares.use(async (req, res, next) => {
    if (req.url === '/api/compile-local' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => {
        body += chunk;
      });

      req.on('end', async () => {
        try {
          const {
            code,
            args = [],
            stdin = '',
            compilerOptionRaw = '',
            strictMoulinette = true,
            timeoutMs = 3000,
          } = JSON.parse(body);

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
            exitCode: -1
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
    const fileId = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const sourcePath = path.join(BUILDS_DIR, `temp_${fileId}.c`);
    const binaryPath = path.join(BUILDS_DIR, `temp_${fileId}.exe`);

    // Escribir el código en un archivo temporal
    fs.writeFileSync(sourcePath, code, 'utf8');

    // Banderas de la moulinette de 42. `strictMoulinette: false` las relaja
    // para poder trazar código instrumentado, que genera avisos propios.
    const base = strictMoulinette ? '-Wall -Wextra -Werror' : '';
    const extra = String(compilerOptionRaw || '').split(/[\s\n]+/).filter(Boolean).join(' ');
    const compileCmd = `gcc ${base} ${extra} "${sourcePath}" -o "${binaryPath}"`;

    exec(compileCmd, { timeout: 10000 }, (error, stdout, stderr) => {
      // Limpiar archivo .c
      try { fs.unlinkSync(sourcePath); } catch (e) {}

      if (error) {
        // Si no se encuentra gcc
        if (error.message.includes('not recognized') || error.message.includes('CommandNotFoundException') || error.message.includes('ENOENT')) {
          resolve({
            compilerUnavailable: true,
            compileError: `El compilador 'gcc' no está instalado o no se encuentra en el PATH del sistema.\nPara compilar localmente, instala MinGW o WSL y añádelo al PATH.`,
            stdout: '',
            stderr: '',
            exitCode: -1
          });
          return;
        }

        // Error de compilación estándar
        resolve({
          compileError: stderr || stdout || error.message,
          stdout: '',
          stderr: '',
          exitCode: -1
        });
        return;
      }

      // Ejecutar el binario con argumentos y timeout para evitar bucles infinitos (3 segundos)
      let programStdout = '';
      let programStderr = '';
      let killedByTimeout = false;

      const safeArgs = (Array.isArray(args) ? args : []).map((a) => String(a ?? ''));
      const child = spawn(binaryPath, safeArgs, { timeout: Math.max(500, Number(timeoutMs) || 3000) });

      // El cliente manda `stdin` y antes se tiraba a la basura: los ejercicios
      // que leen de la entrada estándar se quedaban colgados hasta el timeout.
      if (child.stdin) {
        child.stdin.on('error', () => {});
        child.stdin.end(String(stdin ?? ''));
      }

      child.stdout.on('data', (data) => {
        programStdout += data.toString();
      });

      child.stderr.on('data', (data) => {
        programStderr += data.toString();
      });

      // Manejar timeout
      child.on('error', (spawnErr) => {
        try { fs.unlinkSync(binaryPath); } catch (e) {}
        resolve({
          compileError: `Error al ejecutar el binario: ${spawnErr.message}`,
          stdout: programStdout,
          stderr: programStderr,
          exitCode: -1
        });
      });

      child.on('close', (code, signal) => {
        // Limpiar ejecutable
        try { fs.unlinkSync(binaryPath); } catch (e) {}

        const porTiempo = signal === 'SIGTERM' || signal === 'SIGKILL' || child.killed;
        if (porTiempo) {
          resolve({
            compileError: 'Ejecución cancelada: tiempo excedido (posible bucle infinito).',
            stdout: programStdout,
            stderr: programStderr,
            exitCode: -1,
            signal: null,
            isTimeout: true
          });
        } else {
          // `signal` viaja al cliente: un SIGSEGV (11) es información valiosa
          // para el alumno, no un fallo que haya que esconder.
          resolve({
            compileError: null,
            stdout: programStdout,
            stderr: programStderr,
            exitCode: code ?? 0,
            signal: signal ? SIGNALS[signal] ?? null : null,
            isTimeout: false
          });
        }
      });
    });
  });
}
