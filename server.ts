import express from 'express';
import path from 'path';
import fs from 'fs';
import os from 'os';
import zlib from 'zlib';
import { exec, execFile, spawn } from 'child_process';
import { GoogleGenAI, GenerateVideosOperation } from '@google/genai';
import { filtrarFlagsGcc } from './src/utils/flagsGcc.js';
import { comandoDe } from './src/utils/comandosTerminal.js';
import { buildSystemInstruction, buildUserPrompt } from './src/utils/tutorPrompt.js';
import { generateSocraticResponse } from './src/utils/socraticTutor.js';
import {
  buildSandboxedEnv,
  createRateLimiter,
  isSafeGoogleApiUri,
  isValidGeminiOperationName,
  validateTerminalCommand,
} from './src/utils/security.js';
import { createStripeDonationSession, resolveReturnOrigin } from './src/utils/stripeCheckout.js';
import { processSuggestion } from './src/utils/suggestionsService.js';

const BUILDS_DIR = path.join(os.tmpdir(), '42_exam_c_builds');

try {
  if (!fs.existsSync(BUILDS_DIR)) {
    fs.mkdirSync(BUILDS_DIR, { recursive: true });
  }
} catch (e) {
  console.warn('Could not initialize BUILDS_DIR:', e);
}

function getAiClient(customKey?: string) {
  const rawKey = customKey?.trim() || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!rawKey) return null;
  const apiKey = rawKey.replace(/^["']|["']$/g, '').trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const CHAT_CANDIDATE_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
];

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV !== 'development';

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // ─── Cabeceras de Seguridad HTTP ───
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (isProd) {
      res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    }
    next();
  });

  // Límites de payload seguros: 1 MB por defecto, 8 MB solo en endpoints con imagen base64
  const defaultJsonParser = express.json({ limit: '1mb' });
  const mediaJsonParser = express.json({ limit: '8mb' });
  app.use((req, res, next) => {
    if (req.path === '/api/gemini/generate-image' || req.path === '/api/gemini/generate-video') {
      return mediaJsonParser(req, res, next);
    }
    return defaultJsonParser(req, res, next);
  });
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // ─── Rate Limiters por ruta ───
  const aiChatLimiter = createRateLimiter({ windowMs: 60_000, max: 30 });
  const aiMediaLimiter = createRateLimiter({ windowMs: 60_000, max: 10 });
  const compileLimiter = createRateLimiter({ windowMs: 60_000, max: 45 });
  const stripeLimiter = createRateLimiter({ windowMs: 60_000, max: 12 });
  const suggestionsLimiter = createRateLimiter({ windowMs: 60_000, max: 6 });

  // ─── API: Health Check ───
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY),
      hasStripeCheckout: Boolean(process.env.STRIPE_SECRET_KEY),
    });
  });

  // ─── API: Donaciones Voluntarias (Stripe Checkout) ───
  app.post('/api/stripe/checkout', stripeLimiter.middleware, async (req, res) => {
    try {
      const { amountCents, note } = req.body || {};
      const origin = resolveReturnOrigin(req);
      const result = await createStripeDonationSession({ amountCents, note, origin });
      if (!result.ok) {
        return res.status(result.status).json({ error: result.error, code: result.code });
      }
      return res.json({ url: result.url, sessionId: result.sessionId });
    } catch (err: any) {
      console.error('Error in /api/stripe/checkout:', err);
      return res.status(500).json({ error: 'Error interno al conectar con Stripe.' });
    }
  });

  // ─── API: Buzón de Sugerencias del Proyecto ───
  app.post('/api/suggestions', suggestionsLimiter.middleware, async (req, res) => {
    try {
      const result = await processSuggestion(req.body);
      if (!result.ok) {
        return res.status(result.status).json({ error: result.error });
      }
      return res.status(201).json({
        ok: true,
        id: result.suggestion.id,
        webhookSent: result.webhookSent,
      });
    } catch (err: any) {
      console.error('Error in /api/suggestions:', err);
      return res.status(500).json({ error: 'Error al registrar la sugerencia.' });
    }
  });

  // ─── API: Chat del Profesor 42 con Gemini + Bloques Visuales ───
  app.post('/api/gemini/chat', aiChatLimiter.middleware, async (req, res) => {
    try {
      const {
        message,
        history = [],
        context,
        exerciseContext,
        codeContext = '',
        testSummary = '',
        mode = 'guiado',
        platformProgress = null,
        customKey,
      } = req.body || {};

      const cleanMessage = String(message || '').trim().slice(0, 4000);
      if (!cleanMessage) {
        return res.status(400).json({ error: 'El mensaje no puede estar vacío.' });
      }
      const safeCodeContext = String(codeContext || '').slice(0, 16000);
      const safeTestSummary = String(testSummary || '').slice(0, 4000);

      const activeContext = context || exerciseContext || null;
      const ai = getAiClient(customKey);
      const systemInstruction = buildSystemInstruction({
        context: activeContext,
        mode,
        platformProgress,
      });
      const contextEnrichedMessage = buildUserPrompt({
        message: cleanMessage,
        codeContext: safeCodeContext,
        testSummary: safeTestSummary,
      });

      let lastApiError: string | null = null;

      if (ai) {
        const contents = (Array.isArray(history) ? history : [])
          .slice(-10)
          .filter((msg: any) => msg && (msg.text || msg.content))
          .map((msg: any) => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: String(msg.text || msg.content || '') }],
          }));

        contents.push({
          role: 'user',
          parts: [{ text: contextEnrichedMessage }],
        });

        for (const model of CHAT_CANDIDATE_MODELS) {
          try {
            const response = await ai.models.generateContent({
              model,
              contents,
              config: {
                systemInstruction,
                temperature: mode === 'directo' ? 0.35 : 0.55,
              },
            });

            const replyText = response.text;
            if (replyText && replyText.trim()) {
              return res.json({
                reply: replyText.trim(),
                modelUsed: model,
                provider: 'gemini',
                isFallback: false,
              });
            }
          } catch (apiErr: any) {
            lastApiError = apiErr?.message || String(apiErr);
            console.warn(`Model ${model} failed:`, lastApiError);
          }
        }
      }

      // Fallback pedagógico local visual e inteligente
      const fallbackReply = generateSocraticResponse({
        message,
        context: activeContext,
        code: codeContext,
        mode,
        testSummary,
        platformProgress,
      });
      return res.json({
        reply: fallbackReply,
        provider: 'local',
        isFallback: true,
        fallbackReason: ai ? (lastApiError || 'quota_or_network') : 'no_api_key',
      });
    } catch (err: any) {
      console.error('Error in /api/gemini/chat:', err);
      res.status(500).json({ error: isProd ? 'Error interno del tutor' : (err.message || 'Error interno del tutor') });
    }
  });

  // ─── API: Generador de Flashcards de Sintaxis y Resolución C (Gemini) ───
  app.post('/api/gemini/generate-flashcards', aiChatLimiter.middleware, async (req, res) => {
    try {
      const {
        topic = 'Algoritmos y Sintaxis C de Examen 42',
        exerciseId,
        level = 1,
        category = 'general', // 'sintaxis' | 'resolucion' | 'memoria_punteros' | 'casos_limite' | 'general'
        count = 3,
        customKey,
      } = req.body || {};

      const safeCount = Math.max(1, Math.min(10, Number(count) || 3));
      const safeTopic = String(topic || 'Algoritmos C').slice(0, 200);
      const ai = getAiClient(customKey);

      const flashcardSystemInstruction = `Eres un preparador experto y examinador de C para el Examen 02 (Rank 02) de la Escuela 42.
Tu objetivo es generar tarjetas de estudio técnicas (Flashcards) ultra enfocadas en:
1. SINTAXIS Y CÓDIGO REAL EN C: sintaxis exacta de operadores, punteros (* y **), casteos obligatorios (ej: (unsigned char)), llamadas a write y malloc.
2. LÓGICA DE RESOLUCIÓN PASO A PASO: cómo plantear el algoritmo mentalmente para resolver el ejercicio en el examen.
3. GESTIÓN DE MEMORIA Y CONDICIONES LÍMITE: cómo evitar Segfaults, terminadores '\\0', puntero NULL final en arrays, verificación estricta de argc.
4. TRAMPAS TÍPICAS DE LA MOULINETTE: fallos sutiles que causan KO o 0 inmediato.

PROHIBIDO:
- NO inventes historias mnemónicas ni personajes mágicos o palacios de la memoria (nada de duendes, cocinas, o analogías mágicas).
- Céntrate 100% en la sintaxis, el razonamiento algorítmico y el código C de examen.
- Devuelve EXACTAMENTE un array JSON válido con la siguiente estructura por tarjeta:
[
  {
    "titulo": "Título técnico y conciso",
    "categoria": "sintaxis" | "resolucion" | "memoria_punteros" | "casos_limite",
    "nivel": 1 | 2 | 3 | 4,
    "pregunta": "¿Pregunta clara sobre cómo resolver el ejercicio o sobre sintaxis clave?",
    "pista": "Pista conceptual corta para estimular el recuerdo",
    "codigoReto": "Snippet C con ??? o reto de análisis de código",
    "respuesta": "Explicación directa y estructurada de cómo resolverlo paso a paso",
    "codigoSolucion": "Fragmento de código C limpio, idiomático y correcto",
    "porQue": "Por qué es necesario técnicamente en C y para pasar Moulinette",
    "trampaMoulinette": "Trampa crítica que causa 0 o Segfault en el examen"
  }
]`;

      if (ai) {
        const prompt = `Genera ${safeCount} flashcards de estudio técnico para el Examen 02 de la Escuela 42.
Tema o ejercicio solicitado: "${safeTopic}"
${exerciseId ? `ID de ejercicio: "${String(exerciseId).slice(0, 80)}"` : ''}
Nivel objetivo: Nivel ${level}
Enfoque preferente: ${category === 'general' ? 'Variado (sintaxis, resolución, punteros y casos límite)' : category}

Recuerda: nada de metáforas de palacio de la memoria. Queremos preguntas sobre cómo escribir el código, cómo plantear el algoritmo, manejo de punteros/memoria y trampas de Moulinette.`;

        for (const model of CHAT_CANDIDATE_MODELS) {
          try {
            const response = await ai.models.generateContent({
              model,
              contents: prompt,
              config: {
                systemInstruction: flashcardSystemInstruction,
                responseMimeType: 'application/json',
                temperature: 0.4,
              },
            });

            const replyText = response.text;
            if (replyText) {
              let parsed = null;
              try {
                parsed = JSON.parse(replyText);
              } catch {
                const match = replyText.match(/\[[\s\S]*\]/);
                if (match) parsed = JSON.parse(match[0]);
              }
              if (Array.isArray(parsed) && parsed.length > 0) {
                const enriched = parsed.slice(0, safeCount).map((item, idx) => ({
                  id: `ia-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
                  exerciseId: exerciseId || (item.exerciseId || 'general'),
                  nivel: item.nivel || level || 2,
                  categoria: ['sintaxis', 'resolucion', 'memoria_punteros', 'casos_limite'].includes(item.categoria)
                    ? item.categoria
                    : 'resolucion',
                  titulo: item.titulo || `Técnica C: ${safeTopic}`,
                  pregunta: item.pregunta || '¿Cómo resolver este ejercicio en C?',
                  pista: item.pista || '',
                  codigoReto: item.codigoReto || '',
                  respuesta: item.respuesta || '',
                  codigoSolucion: item.codigoSolucion || '',
                  porQue: item.porQue || '',
                  trampaMoulinette: item.trampaMoulinette || '',
                  origen: 'ia',
                }));
                return res.json({ flashcards: enriched, source: 'gemini', modelUsed: model });
              }
            }
          } catch (apiErr: any) {
            console.warn(`Gemini generate-flashcards (${model}) error:`, apiErr?.message);
          }
        }
      }

      // Procedural Fallback si no hay API key o falló la llamada
      const fallbackCards = generateFallbackFlashcards(safeTopic, exerciseId, level, category, safeCount);
      return res.json({ flashcards: fallbackCards, source: 'fallback' });
    } catch (err: any) {
      console.error('Error in /api/gemini/generate-flashcards:', err);
      res.status(500).json({ error: isProd ? 'Error al generar flashcards' : (err.message || 'Error al generar flashcards') });
    }
  });

  // ─── API: Generador de Imágenes Nano Banana ───
  app.post('/api/gemini/generate-image', aiMediaLimiter.middleware, async (req, res) => {
    try {
      const { prompt, aspectRatio = '1:1', imageSize = '1K', inputImage, customKey } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'Se requiere un prompt para la imagen.' });
      }

      const ai = getAiClient(customKey);

      if (ai) {
        try {
          const modelName = inputImage ? 'gemini-3.1-flash-lite-image' : 'gemini-3.1-flash-lite-image';
          const parts: any[] = [];

          if (inputImage) {
            // Extraer base64 y mimetype
            const match = inputImage.match(/^data:(image\/[a-zA-Z]+);base64,(.+)$/);
            if (match) {
              parts.push({
                inlineData: {
                  mimeType: match[1],
                  data: match[2],
                },
              });
            }
          }

          parts.push({ text: prompt });

          const response = await ai.models.generateContent({
            model: modelName,
            contents: { parts },
            config: {
              imageConfig: {
                aspectRatio: (aspectRatio as any) || '1:1',
              },
            },
          });

          // Iterar partes para encontrar la imagen
          const candidate = response.candidates?.[0];
          if (candidate?.content?.parts) {
            for (const part of candidate.content.parts) {
              if (part.inlineData?.data) {
                const mimeType = part.inlineData.mimeType || 'image/png';
                const imageUrl = `data:${mimeType};base64,${part.inlineData.data}`;
                return res.json({ imageUrl, provider: 'nanobanana' });
              }
            }
          }
        } catch (geminiImgErr: any) {
          console.warn('Gemini Nano Banana returned error, falling back to pollinations/procedural:', geminiImgErr?.message);
        }
      }

      // Fallback robusto con Pollinations.ai (garantiza que siempre funcione)
      const cleanPrompt = encodeURIComponent(
        prompt
          .replace(/[\\/()[\]{}"']/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
      );
      const seed = Math.floor(Math.random() * 9999999);
      const pollinationsUrl = `https://image.pollinations.ai/prompt/${cleanPrompt}?width=1024&height=1024&nologo=true&seed=${seed}`;

      return res.json({ imageUrl: pollinationsUrl, provider: 'fallback' });
    } catch (err: any) {
      console.error('Error in /api/gemini/generate-image:', err);
      res.status(500).json({ error: err.message || 'Error al generar la imagen' });
    }
  });

  // ─── API: Generador de Videos con Veo ───
  app.post('/api/gemini/generate-video', aiMediaLimiter.middleware, async (req, res) => {
    try {
      const { prompt, aspectRatio = '16:9', customKey, startingImage } = req.body;
      const ai = getAiClient(customKey);
      if (!ai) {
        return res.status(400).json({ error: 'Se requiere una API Key de Gemini para generar video.' });
      }

      let operation;
      if (startingImage) {
        const match = startingImage.match(/^data:(image\/[a-zA-Z]+);base64,(.+)$/);
        operation = await ai.models.generateVideos({
          model: 'veo-3.1-lite-generate-preview',
          prompt: prompt || 'An animation of 42 school programming concepts in action',
          image: match ? {
            imageBytes: match[2],
            mimeType: match[1],
          } : undefined,
          config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: (aspectRatio as any) || '16:9',
          },
        });
      } else {
        operation = await ai.models.generateVideos({
          model: 'veo-3.1-lite-generate-preview',
          prompt,
          config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: (aspectRatio as any) || '16:9',
          },
        });
      }

      res.json({ operationName: operation.name });
    } catch (err: any) {
      console.error('Error in /api/gemini/generate-video:', err);
      res.status(500).json({ error: err.message || 'Error al iniciar generación de video' });
    }
  });

  app.post('/api/gemini/video-status', aiChatLimiter.middleware, async (req, res) => {
    try {
      const { operationName, customKey } = req.body || {};
      if (!isValidGeminiOperationName(operationName)) {
        return res.status(400).json({ error: 'Identificador de operación inválido.' });
      }
      const ai = getAiClient(customKey);
      if (!ai) return res.status(400).json({ error: 'API Key no configurada' });

      const op = new GenerateVideosOperation();
      op.name = operationName.trim();
      const updated = await ai.operations.getVideosOperation({ operation: op });
      res.json({ done: Boolean(updated.done) });
    } catch (err: any) {
      console.error('Error in /api/gemini/video-status:', err);
      res.status(500).json({ error: isProd ? 'Error al consultar el estado del video.' : err.message });
    }
  });

  app.post('/api/gemini/video-download', aiMediaLimiter.middleware, async (req, res) => {
    try {
      const { operationName, customKey } = req.body || {};
      if (!isValidGeminiOperationName(operationName)) {
        return res.status(400).json({ error: 'Identificador de operación inválido.' });
      }
      const apiKey = customKey?.trim() || process.env.GEMINI_API_KEY;
      const ai = getAiClient(customKey);
      if (!ai || !apiKey) return res.status(400).json({ error: 'API Key no configurada' });

      const op = new GenerateVideosOperation();
      op.name = operationName.trim();
      const updated = await ai.operations.getVideosOperation({ operation: op });
      const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
      if (!uri) return res.status(404).json({ error: 'Video URI no encontrada' });
      if (!isSafeGoogleApiUri(uri)) {
        return res.status(403).json({ error: 'URI de descarga de video no autorizada.' });
      }

      const videoRes = await fetch(uri, {
        headers: { 'x-goog-api-key': apiKey },
      });

      res.setHeader('Content-Type', 'video/mp4');
      if (videoRes.body) {
        const stream = videoRes.body as any;
        if (typeof stream.pipe === 'function') {
          stream.pipe(res);
        } else {
          const buffer = await videoRes.arrayBuffer();
          res.send(Buffer.from(buffer));
        }
      } else {
        res.status(500).json({ error: 'Body vacío' });
      }
    } catch (err: any) {
      console.error('Error in /api/gemini/video-download:', err);
      res.status(500).json({ error: isProd ? 'Error al descargar el video.' : err.message });
    }
  });

  // ─── API: Estado del Compilador ───
  app.get('/api/compile/status', (_req, res) => {
    exec('gcc --version', (err, stdout) => {
      if (err) {
        return res.json({ ready: false, compiler: null, error: err.message });
      }
      const firstLine = stdout.split('\n')[0];
      res.json({
        ready: true,
        compiler: firstLine,
        flags: '-Wall -Wextra -Werror (Normas 42)',
        mode: 'local-native-gcc',
      });
    });
  });

  // ─── API: Compilador Local C (Reglas Oficiales Escuela 42) ───
  app.post('/api/compile-local', compileLimiter.middleware, async (req, res) => {
    try {
      const {
        code,
        args = [],
        stdin = '',
        compilerOptionRaw = '',
        strictMoulinette = true,
        timeoutMs = 3000,
      } = req.body;

      const result = await compileAndRunLocal({
        code,
        args,
        stdin,
        compilerOptionRaw,
        strictMoulinette,
        timeoutMs,
      });
      res.json(result);
    } catch (err: any) {
      res.json({
        compileError: `Error interno de compilación local: ${err.message}`,
        stdout: '',
        stderr: '',
        exitCode: -1,
        signal: null,
      });
    }
  });

  // ─── TERMINAL Y DEPURADOR INTERACTIVO 42 ───
  const TERMINAL_BASE_DIR = path.join(os.tmpdir(), '42_terminal_workspace');
  try {
    if (!fs.existsSync(TERMINAL_BASE_DIR)) {
      fs.mkdirSync(TERMINAL_BASE_DIR, { recursive: true });
    }
  } catch (e) {}

  app.post('/api/terminal/exec', compileLimiter.middleware, async (req, res) => {
    try {
      const {
        command,
        code = '',
        filename = 'solution.c',
        sessionId = 'user',
        action = 'custom',
        args = [],
        stdin = '',
        exerciseId = '',
        tipoEntrega = 'programa',
      } = req.body;

      const safeSessionId = String(sessionId || 'user').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'user';
      const sessionDir = path.join(TERMINAL_BASE_DIR, safeSessionId);
      if (!fs.existsSync(sessionDir)) {
        fs.mkdirSync(sessionDir, { recursive: true });
      }

      // El nombre venía del cuerpo de la peticion y se usaba tal cual en un
      // path.join: `../../x` escribia fuera del directorio de la sesion. Se
      // queda solo con el nombre base y con caracteres que un fichero .c de
      // examen puede tener.
      const baseFilename = path.basename(String(filename || 'solution.c'))
        .replace(/[^a-zA-Z0-9_.-]/g, '')
        .replace(/^\.+/, '')
        .slice(0, 64) || 'solution.c';
      const safeFilename = baseFilename.endsWith('.c') ? baseFilename : `${baseFilename}.c`;
      const primaryFile = path.join(sessionDir, safeFilename);

      if (code && typeof code === 'string') {
        fs.writeFileSync(primaryFile, code, 'utf8');
        if (safeFilename !== 'solution.c') {
          fs.writeFileSync(path.join(sessionDir, 'solution.c'), code, 'utf8');
        }

        // Si es una función, creamos un main.c de apoyo si el código no incluye un main
        if (tipoEntrega === 'funcion' && !code.includes('int main(') && !code.includes('int\tmain(')) {
          const harnessMain = `/* Main de prueba generado automáticamente para ${exerciseId || 'tu función'} */
#include <unistd.h>
#include <stdlib.h>
#include <stdio.h>

// Declaración de tu función
${code.match(/[a-zA-Z0-9_*]+\s+[a-zA-Z0-9_]+\s*\([^)]*\)/)?.[0] || 'void ' + (exerciseId || 'solution') + '();'};

int main(int argc, char **argv) {
    (void)argc;
    (void)argv;
    printf("[Main de prueba 42 ejecutado con éxito]\\n");
    return 0;
}
`;
          fs.writeFileSync(path.join(sessionDir, 'main_test.c'), harnessMain, 'utf8');
        }
      }

      // Si la acción es verificación de Norminette 42
      if (action === 'norm') {
        const normReport = run42NormCheck(code, safeFilename);
        let currentFiles: string[] = [];
        try { currentFiles = fs.readdirSync(sessionDir); } catch (e) {}
        return res.json({
          stdout: normReport.stdout,
          stderr: normReport.stderr,
          exitCode: normReport.exitCode,
          signal: null,
          command: `norminette -R CheckForbiddenSourceHeader ${safeFilename}`,
          cwd: `~/42_exam/${safeSessionId}`,
          files: currentFiles,
        });
      }

      // La construccion vive en src/utils/comandosTerminal.js, donde SI se
      // puede probar que un argumento con espacios, con $ o con acentos graves
      // llega intacto al programa del alumno. Aqui dentro no se podia.
      let cmdToRun = comandoDe(action, safeFilename, args) ?? '';
      // Solo el comando que el alumno escribe a mano se mira con la lista
      // negra. Los que construimos nosotros ya van entrecomillados.
      const esLibre = !cmdToRun;
      if (esLibre) cmdToRun = String(command || '').trim();

      if (!cmdToRun) {
        let currentFiles: string[] = [];
        try { currentFiles = fs.readdirSync(sessionDir); } catch (e) {}
        return res.json({
          stdout: '',
          stderr: 'No se especificó ningún comando.',
          exitCode: 0,
          signal: null,
          command: '',
          cwd: `~/42_exam/${safeSessionId}`,
          files: currentFiles,
        });
      }

      // Validación estricta con lista blanca para comandos escritos libremente
      let validatedFree: { bin: string; args: string[] } | null = null;
      if (esLibre) {
        if (isProd && process.env.ALLOW_FREE_TERMINAL !== 'true') {
          let currentFiles: string[] = [];
          try { currentFiles = fs.readdirSync(sessionDir); } catch {}
          return res.json({
            stdout: '',
            stderr: 'En modo producción solo están habilitadas las acciones seguras del entorno 42 (compilar, ejecutar, norminette, asan).',
            exitCode: 126,
            signal: null,
            command: cmdToRun,
            cwd: `~/42_exam/${safeSessionId}`,
            files: currentFiles,
          });
        }
        const check = validateTerminalCommand(cmdToRun);
        if (!check.ok) {
          let currentFiles: string[] = [];
          try { currentFiles = fs.readdirSync(sessionDir); } catch {}
          return res.json({
            stdout: '',
            stderr: `Acceso restringido: ${check.reason}`,
            exitCode: 126,
            signal: null,
            command: cmdToRun,
            cwd: `~/42_exam/${safeSessionId}`,
            files: currentFiles,
          });
        }
        validatedFree = { bin: check.bin, args: check.args };
      }

      const sandboxEnv = buildSandboxedEnv(sessionDir, {
        ASAN_OPTIONS: 'detect_leaks=1:symbolize=1:abort_on_error=0',
      });

      const handleExecResult = (error: any, stdout: string, stderr: string) => {
        let exitCode = 0;
        let signal: string | number | null = null;

        if (error) {
          exitCode = typeof error.code === 'number' ? error.code : 1;
          if (error.killed) {
            stderr = (stderr ? stderr + '\n' : '') + '⏰ [TIMEOUT]: El comando superó los 8 segundos (posible bucle infinito o espera interactiva).';
          }
          if (error.signal) {
            signal = error.signal;
          }
        }

        // Detección de crashes comunes
        if (exitCode === 139 || stderr.includes('Segmentation fault') || stderr.includes('SIGSEGV')) {
          if (!stderr.includes('Segmentation fault')) {
            stderr += '\n⚠️ Segmentation fault (core dumped): Acceso a memoria inválido o puntero NULL.';
          }
        }

        let currentFiles: string[] = [];
        try { currentFiles = fs.readdirSync(sessionDir); } catch {}

        res.json({
          stdout: stdout || '',
          stderr: stderr || '',
          exitCode,
          signal,
          command: cmdToRun,
          cwd: `~/42_exam/${safeSessionId}`,
          files: currentFiles,
        });
      };

      if (validatedFree) {
        // Sin shell: ejecuta directamente el binario autorizado con argumentos validados
        execFile(validatedFree.bin, validatedFree.args, {
          cwd: sessionDir,
          timeout: 8000,
          maxBuffer: 512 * 1024,
          env: sandboxEnv,
        }, handleExecResult);
      } else {
        exec(cmdToRun, {
          cwd: sessionDir,
          timeout: 8000,
          maxBuffer: 512 * 1024,
          env: sandboxEnv,
        }, handleExecResult);
      }
    } catch (err: any) {
      res.status(500).json({
        stdout: '',
        stderr: `Error en la terminal: ${err.message}`,
        exitCode: 1,
        signal: null,
      });
    }
  });

  /* ─── Vite Middleware o Servidor Estático ───
     La condición era `NODE_ENV !== 'production'`, y ni `npm run dev` ni
     `npm start` ponían la variable. Así que `node dist/server.cjs` —el
     arranque de producción, el que corre sobre lo compilado— se metía por la
     rama de desarrollo y servía el `index.html` de Vite con react-refresh,
     ignorando `dist/` entero. Se vio pidiendo la raíz con curl: no traía el
     `<script src="/registerSW.js">`, así que **el service worker no se
     registraba nunca y la PWA no existía en producción**.

     Ahora el desarrollo se pide de forma explícita y lo demás es producción,
     que es lo que corresponde a un fichero que solo existe tras compilar. Los
     dos scripts de `package.json` ponen la variable igualmente. */
  if (process.env.NODE_ENV === 'development') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');

    // Compresión gzip rápida con caché en memoria para assets inmutables (/assets/*)
    const gzipCache = new Map<string, Buffer>();
    app.use((req, res, next) => {
      if (req.method !== 'GET' || !/\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))) {
        return next();
      }
      if (!/\.(?:js|css|svg|json|html|vtt)$/i.test(req.path)) return next();
      const target = path.resolve(distPath, req.path.replace(/^\/+/, ''));
      if (!target.startsWith(distPath) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        return next();
      }
      const ext = path.extname(target).toLowerCase();
      const mimeMap: Record<string, string> = {
        '.js': 'application/javascript; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.svg': 'image/svg+xml',
        '.json': 'application/json; charset=utf-8',
        '.html': 'text/html; charset=utf-8',
        '.vtt': 'text/vtt; charset=utf-8',
      };
      const isImmutable = req.path.startsWith('/assets/');
      if (isImmutable) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (ext === '.html') {
        res.setHeader('Cache-Control', 'no-cache');
      }
      res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');

      if (isImmutable && gzipCache.has(target)) {
        return res.send(gzipCache.get(target));
      }
      if (isImmutable) {
        fs.readFile(target, (err, raw) => {
          if (err) return next();
          zlib.gzip(raw, { level: 1 }, (zErr, compressed) => {
            if (zErr) return next();
            if (gzipCache.size < 120) gzipCache.set(target, compressed);
            res.send(compressed);
          });
        });
        return;
      }
      fs.createReadStream(target).pipe(zlib.createGzip({ level: 1 })).pipe(res);
    });

    app.use(express.static(distPath, {
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (/\.(?:glb|webp|png|jpg|jpeg|mp4|vtt|woff2?)$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
        } else if (filePath.endsWith('.html') || filePath.endsWith('sw.js')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    }));
    app.get('*all', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`42 Exam Prep server running on port ${PORT}`);
  });
}

interface CompileRequest {
  code: string;
  args?: string[];
  stdin?: string;
  compilerOptionRaw?: string;
  strictMoulinette?: boolean;
  timeoutMs?: number;
}

function run42NormCheck(code: string, filename: string = 'solution.c') {
  const lines = code.split('\n');
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. Longitud de línea > 80 columnas
  lines.forEach((line, idx) => {
    const expandedLen = line.replace(/\t/g, '    ').length;
    if (expandedLen > 80) {
      errors.push(`Error: LINE_TOO_LONG (line ${idx + 1}, col ${expandedLen}): Línea de ${expandedLen} caracteres (máx. 80 en Norma 42).`);
    }
  });

  // 2. Bucles 'for' prohibidos (sólo 'while' en 42)
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (/^for\s*\(/.test(trimmed) || /\s+for\s*\(/.test(line)) {
      errors.push(`Error: FOR_FORBIDDEN (line ${idx + 1}): Bucle 'for' prohibido por la Norma 42. Debes usar 'while'.`);
    }
  });

  // 3. Librerías no permitidas (ej. stdio.h)
  lines.forEach((line, idx) => {
    if (/#include\s*<stdio\.h>/.test(line)) {
      warnings.push(`Warning: FORBIDDEN_INCLUDE (line ${idx + 1}): '<stdio.h>' está prohibido si el ejercicio sólo permite 'write'. Elimina printf antes de la entrega.`);
    }
  });

  // 4. Múltiples sentencias en una misma línea
  lines.forEach((line, idx) => {
    const cleaned = line.replace(/"[^"]*"/g, '').replace(/'[^']*'/g, '').replace(/\/\/.*$/, '');
    const semicolons = (cleaned.match(/;/g) || []).length;
    if (semicolons > 1 && !line.includes('for(')) {
      warnings.push(`Warning: MULTIPLE_STATEMENTS (line ${idx + 1}): Más de una instrucción en la misma línea.`);
    }
  });

  // 5. Tamaño de función (> 25 líneas)
  let insideFunc = false;
  let funcLines = 0;
  let funcName = '';
  lines.forEach((line, idx) => {
    if (/^[a-zA-Z0-9_*]+\s+([a-zA-Z0-9_]+)\s*\([^)]*\)\s*\{?/.test(line)) {
      insideFunc = true;
      funcLines = 0;
      funcName = line.match(/[a-zA-Z0-9_]+\s*\(/)?.[0] || 'función';
    } else if (insideFunc) {
      if (line.trim() === '}') {
        if (funcLines > 25) {
          errors.push(`Error: TOO_MANY_LINES (line ${idx + 1}): ${funcName} tiene ${funcLines} líneas (el límite de la Norma 42 son 25 líneas por función).`);
        }
        insideFunc = false;
      } else {
        funcLines++;
      }
    }
  });

  const exitCode = errors.length > 0 ? 1 : 0;
  let stdout = `${filename}: OK! (Cumple la Norma 42)\n`;
  if (errors.length > 0) {
    stdout = `${filename}: KO por Norma!\n` + errors.map((e) => `  ${e}`).join('\n');
  }

  let stderr = '';
  if (warnings.length > 0) {
    stderr = warnings.map((w) => `  ${w}`).join('\n');
  }

  return { stdout, stderr, exitCode };
}

function compileAndRunLocal(params: CompileRequest): Promise<any> {
  const {
    code,
    args = [],
    stdin = '',
    compilerOptionRaw = '',
    strictMoulinette = true,
    timeoutMs = 3000,
  } = params;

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
    } catch (e: any) {
      return resolve({
        compileError: `Error al crear archivo temporal: ${e.message}`,
        stdout: '',
        stderr: '',
        exitCode: -1,
        signal: null,
      });
    }

    // Construcción de flags según las normas de la Escuela 42 (-Wall -Wextra -Werror)
    const flags: string[] = [];
    if (strictMoulinette) {
      flags.push('-Wall', '-Wextra', '-Werror');
    }

    // Si el código incluye el tracer de pasos, permitimos no usar todas las funciones o parámetros de traza
    if (code.includes('__tracer') || code.includes('__TR_PREFIX')) {
      flags.push('-Wno-unused-function', '-Wno-unused-variable', '-Wno-unused-parameter');
    }

    // Flags adicionales personalizados.
    //
    // Esto llega del cuerpo de la peticion. Tiene que parecer un flag de gcc
    // y nada mas: sin `-o`, que redirigiria el binario a donde dijera quien
    // llama, y sin rutas ni respuestas `@fichero`, que harian leer a gcc algo
    // que no es el codigo del alumno.
    const { flags: flagsExtra, ignorados: flagsIgnorados } = filtrarFlagsGcc(compilerOptionRaw, flags);
    flags.push(...flagsExtra);

    // `execFile`, no `exec`: sin shell de por medio.
    //
    // Antes esto montaba una cadena y la pasaba por `/bin/sh -c`. Los flags de
    // arriba van en esa cadena, asi que un `-O2 $(...)` en la casilla de
    // opciones del compilador se EJECUTABA en la maquina que sirve la
    // aplicacion. Con un array no hay nada que interpretar: cada elemento es
    // un argumento. Es la misma forma que ya usa la ejecucion del binario unas
    // lineas mas abajo.
    const argvGcc = [...flags, sourcePath, '-o', binaryPath];
    const compileCmd = `gcc ${argvGcc.join(' ')}`;

    const avisoFlags = flagsIgnorados.length
      ? `[Opciones del compilador ignoradas: ${flagsIgnorados.join(' ')} — solo se aceptan flags de gcc, sin rutas ni -o]`
      : '';

    execFile('gcc', argvGcc, { timeout: 8000, env: buildSandboxedEnv(BUILDS_DIR) }, (error, stdout, stderr) => {
      try { fs.unlinkSync(sourcePath); } catch (e) {}

      if (error) {
        if (
          error.message.includes('not recognized') ||
          error.message.includes('CommandNotFoundException') ||
          error.message.includes('ENOENT')
        ) {
          resolve({
            compilerUnavailable: true,
            compileError: `El compilador 'gcc' no está disponible en este entorno.\nUsa el simulador en memoria o instala MinGW/WSL para compilación nativa.`,
            stdout: '',
            stderr: '',
            exitCode: -1,
            signal: null,
          });
          return;
        }

        const rawErr = [avisoFlags, stderr || stdout || error.message].filter(Boolean).join('\n');
        resolve({
          compileError: rawErr,
          stdout: '',
          stderr: rawErr,
          exitCode: -1,
          signal: null,
          isCompilationError: true,
          flagsIgnorados,
        });
        return;
      }

      // Asegurar permisos de ejecución en Linux
      try {
        fs.chmodSync(binaryPath, 0o755);
      } catch (e) {}

      let programStdout = '';
      let programStderr = '';
      let isKilled = false;
      const MAX_OUTPUT = 256 * 1024; // 256 KB límite

      const safeArgs = args.map((a) => String(a ?? ''));
      const child = spawn(binaryPath, safeArgs, {
        cwd: BUILDS_DIR,
        env: buildSandboxedEnv(BUILDS_DIR),
      });

      const timer = setTimeout(() => {
        isKilled = true;
        try { child.kill('SIGKILL'); } catch (e) {}
      }, Math.max(1000, Math.min(timeoutMs, 6000)));

      // Enviar stdin si existe
      if (child.stdin) {
        if (stdin) {
          try {
            child.stdin.write(stdin);
          } catch (e) {}
        }
        try {
          child.stdin.end();
        } catch (e) {}
      }

      child.stdout.on('data', (data) => {
        if (programStdout.length < MAX_OUTPUT) {
          programStdout += data.toString();
        }
      });

      child.stderr.on('data', (data) => {
        if (programStderr.length < MAX_OUTPUT) {
          programStderr += data.toString();
        }
      });

      child.on('error', (spawnErr) => {
        clearTimeout(timer);
        try { fs.unlinkSync(binaryPath); } catch (e) {}
        resolve({
          compileError: `Error al ejecutar el binario: ${spawnErr.message}`,
          stdout: programStdout,
          stderr: programStderr,
          exitCode: -1,
          signal: null,
        });
      });

      child.on('close', (code, signal) => {
        clearTimeout(timer);
        try { fs.unlinkSync(binaryPath); } catch (e) {}

        if (isKilled || signal === 'SIGTERM' || signal === 'SIGKILL') {
          resolve({
            compileError: null,
            stdout: programStdout,
            stderr: (programStderr ? programStderr + '\n' : '') + 'Tiempo límite excedido (Timeout / TLE) — Posible bucle infinito o espera de input.',
            exitCode: -1,
            signal: 'SIGKILL',
            isTimeout: true,
          });
          return;
        }

        // Detección de señales críticas de 42 (Segmentation fault, Bus error, etc.)
        let fatalSignalDesc = null;
        let signalNum: number | null = null;

        if (signal === 'SIGSEGV' || code === 139) {
          signalNum = 11;
          fatalSignalDesc = 'Segmentation fault (core dumped) [KO en Moulinette: Acceso a memoria inválido o desreferenciación de NULL]';
        } else if (signal === 'SIGBUS' || code === 135) {
          signalNum = 7;
          fatalSignalDesc = 'Bus error [KO en Moulinette: Violación de memoria o alineamiento]';
        } else if (signal === 'SIGABRT' || code === 134) {
          signalNum = 6;
          fatalSignalDesc = 'Aborted (core dumped) [KO en Moulinette: Doble free o corrupción de heap/stack]';
        } else if (signal === 'SIGFPE' || code === 136) {
          signalNum = 8;
          fatalSignalDesc = 'Floating point exception [KO en Moulinette: División por cero]';
        }

        if (fatalSignalDesc && !programStderr.includes('Segmentation fault') && !programStderr.includes('Bus error')) {
          programStderr = programStderr ? `${programStderr}\n${fatalSignalDesc}` : fatalSignalDesc;
        }

        resolve({
          compileError: null,
          stdout: programStdout,
          stderr: [avisoFlags, programStderr].filter(Boolean).join('\n'),
          exitCode: code ?? 0,
          signal: signalNum,
          flagsIgnorados,
        });
      });
    });
  });
}

function generateFallbackFlashcards(topic: string, exerciseId?: string, level: number = 2, category: string = 'general', count: number = 3) {
  const tLower = (topic + ' ' + (exerciseId || '')).toLowerCase();

  const library: any[] = [
    {
      id: `fallback-${Date.now()}-1`,
      exerciseId: exerciseId || 'c_pointers',
      nivel: level || 2,
      categoria: 'memoria_punteros',
      titulo: `${topic}: Aritmética de punteros y delimitador '\\0'`,
      pregunta: `¿Cómo avanzar un puntero char *ptr hasta el final del string sin calcular la longitud previamente y evitando desbordamiento?`,
      pista: 'Usa la evaluación booleana de *ptr en la condición del bucle while.',
      codigoReto: `char *ptr = str;\nwhile (???)\n    ptr++;\n// ptr apunta ahora al byte '\\0'`,
      respuesta: `En C, el bucle \`while (*ptr) ptr++;\` evalúa el valor contenido en la dirección. Cuando llega al byte nulo '\\0' (valor numérico 0), la condición se vuelve falsa y el bucle termina inmediatamente con ptr apuntando exactamente a la terminación.`,
      codigoSolucion: `char *end = str;\n\nwhile (*end)\n    end++;\n// Ahora end apunta a '\\0', y (end - str) es exactamente la longitud`,
      porQue: `Evita tener que llamar a strlen o iterar dos veces innecesariamente. La resta de punteros (end - str) devuelve la distancia en elementos en tiempo O(1).`,
      trampaMoulinette: `Escribir \`while (ptr++)\` en lugar de \`while (*ptr)\`. Sin el asterisco desreferenciador, compruebas si la dirección de memoria no es nula, iterando hasta el fin del espacio de direcciones y provocando Segmentation Fault.`,
      origen: 'ia'
    },
    {
      id: `fallback-${Date.now()}-2`,
      exerciseId: exerciseId || 'c_syntax',
      nivel: level || 2,
      categoria: 'sintaxis',
      titulo: `${topic}: Estructura de comprobación de argc en main`,
      pregunta: `¿Cuál es el patrón canónico para un programa de examen que requiere N argumentos y debe imprimir solo '\\n' si no se cumplen?`,
      pista: 'Recuerda que argv[0] es el nombre del ejecutable. Por tanto argc para 1 argumento es 2.',
      codigoReto: `int main(int argc, char **argv) {\n    if (argc == ???) {\n        // lógica principal\n    }\n    // ¿Dónde debe ir el write de '\\n'?\n}`,
      respuesta: `Se evalúa la condición estricta \`if (argc == N + 1)\`. Toda la lógica de procesamiento se ejecuta dentro de ese bloque. Justo antes del \`return (0)\`, se coloca SIEMPRE fuera del if la llamada \`write(1, "\\n", 1);\`.`,
      codigoSolucion: `int main(int argc, char **argv)\n{\n    if (argc == 2)\n    {\n        // resolver para argv[1]\n    }\n    write(1, "\\n", 1);\n    return (0);\n}`,
      porQue: `Moulinette prueba los programas con 0 argumentos, 1 argumento y múltiples argumentos. Si metes el '\\n' dentro del if, con 0 argumentos no imprimirá nada y Moulinette marcará KO instantáneo.`,
      trampaMoulinette: `Poner write(1, "\\n", 1) dentro del if o devolver 1 en lugar de 0. Salvo que el subject diga lo contrario, main debe retornar 0.`,
      origen: 'ia'
    },
    {
      id: `fallback-${Date.now()}-3`,
      exerciseId: exerciseId || 'c_algo',
      nivel: level || 2,
      categoria: 'resolucion',
      titulo: `${topic}: Detección de caracteres alfanuméricos y banderas`,
      pregunta: `¿Cómo implementar un filtro de palabras sin usar isspace() ni ctype.h en los ejercicios de manipulación de texto de 42?`,
      pista: 'Usa una función auxiliar o expresión con los caracteres exactos permitidos: espacio, tabulación y salto de línea.',
      codigoReto: `// ¿Cómo saltar todos los espacios y tabs seguidos?\nwhile (???)\n    i++;`,
      respuesta: `En la Escuela 42 los caracteres separadores estándar son espacio (' ') y tabulación ('\\t') y en ocasiones salto de línea ('\\n'). Se filtran con: \`while (*str == ' ' || *str == '\\t' || *str == '\\n') str++;\`.`,
      codigoSolucion: `int is_sep(char c)\n{\n    return (c == ' ' || c == '\\t' || c == '\\n');\n}\n\n// Uso:\nwhile (is_sep(*str))\n    str++;`,
      porQue: `Crear una pequeña función auxiliar booleana \`is_sep(c)\` hace que el código sea modular, reduce la longitud de las líneas según la Norminette y previene olvidar el '\\t'.`,
      trampaMoulinette: `Comprobar únicamente espacios con \`c == ' '\` y olvidar las tabulaciones \`\\t\`. Moulinette siempre incluye casos de prueba con tabs.`,
      origen: 'ia'
    },
    {
      id: `fallback-${Date.now()}-4`,
      exerciseId: exerciseId || 'c_mem',
      nivel: level || 3,
      categoria: 'casos_limite',
      titulo: `${topic}: Control de desbordamiento en enteros y conversión ASCII`,
      pregunta: `Al convertir caracteres a enteros con la fórmula res = res * 10 + (*s - '0'), ¿qué ocurre si no se valida el rango o vienen signos negativos?`,
      pista: 'Usa una variable int sign = 1; y actualízala a -1 si encuentras \'-\'.',
      codigoReto: `int sign = 1;\nif (*s == '-' || *s == '+') {\n    // ¿Cómo actualizar sign?\n}`,
      respuesta: `Se inicializa \`sign = 1\`. Si el primer carácter no blanco es '-', se asigna \`sign = -1\` y se avanza el puntero. Si es '+', simplemente se avanza. Luego el acumulador suma dígitos positivos y al final se retorna \`res * sign\`.`,
      codigoSolucion: `int sign = 1;\nint res = 0;\n\nif (*s == '-' || *s == '+')\n{\n    if (*s == '-')\n        sign = -1;\n    s++;\n}\nwhile (*s >= '0' && *s <= '9')\n{\n    res = res * 10 + (*s - '0');\n    s++;\n}\nreturn (res * sign);`,
      porQue: `Esta técnica garantiza que solo se procese un signo al inicio y que cualquier carácter no numérico subsiguiente detenga la conversión limpiamente como en la libc.`,
      trampaMoulinette: `Permitir múltiples signos (ej: ++--12) cuando la especificación de examen exige el comportamiento estándar de atoi.`,
      origen: 'ia'
    }
  ];

  return library.slice(0, Math.max(1, Math.min(count, library.length)));
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
