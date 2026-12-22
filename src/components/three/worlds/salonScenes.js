import * as THREE from 'three'
import { smoothstep as _smoothstep } from '../dioramas/cocinaScenes'
import {
  createRichTile as makeTile,
  applyComicBob,
  createActionBadge,
  createSparkBurst,
  createShockRing,
} from './palaceVfx'

const smoothstep = (x) => _smoothstep(0, 1, x)

/* ─────────────────────────────────────────────────────────────────────────────
   salonScenes.js · Definición de las 19 estaciones y animaciones PBR del Salón
   (Nivel 2 · Exam Rank 02) dentro del escenario unificado `salon_mundo.glb`.

   Cada estación incluye:
   - `anchor`, `rotY`, `scale`, `cam`, `hitBox`, `markerY` (coordenadas exactas
     en Y-up de `salon_mundo.glb`, sin solapamientos).
   - `phases`: pasos reales de código C + variables en vivo.
   - `createSalonAnimators()`: constructores procedurales Three.js 60fps
     sincronizados con las articulaciones Blender (`char_body`, `char_head`,
     `char_arm_L`, `char_arm_R`).
   ──────────────────────────────────────────────────────────────────────────── */

export const SALON_WORLD_MODEL_URL = '/models/salon/salon_mundo.glb'

export const SALON_OVERVIEW_CAM = {
  tx: 0.0,
  ty: 1.35,
  tz: -0.35,
  dist: 15.8,
  yaw: 0.18,
  pitch: 0.52,
}

export const SALON_STATIONS = [
  {
    id: 'alpha_mirror',
    order: 1,
    locus: 'Espejo Mágico',
    character: 'Guardián del Espejo',
    accent: '#a855f7',
    modelUrl: '/models/salon/alpha_mirror.glb',
    anchor: [-6.12, 0.92, -2.5],
    rotY: Math.PI / 2,
    scale: 0.62,
    markerY: 1.48,
    hitBox: { w: 1.5, h: 1.8, d: 1.7, y: 0.8 },
    cam: { tx: -5.65, ty: 1.62, tz: -2.5, dist: 3.15, yaw: 1.52, pitch: 0.16 },
    phases: [
      {
        id: 0,
        label: 'Entrada',
        code: 'c = str[i]; // "abc"',
        caption: 'El Guardián toma cada letra del alfabeto frente al Espejo Mágico.',
        duration: 2.2,
        vars: [{ k: 'in', v: '"abc"' }, { k: 'out', v: '""', accent: true }],
      },
      {
        id: 1,
        label: 'a ↔ z',
        code: "c = 'a' + 'z' - c; // 'a' → 'z'",
        caption: 'Refleja la letra al extremo opuesto del alfabeto con simetría exacta.',
        duration: 2.6,
        vars: [{ k: 'c', v: "'a'" }, { k: 'reflejo', v: "'z'", accent: true }],
      },
      {
        id: 2,
        label: 'b ↔ y',
        code: "c = 'a' + 'z' - 'b'; // 'y'",
        caption: 'Cada paso desde el inicio coincide con los mismos pasos desde el final.',
        duration: 2.6,
        vars: [{ k: 'c', v: "'b'" }, { k: 'reflejo', v: "'y'", accent: true }],
      },
      {
        id: 3,
        label: 'c ↔ x',
        code: 'write(1, &c, 1); // "zyx"',
        caption: 'Mayúsculas usan \'A\'+\'Z\'-c; los demás caracteres pasan intactos.',
        duration: 2.4,
        vars: [{ k: 'in', v: '"abc"' }, { k: 'out', v: '"zyx"', accent: true }],
      },
    ],
  },
  {
    id: 'camel_to_snake',
    order: 2,
    locus: 'Alfombra',
    character: 'El Camello',
    accent: '#f59e0b',
    modelUrl: '/models/salon/camel_to_snake.glb',
    anchor: [-2.15, 0.03, 2.35],
    rotY: 0.34,
    scale: 0.72,
    markerY: 1.48,
    hitBox: { w: 2.0, h: 1.6, d: 1.8, y: 0.72 },
    cam: { tx: -1.9, ty: 0.88, tz: 2.35, dist: 3.3, yaw: 0.34, pitch: 0.28 },
    phases: [
      {
        id: 0,
        label: 'Camina',
        code: 'while (s[i]) // "hereIsA"',
        caption: 'El Camello avanza tranquilo mientras lee minúsculas en la alfombra.',
        duration: 2.2,
        vars: [{ k: 's[i]', v: "'e'" }, { k: 'out', v: '"here"' }],
      },
      {
        id: 1,
        label: '¡MAYÚS!',
        code: "if (s[i] >= 'A' && s[i] <= 'Z')",
        caption: '¡Tropieza con la joroba \'I\'! Detecta una mayúscula y frena en seco.',
        duration: 2.5,
        vars: [{ k: 's[i]', v: "'I'", accent: true }, { k: 'evento', v: 'tropiezo' }],
      },
      {
        id: 2,
        label: "Suelta '_'",
        code: "write(1, \"_\", 1); c += 32;",
        caption: 'Suelta un guion bajo \'_\' y rebaja \'I\' → \'i\' sumando 32 en ASCII.',
        duration: 2.8,
        vars: [{ k: 'emite', v: "'_' + 'i'", accent: true }, { k: 'out', v: '"here_i"' }],
      },
      {
        id: 3,
        label: 'snake_case',
        code: '// "hereIsA" → "here_is_a"',
        caption: 'Cada mayúscula se convierte en _minúscula dejando la cadena en snake_case.',
        duration: 2.4,
        vars: [{ k: 'out', v: '"here_is_a"', accent: true }],
      },
    ],
  },
  {
    id: 'do_op',
    order: 3,
    locus: 'Mesita',
    character: 'La Calculadora',
    accent: '#10b981',
    modelUrl: '/models/salon/do_op.glb',
    anchor: [-0.15, 0.62, 1.05],
    rotY: 0.06,
    scale: 0.56,
    markerY: 1.25,
    hitBox: { w: 1.6, h: 1.3, d: 1.4, y: 0.55 },
    cam: { tx: -0.15, ty: 1.18, tz: 1.05, dist: 2.9, yaw: 0.1, pitch: 0.34 },
    phases: [
      {
        id: 0,
        label: 'atoi(a, b)',
        code: 'a = atoi(av[1]); b = atoi(av[3]);',
        caption: 'Convierte los dos argumentos de texto en enteros: a = 42 y b = 8.',
        duration: 2.3,
        vars: [{ k: 'a', v: '42' }, { k: 'op', v: "'+'", accent: true }, { k: 'b', v: '8' }],
      },
      {
        id: 1,
        label: 'switch(op)',
        code: "if (op == '+') res = a + b;",
        caption: 'Gira la manivela y selecciona la operación exacta entre + - * / %.',
        duration: 2.6,
        vars: [{ k: 'expr', v: '42 + 8', accent: true }, { k: 'res', v: '50' }],
      },
      {
        id: 2,
        label: 'printf',
        code: 'printf("%d\\n", res); // 50',
        caption: 'Imprime el entero resultante seguido de salto de línea.',
        duration: 2.4,
        vars: [{ k: 'stdout', v: '50', accent: true }],
      },
    ],
  },
  {
    id: 'max',
    order: 4,
    locus: 'Estantería',
    character: 'Guardián de la Cima',
    accent: '#ef4444',
    modelUrl: '/models/salon/max.glb',
    anchor: [-3.7, 0.0, -3.52],
    rotY: 0.16,
    scale: 0.66,
    markerY: 1.95,
    hitBox: { w: 2.0, h: 2.0, d: 1.6, y: 0.95 },
    cam: { tx: -3.65, ty: 1.28, tz: -3.45, dist: 3.45, yaw: 0.18, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'res = tab[0]',
        code: 'if (len == 0) return (0); res = tab[0];',
        caption: 'Toma tab[0] = 14 como récord inicial (nunca 0, por si hay negativos).',
        duration: 2.3,
        vars: [{ k: 'i', v: '0' }, { k: 'res', v: '14', accent: true }],
      },
      {
        id: 1,
        label: 'Nuevo récord',
        code: 'if (tab[i] > res) res = tab[i];',
        caption: 'Al llegar a 92 supera 14: el Guardián escala a la cima y clava la bandera.',
        duration: 2.8,
        vars: [{ k: 'tab[1]', v: '92', accent: true }, { k: 'res', v: '92', accent: true }],
      },
      {
        id: 2,
        label: 'Verifica resto',
        code: 'while (++i < len) // 37, 88, 51',
        caption: 'Recorre el resto de pilares: ninguno supera 92, la bandera no se mueve.',
        duration: 2.6,
        vars: [{ k: 'max', v: '92', accent: true }, { k: 'return', v: '92' }],
      },
    ],
  },
  {
    id: 'ft_atoi',
    order: 5,
    locus: 'Sillón',
    character: 'Traductor Relojero',
    accent: '#3b82f6',
    modelUrl: '/models/salon/ft_atoi.glb',
    anchor: [2.25, 0.55, -0.55],
    rotY: -0.42,
    scale: 0.62,
    markerY: 1.4,
    hitBox: { w: 1.8, h: 1.6, d: 1.7, y: 0.75 },
    cam: { tx: 2.15, ty: 1.22, tz: -0.5, dist: 3.15, yaw: -0.4, pitch: 0.24 },
    phases: [
      {
        id: 0,
        label: 'Salta espacios',
        code: "while (*s == ' ' || (*s >= 9 && *s <= 13)) s++;",
        caption: 'El Relojero ignora espacios y tabulaciones iniciales con su monóculo.',
        duration: 2.3,
        vars: [{ k: 's', v: '"  -42"' }, { k: 'sign', v: '+1' }],
      },
      {
        id: 1,
        label: 'Un solo signo',
        code: "if (*s == '-') sign = -1; // solo uno",
        caption: 'Lee como máximo un \'+\' o \'-\' y gira la rueda de signo a -1.',
        duration: 2.5,
        vars: [{ k: 'char', v: "'-'", accent: true }, { k: 'sign', v: '-1', accent: true }],
      },
      {
        id: 2,
        label: 'res = res*10+d',
        code: "res = res * 10 + (*s - '0');",
        caption: 'Acumula cada dígito: 0→4→42 multiplicando por 10 y sumando (*s - \'0\').',
        duration: 2.8,
        vars: [{ k: 'res', v: '42', accent: true }, { k: 'sign', v: '-1' }],
      },
      {
        id: 3,
        label: 'return res*sign',
        code: 'return (res * sign); // -42',
        caption: 'Aplica el signo guardado y devuelve el entero -42 exacto.',
        duration: 2.2,
        vars: [{ k: 'return', v: '-42', accent: true }],
      },
    ],
  },
  {
    id: 'ft_strcmp',
    order: 6,
    locus: 'Consola · Balanza',
    character: 'Balanza de Bronce',
    accent: '#eab308',
    modelUrl: '/models/salon/ft_strcmp.glb',
    anchor: [2.55, 0.95, -4.42],
    rotY: -0.04,
    scale: 0.58,
    markerY: 1.38,
    hitBox: { w: 1.6, h: 1.5, d: 1.4, y: 0.65 },
    cam: { tx: 2.55, ty: 1.52, tz: -4.2, dist: 2.95, yaw: -0.06, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Empate i=0,1',
        code: 'while (s1[i] && s1[i] == s2[i]) i++;',
        caption: 'Mientras \'a\'==\'a\' y \'b\'==\'b\', los platillos de la balanza siguen nivelados.',
        duration: 2.5,
        vars: [{ k: 's1', v: '"abc"' }, { k: 's2', v: '"abg"' }, { k: 'i', v: '0→1' }],
      },
      {
        id: 1,
        label: '¡Desempate!',
        code: "s1[2] ('c'=99) != s2[2] ('g'=103)",
        caption: 'En i=2 la balanza se inclina: \'g\' pesa más en ASCII que \'c\'.',
        duration: 2.7,
        vars: [{ k: 's1[2]', v: '99', accent: true }, { k: 's2[2]', v: '103', accent: true }],
      },
      {
        id: 2,
        label: 'Resta exacta',
        code: 'return ((unsigned char)s1[i] - (unsigned char)s2[i]);',
        caption: 'Devuelve 99 - 103 = -4 usando unsigned char para evitar signos raros.',
        duration: 2.5,
        vars: [{ k: 'return', v: '-4', accent: true }],
      },
    ],
  },
  {
    id: 'ft_strcspn',
    order: 7,
    locus: 'Puerta',
    character: 'Guardia de la Puerta',
    accent: '#ef4444',
    modelUrl: '/models/salon/ft_strcspn.glb',
    anchor: [5.85, 0.0, 2.15],
    rotY: -Math.PI / 2 - 0.16,
    scale: 0.72,
    markerY: 1.62,
    hitBox: { w: 1.8, h: 1.9, d: 1.8, y: 0.85 },
    cam: { tx: 5.4, ty: 1.08, tz: 2.15, dist: 3.35, yaw: -1.42, pitch: 0.2 },
    phases: [
      {
        id: 0,
        label: 'Pasos seguros',
        code: 'while (s[i]) // "h,e,l,l" libres',
        caption: 'Los caracteres h, e, l, l no están en reject="ox": pasan y suman i.',
        duration: 2.6,
        vars: [{ k: 's', v: '"hello"' }, { k: 'reject', v: '"ox"' }, { k: 'i', v: '0→4' }],
      },
      {
        id: 1,
        label: '¡Prohibido!',
        code: "if (s[i] == reject[j]) return (i); // 'o'",
        caption: '¡Alto! \'o\' choca contra el escudo rojo STOP del Guardia en la puerta.',
        duration: 2.7,
        vars: [{ k: 's[4]', v: "'o'", accent: true }, { k: 'bloqueo', v: 'STOP', accent: true }],
      },
      {
        id: 2,
        label: 'return 4',
        code: 'return (4); // prefijo seguro',
        caption: 'Devuelve la longitud del tramo inicial sin ningún carácter prohibido.',
        duration: 2.3,
        vars: [{ k: 'return', v: '4', accent: true }],
      },
    ],
  },
  {
    id: 'ft_strdup',
    order: 8,
    locus: 'Clonadora',
    character: 'La Clonadora',
    accent: '#8b5cf6',
    modelUrl: '/models/salon/ft_strdup.glb',
    anchor: [5.65, 0.88, -1.65],
    rotY: -Math.PI / 2,
    scale: 0.62,
    markerY: 1.38,
    hitBox: { w: 1.6, h: 1.5, d: 1.6, y: 0.68 },
    cam: { tx: 5.25, ty: 1.5, tz: -1.65, dist: 3.05, yaw: -1.52, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Mide len',
        code: 'while (src[len]) len++; // len = 3',
        caption: 'Escanea "42!" para calcular cuántos bytes exactos necesita reservar.',
        duration: 2.2,
        vars: [{ k: 'src', v: '"42!"' }, { k: 'len', v: '3', accent: true }],
      },
      {
        id: 1,
        label: 'malloc(len+1)',
        code: 'dup = malloc(sizeof(char) * (len + 1));',
        caption: 'Reserva un bloque nuevo en el heap con hueco extra (+1) para el \'\\0\'.',
        duration: 2.6,
        vars: [{ k: 'bytes', v: '4', accent: true }, { k: 'dup', v: '0x7f…' }],
      },
      {
        id: 2,
        label: 'Clona + \\0',
        code: "dup[i] = src[i]; dup[len] = '\\0';",
        caption: 'Los rayos cian y esmeralda copian cada letra y sellan el clon con \'\\0\'.',
        duration: 2.8,
        vars: [{ k: 'dup', v: '"42!\\0"', accent: true }],
      },
    ],
  },
  {
    id: 'ft_strpbrk',
    order: 9,
    locus: 'Pecera',
    character: 'El Pescador',
    accent: '#06b6d4',
    modelUrl: '/models/salon/ft_strpbrk.glb',
    anchor: [0.25, 2.21, -4.38],
    rotY: 0.02,
    scale: 0.56,
    markerY: 1.15,
    hitBox: { w: 2.0, h: 2.2, d: 1.6, y: -0.25 },
    cam: { tx: 0.25, ty: 2.08, tz: -4.15, dist: 3.55, yaw: 0.05, pitch: 0.14 },
    phases: [
      {
        id: 0,
        label: 'Lanza anzuelo',
        code: 'while (*s1) // s1="code", s2="aeiou"',
        caption: 'El Pescador lanza su anzuelo en la pecera buscando cualquier carácter de s2.',
        duration: 2.4,
        vars: [{ k: '*s1', v: "'c'" }, { k: 'cebo s2', v: '"aeiou"' }],
      },
      {
        id: 1,
        label: '¡Picada!',
        code: "if (*s1 == s2[j]) return ((char *)s1); // 'o'",
        caption: '¡\'o\' muerde el anzuelo! Es la primera letra de s1 presente en s2.',
        duration: 2.8,
        vars: [{ k: 'match', v: "'o'", accent: true }, { k: 'ptr', v: '&s1[1]', accent: true }],
      },
      {
        id: 2,
        label: 'Cola "ode"',
        code: '// devuelve puntero a "ode"',
        caption: 'Devuelve el puntero exacto desde el mordisco hasta el final (o NULL si nada pica).',
        duration: 2.4,
        vars: [{ k: 'return', v: '"ode"', accent: true }],
      },
    ],
  },
  {
    id: 'ft_strrev',
    order: 10,
    locus: 'Espejo Inversor',
    character: 'Manos Inversoras',
    accent: '#6366f1',
    modelUrl: '/models/salon/ft_strrev.glb',
    anchor: [-6.12, 0.92, 0.3],
    rotY: Math.PI / 2,
    scale: 0.62,
    markerY: 1.38,
    hitBox: { w: 1.5, h: 1.7, d: 1.7, y: 0.72 },
    cam: { tx: -5.65, ty: 1.58, tz: 0.3, dist: 3.15, yaw: 1.52, pitch: 0.16 },
    phases: [
      {
        id: 0,
        label: 'Extremos',
        code: 'i = 0; j = len - 1; // "HELLO"',
        caption: 'Las dos manos mágicas agarran el inicio (i=0) y el final (j=4).',
        duration: 2.2,
        vars: [{ k: 'i', v: '0 (H)' }, { k: 'j', v: '4 (O)' }],
      },
      {
        id: 1,
        label: 'Swap 0 ↔ 4',
        code: 'tmp = s[i]; s[i] = s[j]; s[j] = tmp;',
        caption: 'Intercambian H y O en el aire in-place sin reservar memoria nueva.',
        duration: 2.6,
        vars: [{ k: 'str', v: '"OELLH"', accent: true }, { k: 'i,j', v: '1, 3' }],
      },
      {
        id: 2,
        label: 'Swap 1 ↔ 3',
        code: 'while (++i < --j) // E ↔ L',
        caption: 'Avanzan hacia el centro intercambiando E y L hasta cruzarse en el medio.',
        duration: 2.6,
        vars: [{ k: 'return', v: '"OLLEH"', accent: true }],
      },
    ],
  },
  {
    id: 'inter',
    order: 11,
    locus: 'Archivador',
    character: 'Búho Archivero',
    accent: '#10b981',
    modelUrl: '/models/salon/inter.glb',
    anchor: [-1.8, 1.05, -4.42],
    rotY: 0.06,
    scale: 0.58,
    markerY: 1.35,
    hitBox: { w: 1.6, h: 1.5, d: 1.4, y: 0.65 },
    cam: { tx: -1.8, ty: 1.6, tz: -4.2, dist: 2.95, yaw: 0.08, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Marca s2',
        code: 'seen[(unsigned char)s2[j]] = 1;',
        caption: 'El Búho registra en su tabla seen[256] los caracteres presentes en s2.',
        duration: 2.3,
        vars: [{ k: 's1', v: '"padin"' }, { k: 's2', v: '"paqdn"' }],
      },
      {
        id: 1,
        label: 'Sella comunes',
        code: 'if (seen[c] == 1) { write(1,&c,1); seen[c] = 2; }',
        caption: 'Estampa con su sello de latón cada letra de s1 que también está en s2.',
        duration: 2.8,
        vars: [{ k: 'sellados', v: 'p, a, d, n', accent: true }],
      },
      {
        id: 2,
        label: 'Sin repetidos',
        code: '// seen[c] == 2 evita duplicados → "padn"',
        caption: 'Si vuelve a ver una letra ya sellada, la salta respetando el orden de s1.',
        duration: 2.4,
        vars: [{ k: 'stdout', v: '"padn"', accent: true }],
      },
    ],
  },
  {
    id: 'is_power_of_2',
    order: 12,
    locus: 'Lámpara',
    character: 'Detective Binario',
    accent: '#f59e0b',
    modelUrl: '/models/salon/is_power_of_2.glb',
    anchor: [-5.15, 0.0, -4.05],
    rotY: 0.55,
    scale: 0.68,
    markerY: 1.55,
    hitBox: { w: 1.7, h: 1.8, d: 1.7, y: 0.85 },
    cam: { tx: -5.05, ty: 1.08, tz: -3.9, dist: 3.2, yaw: 0.52, pitch: 0.2 },
    phases: [
      {
        id: 0,
        label: 'n = 8 (1 bit)',
        code: 'n = 8 → 00001000 // un solo bit en 1',
        caption: 'El Detective enfoca la Lámpara binaria: 8 tiene exactamente 1 bombilla encendida.',
        duration: 2.5,
        vars: [{ k: 'n', v: '8' }, { k: 'n-1', v: '00000111' }],
      },
      {
        id: 1,
        label: 'n & (n-1) == 0',
        code: 'return (n != 0 && (n & (n - 1)) == 0); // 1',
        caption: 'Al hacer AND entre 1000 y 0111 todo se apaga a 0 → ¡ES potencia de 2!',
        duration: 2.7,
        vars: [{ k: 'AND', v: '0', accent: true }, { k: 'return', v: '1 (Sí)', accent: true }],
      },
      {
        id: 2,
        label: 'n = 6 (2 bits)',
        code: '6 & 5 == 4 != 0 // 00000110 → return 0',
        caption: 'Con 6 hay dos bombillas encendidas: (6 & 5) no da 0 → devuelve 0.',
        duration: 2.6,
        vars: [{ k: 'n', v: '6' }, { k: 'return', v: '0 (No)', accent: true }],
      },
    ],
  },
  {
    id: 'last_word',
    order: 13,
    locus: 'Sofá',
    character: 'Detective del Sofá',
    accent: '#06b6d4',
    modelUrl: '/models/salon/last_word.glb',
    anchor: [-1.9, 0.57, -0.65],
    rotY: 0.2,
    scale: 0.62,
    markerY: 1.38,
    hitBox: { w: 2.2, h: 1.5, d: 1.7, y: 0.7 },
    cam: { tx: -1.85, ty: 1.24, tz: -0.6, dist: 3.15, yaw: 0.22, pitch: 0.24 },
    phases: [
      {
        id: 0,
        label: 'Al final',
        code: 'while (s[i]) i++; i--;',
        caption: 'El Detective salta hasta el final del sofá y apunta su foco atrás.',
        duration: 2.2,
        vars: [{ k: 's', v: '"hi  42  "' }, { k: 'i', v: '7' }],
      },
      {
        id: 1,
        label: 'Salta cola',
        code: "while (i >= 0 && (s[i]==' ' || s[i]=='\\t')) i--;",
        caption: 'Retrocede los espacios sobrantes del final hasta tocar el fin de "42".',
        duration: 2.5,
        vars: [{ k: 'end', v: '5', accent: true }, { k: 'start', v: '4' }],
      },
      {
        id: 2,
        label: 'Ilumina "42"',
        code: 'write(1, &s[start], end - start + 1);',
        caption: 'Marca el principio de la última palabra y la proyecta en orden normal.',
        duration: 2.6,
        vars: [{ k: 'stdout', v: '"42"', accent: true }],
      },
    ],
  },
  {
    id: 'print_bits',
    order: 14,
    locus: 'Radio',
    character: 'Radio Locutora',
    accent: '#f43f5e',
    modelUrl: '/models/salon/print_bits.glb',
    anchor: [4.0, 0.95, -4.42],
    rotY: 0.0,
    scale: 0.58,
    markerY: 1.35,
    hitBox: { w: 1.6, h: 1.5, d: 1.4, y: 0.65 },
    cam: { tx: 4.0, ty: 1.5, tz: -4.2, dist: 2.9, yaw: 0.0, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'i = 7..4',
        code: "bit = ((octet >> i) & 1) + '0'; // 0010",
        caption: 'La Radio barre los 4 bits altos de octet = 42 de izquierda a derecha.',
        duration: 2.6,
        vars: [{ k: 'octet', v: '42' }, { k: 'hi', v: '0010', accent: true }],
      },
      {
        id: 1,
        label: 'i = 3..0',
        code: 'while (i--) write(1, &bit, 1); // 1010',
        caption: 'Desplaza los 4 bits bajos y enciende cada LED en cian cuando el bit es 1.',
        duration: 2.6,
        vars: [{ k: 'lo', v: '1010', accent: true }, { k: 'i', v: '3→0' }],
      },
      {
        id: 2,
        label: '8 bits listos',
        code: '// stdout: "00101010" (sin \\n)',
        caption: 'Emite los 8 bits exactos de 42 sin añadir salto de línea al final.',
        duration: 2.3,
        vars: [{ k: 'stdout', v: '00101010', accent: true }],
      },
    ],
  },
  {
    id: 'reverse_bits',
    order: 15,
    locus: 'Reloj de Péndulo',
    character: 'Reloj de Péndulo',
    accent: '#3b82f6',
    modelUrl: '/models/salon/reverse_bits.glb',
    anchor: [5.32, 0.95, -4.42],
    rotY: -0.22,
    scale: 0.56,
    markerY: 1.45,
    hitBox: { w: 1.5, h: 1.6, d: 1.4, y: 0.72 },
    cam: { tx: 5.18, ty: 1.55, tz: -4.18, dist: 2.95, yaw: -0.22, pitch: 0.2 },
    phases: [
      {
        id: 0,
        label: 'Campanadas 1-4',
        code: 'res = (res << 1) | (octet & 1);',
        caption: 'En cada oscilación del péndulo empuja el último bit de octet dentro de res.',
        duration: 2.7,
        vars: [{ k: 'in', v: '00100110' }, { k: 'step', v: '1..4', accent: true }],
      },
      {
        id: 1,
        label: 'octet >>= 1',
        code: 'octet >>= 1; // repite 8 veces',
        caption: 'Desplaza octet a la derecha y res a la izquierda durante exactamente 8 ciclos.',
        duration: 2.7,
        vars: [{ k: 'step', v: '5..8', accent: true }, { k: 'res', v: '01100100' }],
      },
      {
        id: 2,
        label: 'Espejo binario',
        code: 'return (res); // 00100110 → 01100100',
        caption: 'Todos los 8 bits quedan invertidos en orden exacto.',
        duration: 2.4,
        vars: [{ k: 'return', v: '01100100', accent: true }],
      },
    ],
  },
  {
    id: 'swap_bits',
    order: 16,
    locus: 'Ventilador',
    character: 'Ventilador de Nibbles',
    accent: '#0ea5e9',
    modelUrl: '/models/salon/swap_bits.glb',
    anchor: [5.55, 0.0, 0.05],
    rotY: -Math.PI / 2,
    scale: 0.72,
    markerY: 1.52,
    hitBox: { w: 1.6, h: 1.7, d: 1.6, y: 0.75 },
    cam: { tx: 5.18, ty: 0.98, tz: 0.05, dist: 3.1, yaw: -1.55, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Dos mitades',
        code: '// HI = 0100 (rojo) | LO = 0001 (cian)',
        caption: 'Divide el byte en dos nibbles de 4 bits frente a las aspas del ventilador.',
        duration: 2.3,
        vars: [{ k: 'HI', v: '0100' }, { k: 'LO', v: '0001' }],
      },
      {
        id: 1,
        label: 'Giro 180°',
        code: '(octet >> 4) | (octet << 4)',
        caption: 'Un giro de 180° cruza las dos mitades de 4 bits en una única expresión.',
        duration: 2.8,
        vars: [{ k: '>> 4', v: '0000 0100', accent: true }, { k: '<< 4', v: '0001 0000', accent: true }],
      },
      {
        id: 2,
        label: 'Byte cruzado',
        code: 'return (0x14); // 0001 0100',
        caption: 'El nibble bajo pasa arriba y el alto baja en 1 sola línea de C.',
        duration: 2.4,
        vars: [{ k: 'return', v: '00010100', accent: true }],
      },
    ],
  },
  {
    id: 'union',
    order: 17,
    locus: 'Maceta',
    character: 'El Jardinero',
    accent: '#22c55e',
    modelUrl: '/models/salon/union.glb',
    anchor: [-5.15, 0.0, 2.75],
    rotY: 1.15,
    scale: 0.68,
    markerY: 1.52,
    hitBox: { w: 1.8, h: 1.7, d: 1.8, y: 0.78 },
    cam: { tx: -5.05, ty: 1.05, tz: 2.7, dist: 3.15, yaw: 1.15, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Planta s1',
        code: 'if (!seen[c]) { seen[c]=1; write(1,&c,1); }',
        caption: 'Riega y planta cada carácter único de s1="zpad" en la maceta.',
        duration: 2.6,
        vars: [{ k: 's1', v: '"zpad"' }, { k: 'out', v: '"zpad"', accent: true }],
      },
      {
        id: 1,
        label: 'Planta s2',
        code: '// s2="paq": p y a ya vistos, brota q',
        caption: 'Recorre s2: salta \'p\' y \'a\' (ya en seen[256]) y hace brotar \'q\'.',
        duration: 2.7,
        vars: [{ k: 's2', v: '"paq"' }, { k: 'nuevo', v: "'q'", accent: true }],
      },
      {
        id: 2,
        label: 'Unión única',
        code: '// stdout: "zpadq"',
        caption: 'Todos los caracteres de s1 y s2 en orden de aparición, sin duplicados.',
        duration: 2.3,
        vars: [{ k: 'stdout', v: '"zpadq"', accent: true }],
      },
    ],
  },
  {
    id: 'wdmatch',
    order: 18,
    locus: 'Huellas en Alfombra',
    character: 'Rastreador de Huellas',
    accent: '#14b8a6',
    modelUrl: '/models/salon/wdmatch.glb',
    anchor: [2.15, 0.03, 2.35],
    rotY: -0.38,
    scale: 0.7,
    markerY: 1.48,
    hitBox: { w: 2.0, h: 1.6, d: 1.8, y: 0.72 },
    cam: { tx: 1.9, ty: 0.88, tz: 2.35, dist: 3.3, yaw: -0.36, pitch: 0.28 },
    phases: [
      {
        id: 0,
        label: 'Busca s1 en s2',
        code: 'while (s2[j] && s1[i]) if (s1[i]==s2[j]) i++;',
        caption: 'Sigue las huellas de s1="fay" en estricto orden dentro de s2="fayour".',
        duration: 2.7,
        vars: [{ k: 's1', v: '"fay"' }, { k: 'match', v: 'f → a → y', accent: true }],
      },
      {
        id: 1,
        label: "s1[i] == '\\0'",
        code: "if (!s1[i]) write(1, s1, i);",
        caption: 'Alcanza el final \'\\0\' de s1: todas las huellas aparecieron en orden.',
        duration: 2.6,
        vars: [{ k: 's1[i]', v: "'\\0'", accent: true }, { k: 'stdout', v: '"fay"', accent: true }],
      },
    ],
  },
  {
    id: 'snake_to_camel',
    order: 19,
    locus: 'Pizarra',
    character: 'Camello de la Pizarra',
    accent: '#06b6d4',
    modelUrl: '/models/salon/snake_to_camel.glb',
    anchor: [3.95, 2.02, -4.82],
    rotY: 0.0,
    scale: 0.54,
    markerY: 1.15,
    hitBox: { w: 2.2, h: 1.5, d: 1.2, y: 0.55 },
    cam: { tx: 3.95, ty: 2.55, tz: -4.55, dist: 3.15, yaw: 0.0, pitch: 0.1 },
    phases: [
      {
        id: 0,
        label: 'Lee snake_case',
        code: 'while (s[i]) // "here_is_a"',
        caption: 'En la pizarra lee cada letra normal hasta encontrarse con un guion bajo.',
        duration: 2.3,
        vars: [{ k: 'in', v: '"here_is_a"' }, { k: 'out', v: '"here"' }],
      },
      {
        id: 1,
        label: "Borra '_' → -32",
        code: "if (s[i] == '_') { i++; c = s[i] - 32; }",
        caption: 'Borra el \'_\' con tiza mágica y eleva a MAYÚSCULA (-32) la letra siguiente.',
        duration: 2.8,
        vars: [{ k: "'_i'", v: "'I'", accent: true }, { k: "'_a'", v: "'A'", accent: true }],
      },
      {
        id: 2,
        label: 'camelCase',
        code: '// "here_is_a" → "hereIsA"',
        caption: 'La cadena queda limpia en camelCase sin ningún guion bajo.',
        duration: 2.4,
        vars: [{ k: 'stdout', v: '"hereIsA"', accent: true }],
      },
    ],
  },
]

export const SALON_STATION_BY_ID = Object.fromEntries(SALON_STATIONS.map((s) => [s.id, s]))

// Helpers compartidos ligeros
function makeGlowOrb(r, colorHex, emissiveHex = colorHex) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(r, 14, 10),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: emissiveHex,
      emissiveIntensity: 0.9,
      roughness: 0.18,
      metalness: 0.1,
    })
  )
}

function makeBitBulb(bitVal, x, y, z, scale = 0.13) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  const mat = new THREE.MeshStandardMaterial({
    color: bitVal ? 0x06b6d4 : 0x334155,
    emissive: bitVal ? 0x22d3ee : 0x0f172a,
    emissiveIntensity: bitVal ? 1.25 : 0.12,
    roughness: 0.18,
    metalness: 0.15,
  })
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(scale, 14, 10), mat)
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(scale * 0.58, scale * 0.68, scale * 0.55, 12),
    new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.25, metalness: 0.85 })
  )
  cap.position.y = -scale * 0.95
  g.add(bulb, cap)
  const setLit = (lit, colorHex = 0x22d3ee, emHex = 0x22d3ee) => {
    mat.color.setHex(lit ? colorHex : 0x334155)
    mat.emissive.setHex(lit ? emHex : 0x0f172a)
    mat.emissiveIntensity = lit ? 1.35 : 0.1
    bulb.scale.setScalar(lit ? 1.14 : 0.92)
  }
  return { group: g, bulb, mat, setLit }
}

/**
 * Construye los 19 animadores PBR simultáneos para `SalonWorld3D`.
 * Cada uno devuelve `{ setup(stationGroup, rig), update(st, phaseIdx, p, t, rig) }`.
 */
export function createSalonAnimators() {
  return {
    // 1. alpha_mirror: letras a,b,c cruzan un espejo neón pulsante y se voltean en z,y,x con chispas
    alpha_mirror: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.22, 0.72)
        root.add(g)

        const pane = new THREE.Mesh(
          new THREE.BoxGeometry(0.045, 0.92, 0.6),
          new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            emissive: 0x7c3aed,
            emissiveIntensity: 0.75,
            transparent: true,
            opacity: 0.4,
            roughness: 0.08,
            clearcoat: 1,
          })
        )
        pane.position.set(0, 0.56, 0)
        g.add(pane)

        const pairs = [
          ['a', 'z'],
          ['b', 'y'],
          ['c', 'x'],
        ]
        const leftTiles = pairs.map(([ch], i) => {
          const tile = makeTile(ch, { bg: '#3b0764', border: '#c084fc', size: 0.3 })
          tile.mesh.position.set(-0.48, 0.88 - i * 0.32, 0)
          g.add(tile.mesh)
          return tile
        })
        const rightTiles = pairs.map(([, ch], i) => {
          const tile = makeTile(ch, { bg: '#083344', border: '#22d3ee', size: 0.3 })
          tile.mesh.position.set(0.48, 0.88 - i * 0.32, 0)
          g.add(tile.mesh)
          return tile
        })
        const spark = makeGlowOrb(0.095, 0x22d3ee, 0xe879f9)
        g.add(spark)
        const sparks = createSparkBurst(g, 0xe879f9, 8)
        const badge = createActionBadge('ESPEJO a ↔ z ✨', { bg: '#2e1065', border: '#e879f9', width: 0.98, height: 0.26 })
        badge.mesh.position.set(0, 1.24, 0)
        g.add(badge.mesh)
        return { pane, leftTiles, rightTiles, spark, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.06, speed: 4.5, squash: 0.08, tilt: 0.07 })
        if (rig.loaded && rig.armL && rig.armR) {
          rig.armL.rotation.z = (rig.rest.armLRot?.z ?? 0) + Math.sin(t * 5.2) * 0.38
          rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) - Math.sin(t * 5.2) * 0.38
        }
        st.pane.material.emissiveIntensity = 0.65 + Math.sin(t * 6) * 0.3
        const activeRow = phaseIdx === 0 ? Math.floor(t * 1.5) % 3 : Math.min(2, phaseIdx - 1)
        st.leftTiles.forEach((lt, i) => {
          const rt = st.rightTiles[i]
          const yBase = 0.88 - i * 0.32
          const active = i === activeRow
          const done = i < activeRow || phaseIdx === 3
          lt.mesh.position.y = yBase + Math.sin(t * 4.5 + i) * 0.05
          rt.mesh.position.y = yBase + Math.sin(t * 4.5 + i + Math.PI) * 0.05
          rt.mesh.rotation.y = active ? Math.sin(p * Math.PI) * Math.PI : 0
          rt.mesh.scale.setScalar(active ? 1.2 + Math.sin(p * Math.PI) * 0.18 : done ? 1.04 : 0.78)
          lt.setHighlight(active)
          rt.setHighlight(active || phaseIdx === 3)
        })
        const s = phaseIdx === 0 ? (t * 0.9) % 1 : smoothstep(p)
        st.spark.visible = true
        st.spark.position.set(-0.48 + s * 0.96, 0.88 - activeRow * 0.32 + Math.sin(s * Math.PI) * 0.22, 0.1)
        st.sparks.update(t, { cx: st.spark.position.x, cy: st.spark.position.y, cz: 0.12, radius: 0.28, active: 1.0 })
        st.badge.setText(phaseIdx === 3 ? 'abc → zyx ✨' : "'z' - (c - 'a')")
        st.badge.mesh.position.y = 1.24 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 2. camel_to_snake: camello trota, tropieza exageradamente en 'I' y 'A' y deja caer '_' rojos
    camel_to_snake: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.06, 0.92)
        root.add(g)
        const chars = ['h', 'e', 'r', 'e', 'I', 's', 'A']
        const tiles = chars.map((ch, i) => {
          const isUp = ch >= 'A' && ch <= 'Z'
          const tile = makeTile(ch, {
            bg: isUp ? '#7c2d12' : '#1e293b',
            border: isUp ? '#fbbf24' : '#64748b',
            size: 0.26,
          })
          tile.mesh.position.set((i - 3) * 0.29, 0.28, 0)
          g.add(tile.mesh)
          return { tile, ch, isUp }
        })
        const under1 = makeTile('_', { bg: '#991b1b', border: '#f87171', size: 0.24 })
        under1.mesh.position.set(0.14, 0.62, 0.06)
        g.add(under1.mesh)
        const under2 = makeTile('_', { bg: '#991b1b', border: '#f87171', size: 0.24 })
        under2.mesh.position.set(0.72, 0.62, 0.06)
        g.add(under2.mesh)
        const sparks = createSparkBurst(g, 0xf87171, 8)
        const badge = createActionBadge('¡TROPIEZA! → _i 🐪', { bg: '#450a0a', border: '#fbbf24', width: 1.02, height: 0.26 })
        badge.mesh.position.set(0, 0.94, 0)
        g.add(badge.mesh)
        return { tiles, under1, under2, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        const stumble = phaseIdx === 1 ? Math.sin(p * Math.PI) : 0
        applyComicBob(rig, t, { amp: 0.065, speed: 6.2, squash: 0.09, tilt: 0.07 })
        if (rig.loaded && rig.body && rig.rest.bodyRot) {
          rig.body.rotation.x = rig.rest.bodyRot.x + stumble * 0.42
          if (rig.head) rig.head.rotation.x = (rig.rest.headRot?.x ?? 0) + stumble * 0.48 + Math.sin(t * 4) * 0.12
          if (rig.armL) rig.armL.rotation.x = (rig.rest.armLRot?.x ?? 0) + Math.sin(t * 6.5) * 0.38 + stumble * 0.55
          if (rig.armR) rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) - Math.sin(t * 6.5) * 0.38
        }
        const drop = phaseIdx >= 2 ? (phaseIdx === 2 ? smoothstep(p) : 1) : 0
        st.under1.mesh.visible = drop > 0.02
        st.under1.mesh.position.y = 0.72 - drop * 0.44 + Math.abs(Math.sin(t * 8)) * 0.05
        st.under1.mesh.rotation.z = (1 - drop) * 3.5
        st.under2.mesh.visible = phaseIdx === 3
        st.under2.mesh.position.y = 0.28 + Math.abs(Math.sin(t * 7)) * 0.08

        st.tiles.forEach((item, i) => {
          const isCapI = i === 4
          const isCapA = i === 6
          const baseX = (i - 3) * 0.29 + (i >= 4 ? drop * 0.15 : 0) + (i >= 6 && phaseIdx === 3 ? 0.15 : 0)
          item.tile.mesh.position.x = baseX
          item.tile.mesh.position.y =
            0.28 +
            Math.sin(t * 4.5 + i) * 0.03 +
            (isCapI && phaseIdx === 1 ? Math.sin(p * Math.PI) * 0.32 : 0)
          item.tile.setHighlight((isCapI && (phaseIdx === 1 || phaseIdx === 2)) || (isCapA && phaseIdx === 3))
        })
        st.sparks.update(t, { cx: 0.15, cy: 0.4, cz: 0.12, radius: 0.38, active: phaseIdx >= 1 ? 1.0 : 0.35 })
        st.badge.setText(phaseIdx === 1 ? '¡MAYÚSCULA! 💥' : phaseIdx >= 2 ? 'write("_") + c+32' : 'trota minúsculas')
        st.badge.mesh.position.y = 0.94 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 3. do_op: calculadora vibra girando manivela con chispas y hace explotar 42 + 8 → 50
    do_op: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.94, 0.28)
        root.add(g)
        const tA = makeTile('42', { bg: '#0f172a', border: '#38bdf8', size: 0.34 })
        tA.mesh.position.set(-0.48, 0.14, 0)
        const tOp = makeTile('+', { bg: '#7c2d12', border: '#f59e0b', size: 0.3 })
        tOp.mesh.position.set(0, 0.16, 0)
        const tB = makeTile('8', { bg: '#0f172a', border: '#38bdf8', size: 0.34 })
        tB.mesh.position.set(0.48, 0.14, 0)
        const tRes = makeTile('50', { bg: '#064e3b', border: '#34d399', size: 0.44 })
        tRes.mesh.position.set(0, 0.6, 0)
        g.add(tA.mesh, tOp.mesh, tB.mesh, tRes.mesh)
        const sparks = createSparkBurst(g, 0xfbbf24, 10)
        const badge = createActionBadge('42 + 8 = 50 ⚡', { bg: '#022c22', border: '#fbbf24', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 1.02, 0)
        g.add(badge.mesh)
        return { tA, tOp, tB, tRes, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: phaseIdx === 1 ? 9.5 : 4.2, squash: 0.085, tilt: 0.07 })
        if (rig.loaded && rig.armR) {
          const crank = phaseIdx === 1 ? p * Math.PI * 6 : Math.sin(t * 4) * 0.4
          rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) + crank
        }
        const s = smoothstep(p)
        st.tA.mesh.position.y = 0.14 + Math.sin(t * 5) * 0.05
        st.tB.mesh.position.y = 0.14 + Math.sin(t * 5 + 1.4) * 0.05
        st.tOp.mesh.rotation.y = phaseIdx === 1 ? s * Math.PI * 4 : Math.sin(t * 3.5) * 0.35
        st.tA.setHighlight(phaseIdx === 0)
        st.tB.setHighlight(phaseIdx === 0)
        st.tOp.setHighlight(phaseIdx === 1)
        const showRes = phaseIdx >= 2 ? 1.12 + Math.sin(t * 8) * 0.08 : phaseIdx === 1 ? Math.max(0.05, (s - 0.35) * 1.6) : 0.2
        st.tRes.mesh.scale.setScalar(showRes)
        st.tRes.mesh.position.y = 0.44 + Math.min(1, showRes) * 0.22 + Math.sin(t * 6) * 0.04
        st.tRes.setHighlight(phaseIdx >= 1)
        st.sparks.update(t, { cx: 0, cy: 0.42, cz: 0.12, radius: 0.45, active: phaseIdx >= 1 ? 1.15 : 0.4 })
        st.badge.setText(phaseIdx === 0 ? 'atoi(a) & atoi(b)' : phaseIdx === 1 ? '¡CRANK! + - * / %' : 'printf("50") ✓')
        st.badge.mesh.position.y = 1.02 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 4. max: guardián rebota y corona el pilar más alto (92) con fuegos artificiales dorados
    max: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.0, 0.78)
        root.add(g)
        const vals = [14, 92, 37, 88, 51]
        const bars = vals.map((val, i) => {
          const h = 0.28 + (val / 100) * 1.05
          const mat = new THREE.MeshStandardMaterial({
            color: i === 1 ? 0xef4444 : 0x3b82f6,
            emissive: i === 1 ? 0x991b1b : 0x1d4ed8,
            emissiveIntensity: 0.3,
            roughness: 0.26,
            metalness: 0.2,
          })
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.26, h, 0.24), mat)
          bar.position.set((i - 2) * 0.37, h / 2, 0)
          bar.castShadow = true
          const label = makeTile(String(val), { bg: '#0f172a', border: '#f59e0b', size: 0.25 })
          label.mesh.position.set((i - 2) * 0.37, h + 0.19, 0.04)
          g.add(bar, label.mesh)
          return { bar, mat, label, val, h }
        })
        const crown = makeGlowOrb(0.11, 0xfbbf24, 0xf59e0b)
        g.add(crown)
        const sparks = createSparkBurst(g, 0xfbbf24, 8)
        const badge = createActionBadge('RÉCORD = 92 👑', { bg: '#451a03', border: '#fbbf24', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 1.85, 0)
        g.add(badge.mesh)
        return { bars, crown, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.06, speed: 4.8, squash: 0.08, tilt: 0.06 })
        if (rig.loaded && rig.armR) rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + Math.sin(t * 6) * 0.32
        const scanIdx = phaseIdx === 0 ? 0 : phaseIdx === 1 ? 1 : Math.min(4, 2 + Math.floor(p * 3))
        const champIdx = phaseIdx === 0 ? 0 : 1
        st.bars.forEach((b, i) => {
          const isChamp = i === champIdx
          const isScan = i === scanIdx
          b.mat.color.setHex(isChamp ? 0xef4444 : isScan ? 0xf59e0b : 0x2563eb)
          b.mat.emissive.setHex(isChamp ? 0xef4444 : isScan ? 0xf59e0b : 0x1e3a8a)
          b.mat.emissiveIntensity = isChamp ? 0.85 + Math.sin(t * 7) * 0.25 : isScan ? 0.65 : 0.18
          const pulseY = isChamp ? Math.abs(Math.sin(t * 6)) * 0.06 : isScan ? 0.05 : 0
          b.bar.position.y = b.h / 2 + pulseY
          b.label.mesh.position.y = b.h + 0.19 + pulseY
          b.label.setHighlight(isChamp || isScan)
        })
        const cb = st.bars[champIdx]
        st.crown.position.set(cb.bar.position.x, cb.h + 0.45 + Math.sin(t * 7) * 0.07, 0.05)
        st.sparks.update(t, { cx: cb.bar.position.x, cy: cb.h + 0.4, cz: 0.08, radius: 0.36, active: 1.0 })
        st.badge.setText(phaseIdx === 0 ? 'max = tab[0] (14)' : '¡NUEVO RÉCORD 92! 👑')
        st.badge.mesh.position.y = 1.85 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 5. ft_atoi: espacios salen volando, '-' gira y dígitos caen multiplicando ×10 en -42
    ft_atoi: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.85, 0.64)
        root.add(g)
        const tokens = ['␣', '-', '4', '2']
        const tiles = tokens.map((ch, i) => {
          const tile = makeTile(ch, {
            bg: ch === '-' ? '#7f1d1d' : '#1e3a8a',
            border: ch === '-' ? '#f87171' : '#38bdf8',
            size: 0.27,
          })
          tile.mesh.position.set((i - 1.5) * 0.32, 0.36, 0)
          g.add(tile.mesh)
          return tile
        })
        const acc = makeTile('-42', { bg: '#064e3b', border: '#fbbf24', size: 0.38 })
        acc.mesh.position.set(0, -0.06, 0.12)
        g.add(acc.mesh)
        const sparks = createSparkBurst(g, 0xfbbf24, 8)
        const badge = createActionBadge('res*10 + (c-"0")', { bg: '#172554', border: '#38bdf8', width: 1.0, height: 0.26 })
        badge.mesh.position.set(0, 0.82, 0)
        g.add(badge.mesh)
        return { tiles, acc, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 4.5, squash: 0.075, tilt: 0.06 })
        if (rig.loaded && rig.head) rig.head.rotation.y = (rig.rest.headRot?.y ?? 0) + Math.sin(t * 3.5) * 0.28
        if (rig.loaded && rig.armR) rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) + Math.sin(t * 5.2) * 0.36
        st.tiles.forEach((tile, i) => {
          const active = (phaseIdx === 0 && i === 0) || (phaseIdx === 1 && i === 1) || (phaseIdx === 2 && i >= 2)
          tile.setHighlight(active)
          const skipFade = i === 0 && phaseIdx >= 1 ? 0.35 : 1.0
          tile.mesh.scale.setScalar(active ? 1.24 : skipFade)
          tile.mesh.rotation.z = i === 1 && phaseIdx === 1 ? t * 7 : i === 0 && phaseIdx >= 1 ? -0.6 : 0
          tile.mesh.position.y = 0.36 + (active ? Math.abs(Math.sin(t * 8)) * 0.14 : Math.sin(t * 3 + i) * 0.04)
        })
        const accScale = phaseIdx >= 3 ? 1.2 + Math.sin(t * 7) * 0.07 : phaseIdx === 2 ? 0.72 + smoothstep(p) * 0.45 : 0.55
        st.acc.mesh.scale.setScalar(accScale)
        st.acc.setHighlight(phaseIdx >= 2)
        st.sparks.update(t, { cx: 0, cy: 0.04, cz: 0.14, radius: 0.36, active: phaseIdx >= 2 ? 1.05 : 0.4 })
        st.badge.setText(phaseIdx === 0 ? 'Salta espacios' : phaseIdx === 1 ? 'sign = -1 !' : 'res*10 → -42 ✓')
        st.badge.mesh.position.y = 0.82 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 6. ft_strcmp: balanza bascula con golpe dramático al desempatar c=99 vs g=103 → -4
    ft_strcmp: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.56, 0.44)
        root.add(g)
        const left = makeTile('c=99', { bg: '#7f1d1d', border: '#fb7185', size: 0.32 })
        left.mesh.position.set(-0.48, 0.24, 0)
        const right = makeTile('g=103', { bg: '#1e3a8a', border: '#60a5fa', size: 0.32 })
        right.mesh.position.set(0.48, 0.24, 0)
        const diff = makeTile('-4', { bg: '#78350f', border: '#fbbf24', size: 0.36 })
        diff.mesh.position.set(0, 0.72, 0)
        g.add(left.mesh, right.mesh, diff.mesh)
        const rings = createShockRing(g, 0xfbbf24, 2)
        const badge = createActionBadge('99 - 103 = -4 ⚖️', { bg: '#451a03', border: '#fbbf24', width: 1.0, height: 0.26 })
        badge.mesh.position.set(0, 1.12, 0)
        g.add(badge.mesh)
        return { left, right, diff, rings, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.05, speed: 4.2, squash: 0.07, tilt: 0.04 })
        const tiltTarget = phaseIdx === 0 ? Math.sin(t * 5) * 0.12 : phaseIdx === 1 ? -0.44 * smoothstep(p) : -0.44 + Math.sin(t * 7) * 0.04
        if (rig.loaded && rig.head) rig.head.rotation.z = (rig.rest.headRot?.z ?? 0) + tiltTarget
        st.left.mesh.position.y = 0.24 - tiltTarget * 0.52
        st.right.mesh.position.y = 0.24 + tiltTarget * 0.52
        st.left.setHighlight(phaseIdx >= 1)
        st.right.setHighlight(phaseIdx >= 1)
        st.diff.mesh.visible = true
        st.diff.mesh.scale.setScalar(phaseIdx === 2 ? 1.24 + Math.sin(t * 8) * 0.08 : phaseIdx === 1 ? 0.95 : 0.45)
        st.diff.setHighlight(phaseIdx >= 1)
        st.rings.update(t, { cx: 0, cy: 0.72, cz: -0.04, active: phaseIdx >= 1 ? 1.0 : 0.3, maxScale: 1.6 })
        st.badge.setText(phaseIdx === 0 ? 'a==a, b==b...' : '99 - 103 = -4 ⚖️')
        st.badge.mesh.position.y = 1.12 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 7. ft_strcspn: letras marchan rebotando hasta estrellarse contra el muro STOP rojo de 'o'
    ft_strcspn: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.28, 0.88)
        root.add(g)
        const chars = ['h', 'e', 'l', 'l', 'o']
        const tiles = chars.map((ch, i) => {
          const bad = ch === 'o'
          const tile = makeTile(ch, {
            bg: bad ? '#991b1b' : '#065f46',
            border: bad ? '#f87171' : '#34d399',
            size: 0.28,
          })
          tile.mesh.position.set((i - 2) * 0.31, 0.28, 0)
          g.add(tile.mesh)
          return { tile, bad }
        })
        const barrierMat = new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
        })
        const barrier = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.36, 24), barrierMat)
        barrier.position.set(0.62, 0.28, 0.06)
        g.add(barrier)
        const sparks = createSparkBurst(g, 0xef4444, 8)
        const badge = createActionBadge('STOP en "o" → 4 🛑', { bg: '#450a0a', border: '#f87171', width: 1.02, height: 0.26 })
        badge.mesh.position.set(0, 0.82, 0)
        g.add(badge.mesh)
        return { tiles, barrier, barrierMat, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 5.5, squash: 0.08, tilt: 0.06 })
        const block = phaseIdx >= 1 ? 1 : 0
        if (rig.loaded && rig.armL) rig.armL.rotation.x = (rig.rest.armLRot?.x ?? 0) - block * 0.62
        if (rig.loaded && rig.armR) rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) - block * 0.52
        const activeIdx = phaseIdx === 0 ? Math.min(3, Math.floor(p * 4)) : 4
        st.tiles.forEach((item, i) => {
          const isAct = i === activeIdx
          item.tile.setHighlight(isAct || (phaseIdx === 2 && i < 4))
          item.tile.mesh.position.y = 0.28 + (isAct ? 0.18 + Math.abs(Math.sin(t * 9)) * 0.08 : Math.sin(t * 4 + i) * 0.04)
          if (item.bad && phaseIdx >= 1) item.tile.mesh.rotation.z = Math.sin(t * 18) * 0.18
        })
        st.barrierMat.opacity = phaseIdx >= 1 ? 0.65 + Math.sin(t * 12) * 0.3 : 0.2
        st.barrier.scale.setScalar(phaseIdx >= 1 ? 1.24 + Math.sin(t * 10) * 0.16 : 0.78)
        st.sparks.update(t, { cx: 0.62, cy: 0.32, cz: 0.1, radius: 0.36, active: phaseIdx >= 1 ? 1.1 : 0.35 })
        st.badge.setText(phaseIdx === 0 ? 'Avanza seguro...' : '¡PROHIBIDA "o"! → 4')
        st.badge.mesh.position.y = 0.82 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 8. ft_strdup: clonadora vibra, dispara rayo láser cian y teletransporta el clon "42!\0" al heap
    ft_strdup: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.12, 0.65)
        root.add(g)
        const srcChars = ['4', '2', '!', '\\0']
        const src = srcChars.map((ch, i) => {
          const tile = makeTile(ch, { bg: '#312e81', border: '#818cf8', size: 0.24 })
          tile.mesh.position.set((i - 1.5) * 0.28, 0.82, 0)
          g.add(tile.mesh)
          return tile
        })
        const dup = srcChars.map((ch, i) => {
          const tile = makeTile(ch, { bg: '#064e3b', border: '#34d399', size: 0.24 })
          tile.mesh.position.set((i - 1.5) * 0.28, 0.24, 0.14)
          g.add(tile.mesh)
          return tile
        })
        const beamMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.65 })
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.2, 0.6, 12), beamMat)
        beam.position.set(0, 0.54, 0.07)
        g.add(beam)
        const sparks = createSparkBurst(g, 0x22d3ee, 10)
        const badge = createActionBadge('CLON malloc() 🧬', { bg: '#083344', border: '#22d3ee', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 1.2, 0)
        g.add(badge.mesh)
        return { src, dup, beam, beamMat, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 6.0, squash: 0.08, tilt: 0.06 })
        if (rig.loaded && rig.head) rig.head.rotation.y = t * 2.6
        const s = smoothstep(p)
        st.beam.visible = true
        st.beamMat.opacity = phaseIdx >= 1 ? 0.45 + Math.sin(t * 14) * 0.3 : 0.18 + Math.sin(t * 6) * 0.1
        st.beam.scale.x = 1 + Math.sin(t * 12) * 0.18
        st.src.forEach((tile, i) => {
          tile.setHighlight(phaseIdx === 0 && i === Math.floor(p * 4))
          tile.mesh.position.y = 0.82 + Math.sin(t * 4.5 + i) * 0.04
        })
        st.dup.forEach((tile, i) => {
          const ready = phaseIdx === 2 ? Math.max(0.1, Math.min(1.12, s * 4 - i * 0.7)) : phaseIdx === 1 ? 0.42 + Math.sin(t * 8 + i) * 0.08 : 0.15
          tile.mesh.scale.setScalar(ready)
          tile.mesh.position.y = 0.24 + Math.sin(t * 5 + i) * 0.04
          tile.setHighlight(phaseIdx === 2 && ready > 0.7)
        })
        st.sparks.update(t, { cx: 0, cy: 0.32, cz: 0.14, radius: 0.48, active: phaseIdx >= 1 ? 1.15 : 0.45 })
        st.badge.setText(phaseIdx === 0 ? 'len + 1 bytes' : phaseIdx === 1 ? 'malloc(len+1) ⚡' : '¡CLON EN HEAP! 🧬')
        st.badge.mesh.position.y = 1.2 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 9. ft_strpbrk: pescador da un tirón y saca 'o' de la pecera con salpicaduras y ondas de agua
    ft_strpbrk: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, -0.78, 0.78)
        root.add(g)
        const letters = ['c', 'o', 'd', 'e']
        const fish = letters.map((ch, i) => {
          const isMatch = ch === 'o'
          const tile = makeTile(ch, {
            bg: isMatch ? '#0e7490' : '#1e293b',
            border: isMatch ? '#22d3ee' : '#64748b',
            size: 0.32,
          })
          tile.mesh.position.set((i - 1.5) * 0.37, 0, 0)
          g.add(tile.mesh)
          return { tile, isMatch }
        })
        const lineMat = new THREE.MeshBasicMaterial({ color: 0xfef08a })
        const line = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.4, 8), lineMat)
        line.position.set(-0.18, 0.78, 0)
        g.add(line)
        const splash = createShockRing(g, 0x38bdf8, 2)
        const sparks = createSparkBurst(g, 0x38bdf8, 8)
        const badge = createActionBadge('¡PESCA "o"! 🎣', { bg: '#083344', border: '#22d3ee', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 1.15, 0)
        g.add(badge.mesh)
        return { fish, line, splash, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 4.4, squash: 0.075, tilt: 0.06 })
        const reel = phaseIdx === 1 ? smoothstep(p) : phaseIdx === 2 ? 1 : 0
        if (rig.loaded && rig.armR) {
          rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) - reel * 0.62 + Math.sin(t * 4.5) * 0.14
        }
        st.line.position.y = 0.78 + reel * 0.32
        st.fish.forEach((f, i) => {
          const baseY = Math.sin(t * 3.8 + i * 1.2) * 0.1
          const lift = f.isMatch ? reel * 0.52 : 0
          f.tile.mesh.position.y = baseY + lift
          f.tile.mesh.rotation.z = f.isMatch && reel > 0.2 ? Math.sin(t * 14) * 0.24 : 0
          f.tile.setHighlight(phaseIdx >= 1 && i >= 1)
        })
        st.splash.update(t, { cx: -0.18, cy: 0.14, cz: 0, active: phaseIdx >= 1 ? 1.05 : 0.45, maxScale: 1.6, flat: true })
        st.sparks.update(t, { cx: -0.18, cy: 0.25 + reel * 0.3, cz: 0.1, radius: 0.32, active: phaseIdx >= 1 ? 1.1 : 0.4 })
        st.badge.setText(phaseIdx === 0 ? 'Busca 1er match...' : 'return "ode" 🎣')
        st.badge.mesh.position.y = 1.15 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 10. ft_strrev: manos aplauden hacia dentro (usando rig.rest) volteando H↔O y E↔L en grandes arcos
    ft_strrev: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.62, 0.58)
        root.add(g)
        const letters = ['H', 'E', 'L', 'L', 'O']
        const tiles = letters.map((ch, i) => {
          const tile = makeTile(ch, { bg: '#1e1b4b', border: '#818cf8', size: 0.27 })
          tile.mesh.position.set((i - 2) * 0.3, 0, 0)
          g.add(tile.mesh)
          return tile
        })
        const sparks = createSparkBurst(g, 0x818cf8, 8)
        const badge = createActionBadge('SWAP IN-PLACE ↔', { bg: '#1e1b4b', border: '#818cf8', width: 1.0, height: 0.26 })
        badge.mesh.position.set(0, 0.68, 0)
        g.add(badge.mesh)
        return { tiles, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 5.0, squash: 0.08, tilt: 0.06 })
        const s = smoothstep(p)
        const s04 = phaseIdx === 0 ? 0 : phaseIdx === 1 ? s : 1
        const s13 = phaseIdx < 2 ? 0 : s
        if (rig.loaded && rig.armL && rig.armR) {
          const inward = phaseIdx === 2 ? 0.22 : phaseIdx === 1 ? 0.1 : Math.abs(Math.sin(t * 3.5)) * 0.06
          rig.armL.position.x = (rig.rest.armLPos?.x ?? -0.56) + inward
          rig.armR.position.x = (rig.rest.armRPos?.x ?? 0.56) - inward
          rig.armL.rotation.z = (rig.rest.armLRot?.z ?? 0) + Math.sin(t * 5) * 0.22
          rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) - Math.sin(t * 5) * 0.22
        }
        const x0 = -0.6 + s04 * 1.2
        const x4 = 0.6 - s04 * 1.2
        const arc04 = phaseIdx === 1 ? Math.sin(s * Math.PI) * 0.42 : 0
        st.tiles[0].mesh.position.set(x0, arc04, 0.06)
        st.tiles[0].mesh.rotation.z = phaseIdx === 1 ? s * Math.PI * 2 : 0
        st.tiles[4].mesh.position.set(x4, -arc04, 0.06)
        st.tiles[4].mesh.rotation.z = phaseIdx === 1 ? -s * Math.PI * 2 : 0

        const x1 = -0.3 + s13 * 0.6
        const x3 = 0.3 - s13 * 0.6
        const arc13 = phaseIdx === 2 ? Math.sin(s * Math.PI) * 0.34 : 0
        st.tiles[1].mesh.position.set(x1, arc13, 0.06)
        st.tiles[3].mesh.position.set(x3, -arc13, 0.06)
        st.tiles[2].mesh.position.set(0, Math.sin(t * 5) * 0.05, 0)

        st.tiles[0].setHighlight(phaseIdx === 1)
        st.tiles[4].setHighlight(phaseIdx === 1)
        st.tiles[1].setHighlight(phaseIdx === 2)
        st.tiles[3].setHighlight(phaseIdx === 2)
        st.sparks.update(t, { cx: 0, cy: 0.14, cz: 0.12, radius: 0.48, active: phaseIdx >= 1 ? 1.05 : 0.45 })
        st.badge.setText(phaseIdx === 0 ? 'i=0, j=len-1' : phaseIdx === 1 ? 'SWAP H ↔ O !' : 'HELLO → OLLEH ✓')
        st.badge.mesh.position.y = 0.68 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 11. inter: búho sella con chispas la intersección de dos aros Venn girando a tope
    inter: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.26, 0.58)
        root.add(g)
        const ringL = new THREE.Mesh(
          new THREE.TorusGeometry(0.34, 0.032, 10, 24),
          new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.7 })
        )
        ringL.position.set(-0.2, 0.18, 0)
        const ringR = new THREE.Mesh(
          new THREE.TorusGeometry(0.34, 0.032, 10, 24),
          new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.7 })
        )
        ringR.position.set(0.2, 0.18, 0)
        g.add(ringL, ringR)

        const out = ['p', 'a', 'd', 'n'].map((ch, i) => {
          const tile = makeTile(ch, { bg: '#064e3b', border: '#fbbf24', size: 0.25 })
          tile.mesh.position.set((i - 1.5) * 0.28, 0.66, 0.06)
          g.add(tile.mesh)
          return tile
        })
        const sparks = createSparkBurst(g, 0xfbbf24, 8)
        const badge = createActionBadge('A ∩ B SIN REP 🦉', { bg: '#022c22', border: '#fbbf24', width: 0.98, height: 0.26 })
        badge.mesh.position.set(0, 1.06, 0)
        g.add(badge.mesh)
        return { ringL, ringR, out, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 5.0, squash: 0.08, tilt: 0.06 })
        if (rig.loaded && rig.armR) {
          const stamp = phaseIdx === 1 ? Math.abs(Math.sin(p * Math.PI * 5)) * 0.72 : Math.abs(Math.sin(t * 3.5)) * 0.2
          rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) - stamp
        }
        st.ringL.rotation.z = t * 1.8
        st.ringR.rotation.z = -t * 1.8
        st.ringL.rotation.y = Math.sin(t * 2.5) * 0.25
        st.ringR.rotation.y = -Math.sin(t * 2.5) * 0.25
        st.out.forEach((tile, i) => {
          const show = phaseIdx === 2 ? 1.12 : phaseIdx === 1 ? (p * 4 > i ? 1.1 : 0.25) : 0.35
          tile.mesh.scale.setScalar(show)
          tile.mesh.position.y = 0.66 + (show > 0.8 ? Math.abs(Math.sin(t * 6 + i)) * 0.08 : 0)
          tile.setHighlight(show > 0.8)
        })
        st.sparks.update(t, { cx: 0, cy: 0.24, cz: 0.1, radius: 0.38, active: phaseIdx >= 1 ? 1.05 : 0.45 })
        st.badge.setText(phaseIdx === 0 ? 'seen[256] = 0' : '¡SELLA A ∩ B! 🦉')
        st.badge.mesh.position.y = 1.06 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 12. is_power_of_2: 8 bombillas binarias laten con ondas: 1 sola en n=8 (✓) vs 2 rojas en n=6 (✗)
    is_power_of_2: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 1.05, 0.56)
        root.add(g)
        const bulbs = Array.from({ length: 8 }, (_, i) => {
          const b = makeBitBulb(0, (i - 3.5) * 0.21, 0.18, 0, 0.08)
          g.add(b.group)
          return b
        })
        const badge = createActionBadge('8 = 2³ (1 BIT) ✓', { bg: '#052e16', border: '#34d399', width: 1.04, height: 0.28 })
        badge.mesh.position.set(0, 0.62, 0)
        g.add(badge.mesh)
        const rings = createShockRing(g, 0xfbbf24, 2)
        return { bulbs, badge, rings }
      },
      update(st, phaseIdx, p, t, rig) {
        const isBad = phaseIdx === 2
        applyComicBob(rig, t, { amp: 0.055, speed: isBad ? 9.0 : 4.5, squash: 0.08, tilt: isBad ? 0.11 : 0.05 })
        if (rig.loaded && rig.armR) rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) + Math.sin(t * 4.5) * 0.3
        const bits = isBad ? [0, 0, 0, 0, 0, 1, 1, 0] : [0, 0, 0, 0, 1, 0, 0, 0]
        const col = isBad ? 0xef4444 : 0xfbbf24
        st.bulbs.forEach((b, i) => {
          const lit = bits[i] === 1
          b.setLit(lit, col, col)
          b.group.position.y = 0.18 + (lit ? Math.abs(Math.sin(t * 8 + i)) * 0.1 : 0)
        })
        st.rings.update(t, { cx: isBad ? 0.42 : 0.1, cy: 0.22, cz: -0.04, active: 1.0, maxScale: 1.5 })
        st.badge.setText(isBad ? '6 = 0110 (2 BITS ✗)' : '8 = 1000 (1 BIT ✓)', isBad ? '#f87171' : '#34d399')
        st.badge.mesh.position.y = 0.62 + Math.sin(t * 5) * 0.04
      },
    },

    // 13. last_word: detective barre linterna dorada de derecha a izquierda sobre "42" con chispas
    last_word: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.25, 0.72)
        root.add(g)
        const chars = ['h', 'i', '␣', '4', '2', '␣']
        const tiles = chars.map((ch, i) => {
          const isLast = i === 3 || i === 4
          const tile = makeTile(ch, {
            bg: isLast ? '#78350f' : '#1e293b',
            border: isLast ? '#fbbf24' : '#64748b',
            size: 0.27,
          })
          tile.mesh.position.set((i - 2.5) * 0.29, 0.28, 0)
          g.add(tile.mesh)
          return { tile, isLast }
        })
        const coneMat = new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.32,
          side: THREE.DoubleSide,
        })
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.78, 16, 1, true), coneMat)
        cone.position.set(0.28, 0.56, 0.06)
        g.add(cone)
        const sparks = createSparkBurst(g, 0xfef08a, 8)
        const badge = createActionBadge('ÚLTIMA: "42" 🔦', { bg: '#451a03', border: '#fbbf24', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 1.05, 0)
        g.add(badge.mesh)
        return { tiles, cone, coneMat, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.05, speed: 4.4, squash: 0.075, tilt: 0.06 })
        const scanX = phaseIdx === 0 ? 0.72 + Math.sin(t * 4) * 0.08 : phaseIdx === 1 ? 0.72 - smoothstep(p) * 0.44 : 0.28
        st.cone.position.x = scanX
        st.coneMat.opacity = phaseIdx === 2 ? 0.44 + Math.sin(t * 8) * 0.12 : 0.26
        if (rig.loaded && rig.armR) rig.armR.rotation.y = (rig.rest.armRRot?.y ?? 0) + scanX * 0.65
        st.tiles.forEach((item, i) => {
          const lit = phaseIdx === 2 && item.isLast
          item.tile.setHighlight(lit)
          item.tile.mesh.position.y = 0.28 + (lit ? 0.18 + Math.abs(Math.sin(t * 7 + i)) * 0.08 : Math.sin(t * 3 + i) * 0.025)
          item.tile.mesh.scale.setScalar(lit ? 1.18 : 0.9)
        })
        st.sparks.update(t, { cx: scanX, cy: 0.38, cz: 0.12, radius: 0.34, active: phaseIdx === 2 ? 1.1 : 0.5 })
        st.badge.setText(phaseIdx === 0 ? 'Salta ␣ finales' : phaseIdx === 1 ? 'Retrocede ←' : '¡AQUI! "42" 🔦')
        st.badge.mesh.position.y = 1.05 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 14. print_bits: radio baila al ritmo disparando cursor dorado de bit 7 a bit 0 sobre 00101010
    print_bits: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 1.04, 0.4)
        root.add(g)
        const bits = [0, 0, 1, 0, 1, 0, 1, 0]
        const bulbs = bits.map((v, i) => {
          const b = makeBitBulb(v, (i - 3.5) * 0.2, 0.18, 0, 0.078)
          g.add(b.group)
          return { b, v }
        })
        const cursor = makeGlowOrb(0.075, 0xfbbf24, 0xf59e0b)
        g.add(cursor)
        const rings = createShockRing(g, 0x22d3ee, 2)
        const badge = createActionBadge('(n >> i) & 1 📻', { bg: '#083344', border: '#22d3ee', width: 0.98, height: 0.26 })
        badge.mesh.position.set(0, 0.68, 0)
        g.add(badge.mesh)
        return { bulbs, cursor, rings, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.06, speed: 6.2, squash: 0.09, tilt: 0.08 })
        if (rig.loaded && rig.head) rig.head.rotation.z = Math.sin(t * 7) * 0.14
        const curIdx = phaseIdx === 0 ? Math.min(3, Math.floor(p * 4)) : phaseIdx === 1 ? 4 + Math.min(3, Math.floor(p * 4)) : 7
        st.bulbs.forEach((item, i) => {
          const revealed = phaseIdx === 2 || i <= curIdx
          item.b.setLit(revealed && item.v === 1, 0x22d3ee, 0x06b6d4)
          item.b.group.position.y = 0.18 + (i === curIdx ? 0.1 : 0)
        })
        const cx = (curIdx - 3.5) * 0.2
        st.cursor.position.set(cx, 0.42 + Math.sin(t * 9) * 0.04, 0.04)
        st.rings.update(t, { cx, cy: 0.22, cz: -0.02, active: 0.95, maxScale: 1.3 })
        st.badge.setText(phaseIdx === 2 ? '42 = 00101010 📻' : `bit ${7 - curIdx} → >> ${7 - curIdx}`)
        st.badge.mesh.position.y = 0.68 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 15. reverse_bits: péndulo oscila con chispas transfiriendo los 8 bits en espejo diagonal
    reverse_bits: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 1.24, 0.4)
        root.add(g)
        const inBits = [0, 0, 1, 0, 0, 1, 1, 0]
        const outBits = [...inBits].reverse()
        const topRow = inBits.map((v, i) => {
          const b = makeBitBulb(v, (i - 3.5) * 0.18, 0.3, 0, 0.065)
          g.add(b.group)
          return { b, v }
        })
        const botRow = outBits.map((v, i) => {
          const b = makeBitBulb(0, (i - 3.5) * 0.18, -0.02, 0.06, 0.065)
          g.add(b.group)
          return { b, v }
        })
        const sparks = createSparkBurst(g, 0x34d399, 8)
        const badge = createActionBadge('ESPEJO 8 BITS 🔄', { bg: '#022c22', border: '#34d399', width: 0.98, height: 0.26 })
        badge.mesh.position.set(0, 0.68, 0)
        g.add(badge.mesh)
        return { topRow, botRow, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.05, speed: 5.0, squash: 0.075, tilt: 0.07 })
        if (rig.loaded && rig.armR) rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + Math.sin(t * 6.5) * 0.52
        if (rig.loaded && rig.head) rig.head.rotation.z = t * 2.8
        const doneCount = phaseIdx === 0 ? Math.floor(p * 4) + 1 : phaseIdx === 1 ? 4 + Math.floor(p * 4) + 1 : 8
        st.topRow.forEach((item, i) => {
          const active = i === 8 - doneCount
          item.b.setLit(item.v === 1, active ? 0xfbbf24 : 0x60a5fa, active ? 0xf59e0b : 0x3b82f6)
          item.b.group.position.y = 0.3 + (active ? 0.08 : 0)
        })
        st.botRow.forEach((item, i) => {
          const ready = i < doneCount
          item.b.setLit(ready && item.v === 1, 0x34d399, 0x10b981)
          item.b.group.position.y = -0.02 + (i === doneCount - 1 ? 0.08 : 0)
        })
        st.sparks.update(t, { cx: ((doneCount - 1) - 3.5) * 0.18, cy: 0.14, cz: 0.08, radius: 0.3, active: 1.0 })
        st.badge.setText(phaseIdx === 2 ? '¡8 BITS AL REVÉS!' : 'res = res<<1 | b&1')
        st.badge.mesh.position.y = 0.68 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 16. swap_bits: ventilador turbo gira a toda máquina con remolino y ondas intercambiando 0100 ↔ 0001
    swap_bits: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.86, 0.58)
        root.add(g)
        const hi = makeTile('0100', { bg: '#991b1b', border: '#fb7185', size: 0.36 })
        const lo = makeTile('0001', { bg: '#0e7490', border: '#22d3ee', size: 0.36 })
        g.add(hi.mesh, lo.mesh)
        const rings = createShockRing(g, 0x22d3ee, 2)
        const sparks = createSparkBurst(g, 0xfb7185, 8)
        const badge = createActionBadge('<< 4 | >> 4 🌀', { bg: '#083344', border: '#22d3ee', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 0.64, 0)
        g.add(badge.mesh)
        return { hi, lo, rings, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        const spinning = phaseIdx === 1
        applyComicBob(rig, t, { amp: 0.055, speed: spinning ? 10.0 : 4.5, squash: 0.085, tilt: 0.07 })
        if (rig.loaded && rig.head) rig.head.rotation.z = t * (spinning ? 13.0 : 4.5)
        const ang = phaseIdx === 0 ? Math.sin(t * 3) * 0.18 : spinning ? smoothstep(p) * Math.PI : Math.PI + Math.sin(t * 3) * 0.12
        const r = 0.5
        st.hi.mesh.position.set(-Math.cos(ang) * r, Math.sin(ang) * r * 0.68, Math.sin(ang) * 0.16)
        st.lo.mesh.position.set(Math.cos(ang) * r, -Math.sin(ang) * r * 0.68, -Math.sin(ang) * 0.16)
        st.hi.mesh.rotation.z = -ang
        st.lo.mesh.rotation.z = -ang
        st.hi.setHighlight(phaseIdx >= 1)
        st.lo.setHighlight(phaseIdx >= 1)
        st.rings.update(t, { cx: 0, cy: 0, cz: -0.06, active: spinning ? 1.15 : 0.5, maxScale: 2.0, speed: spinning ? 1.8 : 0.9 })
        st.sparks.update(t, { cx: 0, cy: 0, cz: 0.08, radius: 0.52, active: spinning ? 1.15 : 0.55 })
        st.badge.setText(phaseIdx === 0 ? '2 nibbles (4+4)' : spinning ? '¡TURBO SWAP 180°!' : '0001 | 0100 ✓')
        st.badge.mesh.position.y = 0.64 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 17. union: jardinero salpica gotas de agua haciendo brotar y bailar flores únicas z, p, a, d, q
    union: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.16, 0.82)
        root.add(g)
        const chars = ['z', 'p', 'a', 'd', 'q']
        const flowers = chars.map((ch, i) => {
          const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(0.022, 0.028, 0.42, 8),
            new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 })
          )
          stem.position.set((i - 2) * 0.3, 0.21, 0)
          const tile = makeTile(ch, {
            bg: i === 4 ? '#065f46' : '#14532d',
            border: i === 4 ? '#fbbf24' : '#4ade80',
            size: 0.26,
          })
          tile.mesh.position.set((i - 2) * 0.3, 0.52, 0)
          g.add(stem, tile.mesh)
          return { stem, tile }
        })
        const drops = createSparkBurst(g, 0x38bdf8, 8)
        const badge = createActionBadge('A ∪ B ÚNICOS 🌱', { bg: '#052e16', border: '#4ade80', width: 0.98, height: 0.26 })
        badge.mesh.position.set(0, 0.98, 0)
        g.add(badge.mesh)
        return { flowers, drops, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 4.5, squash: 0.075, tilt: 0.06 })
        if (rig.loaded && rig.armR) {
          rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) - (phaseIdx < 2 ? 0.52 + Math.sin(t * 6.5) * 0.18 : 0.15)
        }
        const s = smoothstep(p)
        st.flowers.forEach((f, i) => {
          const grow =
            phaseIdx === 0
              ? i < 4
                ? Math.max(0.1, Math.min(1, s * 4 - i * 0.65))
                : 0.1
              : phaseIdx === 1
              ? i < 4
                ? 1
                : Math.max(0.1, s)
              : 1
          f.stem.scale.y = grow
          f.stem.position.y = 0.21 * grow
          f.tile.mesh.scale.setScalar(grow * 1.06)
          f.tile.mesh.position.y = 0.52 * grow + Math.sin(t * 5 + i) * 0.045
          f.tile.mesh.rotation.z = Math.sin(t * 4 + i) * 0.16
          f.tile.setHighlight(phaseIdx === 2 || (phaseIdx === 1 && i === 4))
        })
        st.drops.update(t, { cx: 0, cy: 0.55, cz: 0.08, radius: 0.52, active: phaseIdx < 2 ? 1.05 : 0.45 })
        st.badge.setText(phaseIdx === 0 ? 'Riega s1 (sin rep)' : phaseIdx === 1 ? 'Suma s2: +q 🌱' : '"zpadq" ✓')
        st.badge.mesh.position.y = 0.98 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 18. wdmatch: huellas luminosas en la alfombra lanzan ondas turquesa encendiendo f → a → y en orden
    wdmatch: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.05, 0.9)
        root.add(g)
        const letters = ['f', 'x', 'a', 'o', 'y', 'r']
        const matchIndices = [0, 2, 4]
        const prints = letters.map((ch, i) => {
          const isHit = matchIndices.includes(i)
          const pad = new THREE.Mesh(
            new THREE.CylinderGeometry(0.13, 0.14, 0.035, 16),
            new THREE.MeshStandardMaterial({
              color: isHit ? 0x14b8a6 : 0x334155,
              emissive: isHit ? 0x14b8a6 : 0x0f172a,
              emissiveIntensity: 0.3,
            })
          )
          pad.position.set((i - 2.5) * 0.29, 0.02, 0)
          const tile = makeTile(ch, {
            bg: isHit ? '#134e4a' : '#1e293b',
            border: isHit ? '#2dd4bf' : '#64748b',
            size: 0.25,
          })
          tile.mesh.position.set((i - 2.5) * 0.29, 0.28, 0)
          g.add(pad, tile.mesh)
          return { pad, tile, isHit }
        })
        const rings = createShockRing(g, 0x2dd4bf, 2)
        const badge = createActionBadge('f → a → y ✓ 👣', { bg: '#042f2e', border: '#2dd4bf', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 0.84, 0)
        g.add(badge.mesh)
        return { prints, rings, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 4.8, squash: 0.075, tilt: 0.06 })
        if (rig.loaded && rig.armR) rig.armR.rotation.y = (rig.rest.armRRot?.y ?? 0) + Math.sin(t * 4.5) * 0.4
        const progress = phaseIdx === 0 ? Math.floor(p * 6) : 6
        let lastHitX = 0
        st.prints.forEach((pr, i) => {
          const lit = pr.isHit && (phaseIdx === 1 || i <= progress)
          pr.pad.material.emissiveIntensity = lit ? 1.45 : 0.12
          pr.tile.setHighlight(lit)
          pr.tile.mesh.position.y = 0.28 + (lit ? 0.16 + Math.abs(Math.sin(t * 6 + i)) * 0.06 : 0)
          pr.tile.mesh.scale.setScalar(lit ? 1.15 : 0.84)
          if (lit) lastHitX = (i - 2.5) * 0.29
        })
        st.rings.update(t, { cx: lastHitX, cy: 0.05, cz: 0, active: 1.0, maxScale: 1.4, flat: true })
        st.badge.setText(phaseIdx === 0 ? 'Sigue huellas...' : '¡COMPLETA "fay"! 👣')
        st.badge.mesh.position.y = 0.84 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 19. snake_to_camel: tiza pulveriza '_' en chispas y lanza 'I' y 'A' hacia arriba en camelCase
    snake_to_camel: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.94, 0.38)
        root.add(g)
        const seq = ['h', 'e', 'r', 'e', '_', 'i', 's', '_', 'a']
        const tiles = seq.map((ch, i) => {
          const isUnder = ch === '_'
          const isRaise = i === 5 || i === 8
          const tile = makeTile(isRaise ? ch.toUpperCase() : ch, {
            bg: isUnder ? '#991b1b' : isRaise ? '#0e7490' : '#1e293b',
            border: isUnder ? '#f87171' : isRaise ? '#fbbf24' : '#94a3b8',
            size: 0.25,
          })
          tile.mesh.position.set((i - 4) * 0.26, 0.18, 0)
          g.add(tile.mesh)
          return { tile, isUnder, isRaise }
        })
        const sparks = createSparkBurst(g, 0xfbbf24, 8)
        const badge = createActionBadge('BORRA _ → I, A 🐪', { bg: '#083344', border: '#fbbf24', width: 1.02, height: 0.26 })
        badge.mesh.position.set(0, 0.72, 0)
        g.add(badge.mesh)
        return { tiles, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 5.5, squash: 0.08, tilt: 0.07 })
        if (rig.loaded && rig.armR) {
          rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + Math.sin(t * 7.5) * 0.44
        }
        const erase = phaseIdx === 0 ? 0 : phaseIdx === 1 ? smoothstep(p) : 1
        st.tiles.forEach((item, i) => {
          if (item.isUnder) {
            item.tile.mesh.scale.setScalar(Math.max(0.02, 1 - erase * 0.96))
            item.tile.mesh.position.y = 0.18 + erase * 0.45
            item.tile.mesh.rotation.z = erase * 5.2
          } else {
            const lift = item.isRaise ? erase * 0.28 : 0
            item.tile.mesh.position.y = 0.18 + lift + Math.sin(t * 4.5 + i) * 0.04
            item.tile.mesh.scale.setScalar(item.isRaise && erase > 0.35 ? 1.18 : 0.94)
            item.tile.setHighlight(item.isRaise && erase > 0.35)
          }
        })
        st.sparks.update(t, { cx: 0.25, cy: 0.32, cz: 0.1, radius: 0.45, active: phaseIdx >= 1 ? 1.05 : 0.4 })
        st.badge.setText(phaseIdx === 0 ? 'Detecta "_" ...' : phaseIdx === 1 ? '¡BORRA _ & c-32!' : '"hereIsA" ✓')
        st.badge.mesh.position.y = 0.72 + Math.sin(t * 4.5) * 0.04
      },
    },
  }
}
