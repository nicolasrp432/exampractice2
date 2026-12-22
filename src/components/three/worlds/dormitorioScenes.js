import * as THREE from 'three'
import { smoothstep as _smoothstep } from '../dioramas/cocinaScenes'
import {
  createRichTile as makeTile,
  applyComicBob,
  createActionBadge,
  createSparkBurst,
  createShockRing,
} from './palaceVfx'

/* ─────────────────────────────────────────────────────────────────────────────
   dormitorioScenes.js · 15 estaciones y animaciones PBR del Dormitorio
   (Nivel 3 · Exam Rank 02) dentro de `dormitorio_mundo.glb`.
   ──────────────────────────────────────────────────────────────────────────── */

const smoothstep = (x) => _smoothstep(0, 1, x)

export const DORMITORIO_WORLD_MODEL_URL = '/models/dormitorio/dormitorio_mundo.glb'

export const DORMITORIO_OVERVIEW_CAM = {
  tx: 0.0,
  ty: 1.35,
  tz: -0.25,
  dist: 15.2,
  yaw: 0.22,
  pitch: 0.52,
}

export const DORMITORIO_STATIONS = [
  {
    id: 'paramsum',
    order: 1,
    locus: 'Mesita de Noche',
    character: 'El Despertador',
    accent: '#ef4444',
    modelUrl: '/models/dormitorio/paramsum.glb',
    anchor: [-5.45, 0.72, -3.65],
    rotY: 0.52,
    scale: 0.58,
    markerY: 1.32,
    hitBox: { w: 1.5, h: 1.5, d: 1.5, y: 0.65 },
    cam: { tx: -5.3, ty: 1.32, tz: -3.5, dist: 2.95, yaw: 0.52, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Ignora av[0]',
        code: '(void)av; // argc = 4 (nombre + 3 args)',
        caption: 'El Despertador descarta argv[0] (el nombre del programa) y cuenta el resto.',
        duration: 2.3,
        vars: [{ k: 'argc', v: '4' }, { k: 'av[0]', v: 'ignorado' }],
      },
      {
        id: 1,
        label: 'argc - 1',
        code: 'ft_putnbr(argc - 1); // 3',
        caption: 'Suena la alarma y escribe recursivamente el entero 3 usando write puro.',
        duration: 2.6,
        vars: [{ k: 'argc - 1', v: '3', accent: true }, { k: 'stdout', v: '"3\\n"', accent: true }],
      },
    ],
  },
  {
    id: 'tab_mult',
    order: 2,
    locus: 'Póster de Pared',
    character: 'Profesor Póster',
    accent: '#10b981',
    modelUrl: '/models/dormitorio/tab_mult.glb',
    anchor: [-3.15, 1.48, -4.52],
    rotY: 0.08,
    scale: 0.58,
    markerY: 1.42,
    hitBox: { w: 1.8, h: 1.7, d: 1.3, y: 0.72 },
    cam: { tx: -3.15, ty: 2.15, tz: -4.4, dist: 3.1, yaw: 0.08, pitch: 0.14 },
    phases: [
      {
        id: 0,
        label: 'i = 1..4',
        code: 'while (i <= 9) // 1x9=9 … 4x9=36',
        caption: 'El Profesor señala cada fila de la tabla imprimiendo i, " x ", n, " = " y i*n.',
        duration: 2.6,
        vars: [{ k: 'n', v: '9' }, { k: 'fila', v: '1..4', accent: true }],
      },
      {
        id: 1,
        label: 'i = 5..9',
        code: 'ft_putnbr(i * n); write(1, "\\n", 1);',
        caption: 'Completa hasta 9 x 9 = 81 sin printf, solo con write y un pequeño putnbr.',
        duration: 2.6,
        vars: [{ k: '9 x 9', v: '81', accent: true }],
      },
    ],
  },
  {
    id: 'epur_str',
    order: 3,
    locus: 'Baúl · Acordeón',
    character: 'El Acordeón',
    accent: '#f43f5e',
    modelUrl: '/models/dormitorio/epur_str.glb',
    anchor: [-5.35, 0.68, 2.35],
    rotY: Math.PI / 2 - 0.16,
    scale: 0.65,
    markerY: 1.25,
    hitBox: { w: 1.6, h: 1.4, d: 1.8, y: 0.6 },
    cam: { tx: -5.1, ty: 1.28, tz: 2.35, dist: 3.1, yaw: 1.42, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Huecos sucios',
        code: 'while (is_space(s[i])) i++; // "   hi   42  "',
        caption: 'Salta espacios y tabs iniciales y detecta huecos múltiples entre palabras.',
        duration: 2.3,
        vars: [{ k: 'in', v: '"  hi   42 "' }, { k: 'flag', v: '0' }],
      },
      {
        id: 1,
        label: 'Comprime (1 sp)',
        code: 'if (flag) write(1, " ", 1); // fuelle!',
        caption: 'El Acordeón aprieta el fuelle: suelta exactamente 1 espacio solo antes de la siguiente palabra.',
        duration: 2.7,
        vars: [{ k: 'flag', v: '1', accent: true }, { k: 'out', v: '"hi 42"', accent: true }],
      },
    ],
  },
  {
    id: 'expand_str',
    order: 4,
    locus: 'Persiana',
    character: 'La Persiana',
    accent: '#06b6d4',
    modelUrl: '/models/dormitorio/expand_str.glb',
    anchor: [-0.35, 2.02, -4.64],
    rotY: 0.0,
    scale: 0.62,
    markerY: 1.15,
    hitBox: { w: 2.2, h: 1.4, d: 1.2, y: 0.45 },
    cam: { tx: -0.35, ty: 2.45, tz: -4.45, dist: 3.15, yaw: 0.0, pitch: 0.1 },
    phases: [
      {
        id: 0,
        label: 'Detecta palabra',
        code: 'if (flag) write(1, "   ", 3);',
        caption: 'Usa la misma bandera que epur_str: nunca imprime espacios al principio ni al final.',
        duration: 2.4,
        vars: [{ k: 'in', v: '"hi 42"' }, { k: 'flag', v: '1' }],
      },
      {
        id: 1,
        label: 'Abre 3 espacios',
        code: '// "hi" + "   " + "42"',
        caption: 'Tira del cordón dorado y abre exactamente 3 espacios limpios entre palabras.',
        duration: 2.6,
        vars: [{ k: 'separador', v: '3 espacios', accent: true }, { k: 'out', v: '"hi   42"', accent: true }],
      },
    ],
  },
  {
    id: 'add_prime_sum',
    order: 5,
    locus: 'Escritorio · Microscopio',
    character: 'El Microscopio',
    accent: '#2563eb',
    modelUrl: '/models/dormitorio/add_prime_sum.glb',
    anchor: [-0.35, 0.82, -4.12],
    rotY: 0.04,
    scale: 0.62,
    markerY: 1.28,
    hitBox: { w: 1.9, h: 1.4, d: 1.4, y: 0.58 },
    cam: { tx: -0.35, ty: 1.42, tz: -3.95, dist: 2.95, yaw: 0.05, pitch: 0.24 },
    phases: [
      {
        id: 0,
        label: 'Prueba divisores',
        code: 'while (d * d <= k) if (k % d == 0) return 0;',
        caption: 'Analiza k = 2..7 bajo la lente: descarta 4 y 6 al encontrar divisor.',
        duration: 2.6,
        vars: [{ k: 'n', v: '7' }, { k: 'primos', v: '2, 3, 5, 7', accent: true }],
      },
      {
        id: 1,
        label: 'Suma al frasco',
        code: 'if (is_prime(k)) sum += k; // 2+3+5+7=17',
        caption: 'Cada primo cae al frasco esmeralda sumando un total de 17.',
        duration: 2.6,
        vars: [{ k: 'sum', v: '17', accent: true }],
      },
    ],
  },
  {
    id: 'ft_range',
    order: 6,
    locus: 'Litera Superior',
    character: 'Escalador de la Litera',
    accent: '#f97316',
    modelUrl: '/models/dormitorio/ft_range.glb',
    anchor: [-5.05, 1.92, -1.05],
    rotY: Math.PI / 2 - 0.25,
    scale: 0.62,
    markerY: 1.38,
    hitBox: { w: 1.8, h: 1.6, d: 1.8, y: 0.7 },
    cam: { tx: -4.8, ty: 2.55, tz: -1.0, dist: 3.15, yaw: 1.35, pitch: 0.2 },
    phases: [
      {
        id: 0,
        label: 'malloc(len)',
        code: 'len = abs(end - start) + 1; tab = malloc(len * 4);',
        caption: 'Calcula |3 - 1| + 1 = 3 peldaños y reserva el array de enteros en memoria.',
        duration: 2.4,
        vars: [{ k: 'start..end', v: '1..3' }, { k: 'len', v: '3', accent: true }],
      },
      {
        id: 1,
        label: 'Sube start→end',
        code: 'tab[i++] = start; start += step; // [1, 2, 3]',
        caption: 'Sube paso a paso rellenando cada peldaño desde start hasta alcanzar end.',
        duration: 2.7,
        vars: [{ k: 'tab', v: '[1, 2, 3]', accent: true }],
      },
    ],
  },
  {
    id: 'ft_rrange',
    order: 7,
    locus: 'Escalera',
    character: 'Escalador al Revés',
    accent: '#a855f7',
    modelUrl: '/models/dormitorio/ft_rrange.glb',
    anchor: [-3.65, 0.0, 0.24],
    rotY: 0.85,
    scale: 0.68,
    markerY: 1.52,
    hitBox: { w: 1.6, h: 1.8, d: 1.6, y: 0.82 },
    cam: { tx: -3.55, ty: 1.05, tz: 0.24, dist: 3.15, yaw: 0.85, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Empieza en end',
        code: 'len = abs(end - start) + 1; cur = end;',
        caption: 'Reserva exactamente el mismo bloque pero se engancha arriba en end = 3.',
        duration: 2.3,
        vars: [{ k: 'end→start', v: '3→1' }, { k: 'len', v: '3', accent: true }],
      },
      {
        id: 1,
        label: 'Baja a start',
        code: 'tab[i++] = cur; cur -= step; // [3, 2, 1]',
        caption: 'Desciende la escalera rellenando en orden inverso hasta llegar a start.',
        duration: 2.7,
        vars: [{ k: 'tab', v: '[3, 2, 1]', accent: true }],
      },
    ],
  },
  {
    id: 'ft_list_size',
    order: 8,
    locus: 'Bicicleta',
    character: 'El Ciclista',
    accent: '#ef4444',
    modelUrl: '/models/dormitorio/ft_list_size.glb',
    anchor: [-2.25, 0.0, 2.65],
    rotY: 0.34,
    scale: 0.78,
    markerY: 1.48,
    hitBox: { w: 2.0, h: 1.6, d: 1.6, y: 0.75 },
    cam: { tx: -2.1, ty: 0.92, tz: 2.65, dist: 3.3, yaw: 0.34, pitch: 0.26 },
    phases: [
      {
        id: 0,
        label: 'Avanza ->next',
        code: 'while (lst) { count++; lst = lst->next; }',
        caption: 'Cada pedalada salta al siguiente eslabón de la cadena sumando +1.',
        duration: 2.8,
        vars: [{ k: 'nodos', v: 'n1 → n2 → n3', accent: true }, { k: 'count', v: '1→3' }],
      },
      {
        id: 1,
        label: 'Tope NULL',
        code: 'return (count); // lst == NULL → 3',
        caption: 'Al llegar al eslabón NULL frena la bicicleta y devuelve el total 3.',
        duration: 2.3,
        vars: [{ k: 'lst', v: 'NULL' }, { k: 'return', v: '3', accent: true }],
      },
    ],
  },
  {
    id: 'hidenp',
    order: 9,
    locus: 'Mapa · Lupa',
    character: 'La Lupa del Mapa',
    accent: '#eab308',
    modelUrl: '/models/dormitorio/hidenp.glb',
    anchor: [2.65, 1.88, -4.62],
    rotY: -0.05,
    scale: 0.6,
    markerY: 1.18,
    hitBox: { w: 1.9, h: 1.4, d: 1.2, y: 0.5 },
    cam: { tx: 2.65, ty: 2.38, tz: -4.45, dist: 3.05, yaw: -0.05, pitch: 0.12 },
    phases: [
      {
        id: 0,
        label: 'Busca s1 en s2',
        code: 'while (s2[j] && s1[i]) if (s1[i]==s2[j]) i++;',
        caption: 'La Lupa rastrea s1="abc" escondida en orden dentro del mapa s2="axbycz".',
        duration: 2.6,
        vars: [{ k: 's1', v: '"abc"' }, { k: 'hallado', v: 'a → b → c', accent: true }],
      },
      {
        id: 1,
        label: "Emite '1'",
        code: "write(1, s1[i] == '\\0' ? \"1\" : \"0\", 1);",
        caption: 'Si alcanzó el final de s1 imprime \'1\'; si quedó algo pendiente imprime \'0\'.',
        duration: 2.4,
        vars: [{ k: 'stdout', v: '"1\\n"', accent: true }],
      },
    ],
  },
  {
    id: 'lcm',
    order: 10,
    locus: 'Reloj de Engranes',
    character: 'Engranajes LCM',
    accent: '#3b82f6',
    modelUrl: '/models/dormitorio/lcm.glb',
    anchor: [5.05, 1.82, -4.62],
    rotY: -0.18,
    scale: 0.66,
    markerY: 1.18,
    hitBox: { w: 1.7, h: 1.5, d: 1.2, y: 0.52 },
    cam: { tx: 4.95, ty: 2.32, tz: -4.4, dist: 3.05, yaw: -0.18, pitch: 0.14 },
    phases: [
      {
        id: 0,
        label: 'a=12, b=18',
        code: 'if (!a || !b) return (0); // pgcd = 6',
        caption: 'Dos engranajes de 12 y 18 dientes giran engranados buscando coincidir.',
        duration: 2.5,
        vars: [{ k: 'a, b', v: '12, 18' }, { k: 'pgcd', v: '6', accent: true }],
      },
      {
        id: 1,
        label: '(a / pgcd) * b',
        code: 'return ((a / pgcd(a, b)) * b); // 36',
        caption: 'Divide ANTES de multiplicar para evitar overflow: (12 / 6) * 18 = 36.',
        duration: 2.6,
        vars: [{ k: 'lcm', v: '36', accent: true }],
      },
    ],
  },
  {
    id: 'pgcd',
    order: 11,
    locus: 'Mesa · Tijeras',
    character: 'Tijeras de Euclides',
    accent: '#ef4444',
    modelUrl: '/models/dormitorio/pgcd.glb',
    anchor: [0.15, 0.72, 0.55],
    rotY: 0.08,
    scale: 0.62,
    markerY: 1.32,
    hitBox: { w: 1.8, h: 1.4, d: 1.7, y: 0.6 },
    cam: { tx: 0.15, ty: 1.28, tz: 0.55, dist: 2.95, yaw: 0.12, pitch: 0.3 },
    phases: [
      {
        id: 0,
        label: '42 % 18 = 6',
        code: 'while (b != 0) { tmp = b; b = a % b; a = tmp; }',
        caption: 'Las Tijeras recortan la cinta más larga (42) usando el resto módulo 18 → 6.',
        duration: 2.7,
        vars: [{ k: 'a', v: '42 → 18' }, { k: 'b', v: '18 → 6', accent: true }],
      },
      {
        id: 1,
        label: 'b == 0 → 6',
        code: '18 % 6 == 0 → printf("%d\\n", a); // 6',
        caption: 'Cuando el resto b llega a 0, el último divisor a = 6 es el MCD exacto.',
        duration: 2.5,
        vars: [{ k: 'pgcd', v: '6', accent: true }],
      },
    ],
  },
  {
    id: 'print_hex',
    order: 12,
    locus: 'Caballete · Paleta',
    character: 'Paleta Hexadecimal',
    accent: '#06b6d4',
    modelUrl: '/models/dormitorio/print_hex.glb',
    anchor: [2.55, 0.0, 2.45],
    rotY: -0.42,
    scale: 0.76,
    markerY: 1.62,
    hitBox: { w: 1.8, h: 1.8, d: 1.6, y: 0.85 },
    cam: { tx: 2.35, ty: 1.05, tz: 2.4, dist: 3.3, yaw: -0.4, pitch: 0.24 },
    phases: [
      {
        id: 0,
        label: 'n / 16 recursivo',
        code: 'if (n >= 16) print_hex(n / 16); // 255 / 16 = 15',
        caption: 'Divide 255 entre 16 recursivamente para pintar primero los dígitos más altos.',
        duration: 2.5,
        vars: [{ k: 'n', v: '255' }, { k: 'n/16', v: '15 (f)', accent: true }],
      },
      {
        id: 1,
        label: '"0123…abcdef"[n%16]',
        code: 'write(1, &"0123456789abcdef"[n % 16], 1); // "ff"',
        caption: 'Indexa el resto 15 en la paleta hexadecimal y pinta "ff" sobre el lienzo.',
        duration: 2.6,
        vars: [{ k: 'stdout', v: '"ff"', accent: true }],
      },
    ],
  },
  {
    id: 'ft_atoi_base',
    order: 13,
    locus: 'Enciclopedia',
    character: 'Enciclopedia Mágica',
    accent: '#6366f1',
    modelUrl: '/models/dormitorio/ft_atoi_base.glb',
    anchor: [2.65, 0.88, -4.16],
    rotY: -0.06,
    scale: 0.62,
    markerY: 1.18,
    hitBox: { w: 1.7, h: 1.3, d: 1.4, y: 0.52 },
    cam: { tx: 2.65, ty: 1.42, tz: -3.95, dist: 2.95, yaw: -0.06, pitch: 0.24 },
    phases: [
      {
        id: 0,
        label: 'Valor del dígito',
        code: "val = ('a'..'f' → 10..15) // '2'=2, 'a'=10",
        caption: 'La Enciclopedia traduce cada letra/dígito a su valor numérico válido (< base).',
        duration: 2.5,
        vars: [{ k: 'str', v: '"2a"' }, { k: 'base', v: '16', accent: true }],
      },
      {
        id: 1,
        label: 'res*base + val',
        code: 'res = res * str_base + val; // 2*16 + 10 = 42',
        caption: 'Multiplica por str_base y suma el valor: convierte "2a" en base 16 a 42.',
        duration: 2.6,
        vars: [{ k: 'return', v: '42', accent: true }],
      },
    ],
  },
  {
    id: 'str_capitalizer',
    order: 14,
    locus: 'Tocador · Corona',
    character: 'La Corona Real',
    accent: '#eab308',
    modelUrl: '/models/dormitorio/str_capitalizer.glb',
    anchor: [5.52, 0.84, -1.65],
    rotY: -Math.PI / 2,
    scale: 0.62,
    markerY: 1.32,
    hitBox: { w: 1.5, h: 1.5, d: 1.7, y: 0.62 },
    cam: { tx: 5.15, ty: 1.42, tz: -1.65, dist: 3.05, yaw: -1.52, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Baja todo',
        code: 'if (is_upper(c)) c += 32; // "hOLA mUNDO"',
        caption: 'Primero normaliza todas las letras a minúscula para limpiar mayúsculas perdidas.',
        duration: 2.3,
        vars: [{ k: 'in', v: '"hOLA mUNDO"' }],
      },
      {
        id: 1,
        label: 'Corona inicio',
        code: 'if (i == 0 || is_space(s[i-1])) c -= 32;',
        caption: 'La Corona real eleva a MAYÚSCULA solo la primera letra de cada palabra.',
        duration: 2.7,
        vars: [{ k: 'out', v: '"Hola Mundo"', accent: true }],
      },
    ],
  },
  {
    id: 'rstr_capitalizer',
    order: 15,
    locus: 'Espejo Invertido',
    character: 'Corona Invertida',
    accent: '#a855f7',
    modelUrl: '/models/dormitorio/rstr_capitalizer.glb',
    anchor: [5.7, 0.84, 1.45],
    rotY: -Math.PI / 2,
    scale: 0.62,
    markerY: 1.38,
    hitBox: { w: 1.5, h: 1.6, d: 1.6, y: 0.68 },
    cam: { tx: 5.25, ty: 1.46, tz: 1.45, dist: 3.05, yaw: -1.52, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Mira s[i + 1]',
        code: "if (is_space(s[i+1]) || s[i+1] == '\\0')",
        caption: 'Mira al vecino SIGUIENTE: si detrás viene un espacio o \'\\0\', es fin de palabra.',
        duration: 2.4,
        vars: [{ k: 'in', v: '"hola mundo"' }],
      },
      {
        id: 1,
        label: 'Corona final',
        code: 'c -= 32; // "holA mundO"',
        caption: 'La tiara plateada corona la ÚLTIMA letra de cada palabra en MAYÚSCULA.',
        duration: 2.7,
        vars: [{ k: 'out', v: '"holA mundO"', accent: true }],
      },
    ],
  },
]

export const DORMITORIO_STATION_BY_ID = Object.fromEntries(DORMITORIO_STATIONS.map((s) => [s.id, s]))

export function createDormitorioAnimators() {
  return {
    // 1. paramsum: despertador salta y retumba con ondas sonoras contando argc - 1 = 3 (ignorando av[0])
    paramsum: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.98, 0.4)
        root.add(g)
        const args = ['av0', 'a1', 'a2', 'a3']
        const tiles = args.map((lbl, i) => {
          const tile = makeTile(lbl, {
            bg: i === 0 ? '#334155' : '#7f1d1d',
            border: i === 0 ? '#94a3b8' : '#fbbf24',
            size: 0.26,
          })
          tile.mesh.position.set((i - 1.5) * 0.3, 0.14, 0)
          g.add(tile.mesh)
          return tile
        })
        const res = makeTile('= 3', { bg: '#991b1b', border: '#f87171', size: 0.36 })
        res.mesh.position.set(0, 0.58, 0)
        g.add(res.mesh)
        const rings = createShockRing(g, 0xef4444, 2)
        const badge = createActionBadge('argc - 1 = 3 🔔', { bg: '#450a0a', border: '#f87171', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 0.96, 0)
        g.add(badge.mesh)
        return { tiles, res, rings, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        const ringing = phaseIdx === 1
        applyComicBob(rig, t, {
          amp: ringing ? 0.085 : 0.045,
          speed: ringing ? 16 : 4.2,
          squash: ringing ? 0.12 : 0.06,
          tilt: ringing ? 0.16 : 0.05,
        })
        if (rig.loaded && rig.head) {
          rig.head.rotation.z = (rig.rest.headRot?.z ?? 0) + Math.sin(t * (ringing ? 28 : 6)) * (ringing ? 0.24 : 0.06)
        }
        st.tiles.forEach((tile, i) => {
          if (i === 0) {
            // av[0] se aparta y se hace pequeñito (se ignora)
            tile.mesh.scale.setScalar(0.68)
            tile.mesh.position.y = 0.06
            tile.mesh.rotation.z = -0.25
            tile.setHighlight(false)
          } else {
            const hop = Math.abs(Math.sin(t * (ringing ? 8 : 4) + i)) * (ringing ? 0.14 : 0.06)
            tile.mesh.scale.setScalar(ringing ? 1.1 : 0.96)
            tile.mesh.position.y = 0.14 + hop
            tile.setHighlight(ringing || Math.floor(p * 3) + 1 === i)
          }
        })
        st.res.mesh.scale.setScalar(ringing ? 1.18 + Math.sin(t * 10) * 0.1 : 0.62)
        st.res.mesh.rotation.z = ringing ? Math.sin(t * 14) * 0.14 : 0
        st.res.setHighlight(ringing)
        st.rings.update(t, { cx: 0, cy: 0.56, cz: -0.04, active: ringing ? 1.15 : 0.45, maxScale: 1.9, speed: ringing ? 1.8 : 0.9 })
        st.badge.setText(ringing ? '¡RIIING! argc-1 = 3' : 'ignora av[0] 🚫')
        st.badge.mesh.position.y = 0.96 + Math.sin(t * 5) * 0.04
      },
    },

    // 2. tab_mult: póster rebota y dispara puntero láser verde que enciende la tabla del 9 con chispas
    tab_mult: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.94, 0.28)
        root.add(g)
        const rows = ['1×9=9', '3×9=27', '6×9=54', '9×9=81']
        const tiles = rows.map((txt, i) => {
          const tile = makeTile(txt, { bg: '#064e3b', border: '#34d399', size: 0.36 })
          tile.mesh.position.set(i % 2 === 0 ? -0.38 : 0.38, 0.46 - Math.floor(i / 2) * 0.4, 0)
          g.add(tile.mesh)
          return tile
        })
        const sparks = createSparkBurst(g, 0x34d399, 8)
        const badge = createActionBadge('i × 9 (1..9)', { bg: '#022c22', border: '#34d399', width: 0.92, height: 0.26 })
        badge.mesh.position.set(0, 0.9, 0)
        g.add(badge.mesh)
        return { tiles, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 4.5, squash: 0.075, tilt: 0.06 })
        if (rig.loaded && rig.armR) rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + Math.sin(t * 5.2) * 0.42
        const active = phaseIdx === 0 ? (p < 0.5 ? 0 : 1) : (p < 0.5 ? 2 : 3)
        let ax = 0
        let ay = 0.25
        st.tiles.forEach((tile, i) => {
          const isAct = i === active
          const bx = i % 2 === 0 ? -0.38 : 0.38
          const by = 0.46 - Math.floor(i / 2) * 0.4
          tile.setHighlight(isAct)
          tile.mesh.position.set(bx, by + (isAct ? Math.abs(Math.sin(t * 7)) * 0.1 : 0), isAct ? 0.14 : 0)
          tile.mesh.scale.setScalar(isAct ? 1.2 : 0.9)
          if (isAct) {
            ax = bx
            ay = by
          }
        })
        st.sparks.update(t, { cx: ax, cy: ay, cz: 0.12, radius: 0.32, active: 1.0 })
        st.badge.setText(phaseIdx === 0 ? 'for i=1..9 ✨' : '9 × 9 = 81 ✓')
        st.badge.mesh.position.y = 0.9 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 3. epur_str: acordeón aplasta espacios extra haciéndolos salir volando hasta dejar 1 solo '␣'
    epur_str: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.9, 0.36)
        root.add(g)
        const w1 = makeTile('hi', { bg: '#881337', border: '#fb7185', size: 0.34 })
        const sp = makeTile('␣', { bg: '#1e293b', border: '#fbbf24', size: 0.26 })
        const junk1 = makeTile('␣', { bg: '#475569', border: '#94a3b8', size: 0.2 })
        const junk2 = makeTile('␣', { bg: '#475569', border: '#94a3b8', size: 0.2 })
        const w2 = makeTile('42', { bg: '#881337', border: '#fb7185', size: 0.34 })
        g.add(w1.mesh, sp.mesh, junk1.mesh, junk2.mesh, w2.mesh)
        const sparks = createSparkBurst(g, 0xfb7185, 8)
        const badge = createActionBadge('APLASTA → 1 ␣', { bg: '#4c0519', border: '#fb7185', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 0.64, 0)
        g.add(badge.mesh)
        return { w1, sp, junk1, junk2, w2, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        const squeeze = phaseIdx === 1 ? smoothstep(p) : Math.abs(Math.sin(t * 2.8)) * 0.25
        applyComicBob(rig, t, { amp: 0.055, speed: 5.5, squash: 0.1 + squeeze * 0.08, tilt: 0.07 })
        if (rig.loaded && rig.armL && rig.armR) {
          rig.armL.position.x = (rig.rest.armLPos?.x ?? -0.32) + squeeze * 0.16
          rig.armR.position.x = (rig.rest.armRPos?.x ?? 0.32) - squeeze * 0.16
        }
        const spread = 0.68 - squeeze * 0.32
        st.w1.mesh.position.set(-spread, 0.12 + Math.sin(t * 5) * 0.03, 0)
        st.w2.mesh.position.set(spread, 0.12 + Math.cos(t * 5) * 0.03, 0)
        st.sp.mesh.position.set(0, 0.12 + squeeze * 0.06, 0)
        st.sp.mesh.scale.setScalar(1.2 - squeeze * 0.22)
        st.sp.setHighlight(phaseIdx === 1)
        // Espacios sobrantes salen disparados por los aires al comprimir
        st.junk1.mesh.position.set(-0.2 - squeeze * 0.35, 0.12 + squeeze * 0.62, squeeze * 0.25)
        st.junk1.mesh.rotation.z = squeeze * 5.0
        st.junk1.mesh.scale.setScalar(Math.max(0.05, 1 - squeeze * 0.85))
        st.junk2.mesh.position.set(0.2 + squeeze * 0.35, 0.12 + squeeze * 0.56, squeeze * 0.25)
        st.junk2.mesh.rotation.z = -squeeze * 5.0
        st.junk2.mesh.scale.setScalar(Math.max(0.05, 1 - squeeze * 0.85))
        st.sparks.update(t, { cx: 0, cy: 0.26, cz: 0.1, radius: 0.38, active: phaseIdx === 1 ? 1.1 : 0.45 })
        st.badge.setText(phaseIdx === 0 ? '¡Sobra espacio!' : '¡PLAF! 1 solo ␣')
        st.badge.mesh.position.y = 0.64 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 4. expand_str: persiana tira del cordón y dispara 3 resortes de espacio dorados entre "hi" y "42"
    expand_str: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.38, 0.42)
        root.add(g)
        const w1 = makeTile('hi', { bg: '#0e7490', border: '#22d3ee', size: 0.32 })
        const s1 = makeTile('␣', { bg: '#78350f', border: '#fbbf24', size: 0.22 })
        const s2 = makeTile('␣', { bg: '#78350f', border: '#fbbf24', size: 0.22 })
        const s3 = makeTile('␣', { bg: '#78350f', border: '#fbbf24', size: 0.22 })
        const w2 = makeTile('42', { bg: '#0e7490', border: '#22d3ee', size: 0.32 })
        g.add(w1.mesh, s1.mesh, s2.mesh, s3.mesh, w2.mesh)
        const sparks = createSparkBurst(g, 0xfbbf24, 8)
        const badge = createActionBadge('¡EXPANDE 3 ␣!', { bg: '#083344', border: '#22d3ee', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 0.64, 0)
        g.add(badge.mesh)
        return { w1, s1, s2, s3, w2, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        const open = phaseIdx === 1 ? smoothstep(p) : 0.22 + Math.abs(Math.sin(t * 3.2)) * 0.16
        applyComicBob(rig, t, { amp: 0.055, speed: 4.8, squash: 0.08, tilt: 0.06 })
        if (rig.loaded && rig.armR) {
          rig.armR.position.y = (rig.rest.armRPos?.y ?? 0.82) - open * 0.18
        }
        const spread = 0.38 + open * 0.46
        st.w1.mesh.position.set(-spread, Math.sin(t * 5) * 0.03, 0)
        st.w2.mesh.position.set(spread, Math.cos(t * 5) * 0.03, 0)
        ;[st.s1, st.s2, st.s3].forEach((sp, i) => {
          sp.mesh.position.set((i - 1) * 0.25 * open, Math.abs(Math.sin(t * 7 + i)) * 0.1 * open, 0)
          sp.mesh.scale.setScalar(Math.max(0.15, open * 1.1))
          sp.mesh.rotation.y = Math.sin(t * 5 + i) * 0.35
          sp.setHighlight(phaseIdx === 1)
        })
        st.sparks.update(t, { cx: 0, cy: 0.1, cz: 0.1, radius: 0.48, active: phaseIdx === 1 ? 1.05 : 0.45 })
        st.badge.setText(phaseIdx === 0 ? 'Salta huecos...' : '"hi   42" (3 ␣)')
        st.badge.mesh.position.y = 0.64 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 5. add_prime_sum: lente escanea 2,3,4,5,7, patea el 4 compuesto y acumula los primos en Σ=17
    add_prime_sum: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.72, 0.58)
        root.add(g)
        const nums = [
          { n: '2', p: true },
          { n: '3', p: true },
          { n: '4', p: false },
          { n: '5', p: true },
          { n: '7', p: true },
        ]
        const tiles = nums.map((item, i) => {
          const tile = makeTile(item.n, {
            bg: item.p ? '#064e3b' : '#334155',
            border: item.p ? '#34d399' : '#f87171',
            size: 0.26,
          })
          tile.mesh.position.set((i - 2) * 0.3, 0.16, 0)
          g.add(tile.mesh)
          return { tile, isPrime: item.p }
        })
        const total = makeTile('Σ=17', { bg: '#1e3a8a', border: '#fbbf24', size: 0.36 })
        total.mesh.position.set(0, 0.58, 0)
        g.add(total.mesh)
        const sparks = createSparkBurst(g, 0x34d399, 8)
        const badge = createActionBadge('PRIMOS → Σ=17', { bg: '#022c22', border: '#fbbf24', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 0.96, 0)
        g.add(badge.mesh)
        return { tiles, total, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.05, speed: 4.4, squash: 0.075, tilt: 0.06 })
        if (rig.loaded && rig.armR) rig.armR.rotation.y = (rig.rest.armRRot?.y ?? 0) + Math.sin(t * 2.8) * 0.7
        const scan = Math.min(4, Math.floor(p * st.tiles.length))
        st.tiles.forEach((item, i) => {
          const lit = item.isPrime && (phaseIdx === 1 || i <= scan)
          item.tile.setHighlight(lit)
          if (item.isPrime) {
            item.tile.mesh.position.y = 0.16 + (lit ? 0.12 + Math.abs(Math.sin(t * 6 + i)) * 0.09 : 0)
            item.tile.mesh.scale.setScalar(lit ? 1.12 : 0.9)
          } else {
            // El 4 compuesto cae rebotando fuera de la suma
            item.tile.mesh.position.y = -0.08 + Math.sin(t * 9) * 0.03
            item.tile.mesh.rotation.z = Math.sin(t * 7) * 0.28
            item.tile.mesh.scale.setScalar(0.72)
          }
        })
        st.total.mesh.scale.setScalar(phaseIdx === 1 ? 1.2 + Math.sin(t * 8) * 0.07 : 0.78)
        st.total.setHighlight(phaseIdx === 1)
        st.sparks.update(t, { cx: (scan - 2) * 0.3, cy: 0.36, cz: 0.1, radius: 0.36, active: 0.95 })
        st.badge.setText(phaseIdx === 0 ? '4 NO es primo ✗' : '2+3+5+7 = 17 ✓')
        st.badge.mesh.position.y = 0.96 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 6. ft_range: escalador rebota subiendo peldaños [1, 2, 3] con orbe saltando paso a paso
    ft_range: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.22, 0.8)
        root.add(g)
        const tiles = ['1', '2', '3'].map((ch, i) => {
          const tile = makeTile(ch, { bg: '#7c2d12', border: '#fb923c', size: 0.3 })
          tile.mesh.position.set((i - 1) * 0.4, 0.2 + i * 0.3, 0)
          g.add(tile.mesh)
          return tile
        })
        const hopper = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 14, 10),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf97316, emissiveIntensity: 1.5 })
        )
        g.add(hopper)
        const badge = createActionBadge('SUBE [1,2,3] ↗', { bg: '#431407', border: '#fb923c', width: 0.94, height: 0.26 })
        badge.mesh.position.set(0, 1.28, 0)
        g.add(badge.mesh)
        return { tiles, hopper, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.07, speed: 5.5, squash: 0.09, tilt: 0.07 })
        if (rig.loaded && rig.armR) rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) - Math.sin(t * 6) * 0.42
        const prog = phaseIdx === 0 ? p * 0.4 : p * 2.99
        const active = Math.min(2, Math.floor(prog))
        const frac = prog - active
        const hx = (Math.min(2, prog) - 1) * 0.4
        const hy = 0.44 + Math.min(2, prog) * 0.3 + Math.sin(frac * Math.PI) * 0.26
        st.hopper.position.set(hx, hy, 0.12)
        st.hopper.scale.setScalar(1 + Math.sin(t * 10) * 0.15)
        st.tiles.forEach((tile, i) => {
          const lit = i <= active
          tile.mesh.scale.setScalar(i === active ? 1.2 : lit ? 1.05 : 0.72)
          tile.setHighlight(lit)
        })
        st.badge.setText(phaseIdx === 0 ? 'len = |e-s|+1' : 'SUBE [1, 2, 3] ↗')
        st.badge.mesh.position.y = 1.28 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 7. ft_rrange: acróbata baja saltando peldaños al revés [3, 2, 1] con orbe morado
    ft_rrange: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.25, 0.82)
        root.add(g)
        const tiles = ['3', '2', '1'].map((ch, i) => {
          const tile = makeTile(ch, { bg: '#4c1d95', border: '#c084fc', size: 0.3 })
          tile.mesh.position.set((i - 1) * 0.4, 0.8 - i * 0.3, 0)
          g.add(tile.mesh)
          return tile
        })
        const hopper = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 14, 10),
          new THREE.MeshStandardMaterial({ color: 0xf5d0fe, emissive: 0xa855f7, emissiveIntensity: 1.5 })
        )
        g.add(hopper)
        const badge = createActionBadge('BAJA [3,2,1] ↘', { bg: '#2e1065', border: '#c084fc', width: 0.94, height: 0.26 })
        badge.mesh.position.set(0, 1.28, 0)
        g.add(badge.mesh)
        return { tiles, hopper, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.07, speed: 5.5, squash: 0.09, tilt: -0.07 })
        if (rig.loaded && rig.armL && rig.armR) {
          rig.armL.rotation.x = (rig.rest.armLRot?.x ?? 0) + Math.sin(t * 6.5) * 0.4
          rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) - Math.sin(t * 6.5) * 0.4
        }
        const prog = phaseIdx === 0 ? p * 0.4 : p * 2.99
        const active = Math.min(2, Math.floor(prog))
        const frac = prog - active
        const hx = (Math.min(2, prog) - 1) * 0.4
        const hy = 1.04 - Math.min(2, prog) * 0.3 + Math.sin(frac * Math.PI) * 0.26
        st.hopper.position.set(hx, hy, 0.12)
        st.tiles.forEach((tile, i) => {
          const lit = i <= active
          tile.mesh.scale.setScalar(i === active ? 1.2 : lit ? 1.05 : 0.72)
          tile.setHighlight(lit)
        })
        st.badge.setText(phaseIdx === 0 ? 'Empieza en END!' : 'BAJA [3, 2, 1] ↘')
        st.badge.mesh.position.y = 1.28 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 8. ft_list_size: tren chuchu rebota con aros de vapor y vagones n1 → n2 → n3 → NULL saltando
    ft_list_size: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.16, 0.74)
        root.add(g)
        const labels = ['n1', 'n2', 'n3', 'NULL']
        const nodes = labels.map((lbl, i) => {
          const isNull = i === 3
          const tile = makeTile(lbl, {
            bg: isNull ? '#334155' : '#991b1b',
            border: isNull ? '#94a3b8' : '#fbbf24',
            size: 0.28,
          })
          tile.mesh.position.set((i - 1.5) * 0.38, 0.24, 0)
          g.add(tile.mesh)
          return tile
        })
        const steam = createShockRing(g, 0xfbbf24, 2)
        const badge = createActionBadge('CHU-CHU: n=3 🚂', { bg: '#450a0a', border: '#fbbf24', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 0.78, 0)
        g.add(badge.mesh)
        return { nodes, steam, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.06, speed: phaseIdx === 0 ? 7.5 : 3.5, squash: 0.085, tilt: 0.06 })
        if (rig.loaded && rig.armL && rig.armR) {
          const spin = phaseIdx === 0 ? t * 7.5 : t * 1.4
          rig.armL.rotation.z = -spin
          rig.armR.rotation.z = -spin
        }
        const idx = phaseIdx === 0 ? Math.min(2, Math.floor(p * 3)) : 3
        st.nodes.forEach((tile, i) => {
          const active = i === idx
          tile.setHighlight(i <= idx)
          tile.mesh.position.y = 0.24 + (active ? 0.2 + Math.abs(Math.sin(t * 9)) * 0.08 : i < idx ? 0.07 : 0)
          tile.mesh.scale.setScalar(active ? 1.18 : 0.92)
        })
        st.steam.update(t, { cx: (idx - 1.5) * 0.38, cy: 0.42, cz: 0.06, active: 0.95, maxScale: 1.5, flat: true })
        st.badge.setText(phaseIdx === 0 ? `Vagón #${idx + 1} → next` : 'NULL → return 3')
        st.badge.mesh.position.y = 0.78 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 9. hidenp: lupa barre foco dorado sobre "axbyc", pesca a, b, c en orden y enciende un '1' gigante
    hidenp: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.2, 0.45)
        root.add(g)
        const chars = ['a', 'x', 'b', 'y', 'c']
        const tiles = chars.map((ch, i) => {
          const hit = i % 2 === 0
          const tile = makeTile(ch, {
            bg: hit ? '#064e3b' : '#1e293b',
            border: hit ? '#fbbf24' : '#64748b',
            size: 0.26,
          })
          tile.mesh.position.set((i - 2) * 0.3, 0.14, 0)
          g.add(tile.mesh)
          return { tile, hit }
        })
        const spot = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 0.65, 16, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
        )
        spot.position.set(0, 0.42, 0.06)
        g.add(spot)
        const res = makeTile('1', { bg: '#065f46', border: '#34d399', size: 0.36 })
        res.mesh.position.set(0, 0.62, 0.1)
        g.add(res.mesh)
        const badge = createActionBadge('¡OCULTA! → 1 🔍', { bg: '#022c22', border: '#34d399', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 1.0, 0)
        g.add(badge.mesh)
        return { tiles, spot, res, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.05, speed: 4.5, squash: 0.07, tilt: 0.07 })
        const scanPos = phaseIdx === 0 ? -0.6 + p * 1.2 : Math.sin(t * 2.8) * 0.55
        if (rig.loaded && rig.head) {
          rig.head.position.x = (rig.rest.headPos?.x ?? 0) + scanPos * 0.35
        }
        st.spot.position.x = scanPos
        const step = phaseIdx === 0 ? Math.floor(p * 5) : 5
        st.tiles.forEach((item, i) => {
          const lit = item.hit && i <= step
          item.tile.setHighlight(lit)
          item.tile.mesh.position.y = 0.14 + (lit ? 0.12 + Math.sin(t * 6 + i) * 0.05 : 0)
          item.tile.mesh.scale.setScalar(lit ? 1.15 : 0.84)
        })
        st.res.mesh.scale.setScalar(phaseIdx === 1 ? 1.22 + Math.sin(t * 8) * 0.08 : 0.45)
        st.res.setHighlight(phaseIdx === 1)
        st.badge.setText(phaseIdx === 0 ? 'Busca a → b → c' : '¡ENCONTRADA! → 1')
        st.badge.mesh.position.y = 1.0 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 10. lcm: dos engranajes vibran y chocan chispas hasta sincronizar 12 y 18 en 36
    lcm: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.14, 0.42)
        root.add(g)
        const tA = makeTile('12', { bg: '#78350f', border: '#fbbf24', size: 0.3 })
        tA.mesh.position.set(-0.44, 0.06, 0)
        const tB = makeTile('18', { bg: '#1e3a8a', border: '#60a5fa', size: 0.3 })
        tB.mesh.position.set(0.44, 0.06, 0)
        const tRes = makeTile('36', { bg: '#064e3b', border: '#34d399', size: 0.38 })
        tRes.mesh.position.set(0, 0.94, 0.08)
        g.add(tA.mesh, tB.mesh, tRes.mesh)
        const rings = createShockRing(g, 0x34d399, 2)
        const sparks = createSparkBurst(g, 0xfbbf24, 8)
        const badge = createActionBadge('(a*b)/MCD = 36', { bg: '#052e16', border: '#34d399', width: 0.98, height: 0.26 })
        badge.mesh.position.set(0, 1.34, 0)
        g.add(badge.mesh)
        return { tA, tB, tRes, rings, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.05, speed: 5.2, squash: 0.075, tilt: 0.06 })
        if (rig.loaded && rig.armL && rig.armR) {
          rig.armL.rotation.z = t * 3.0
          rig.armR.rotation.z = -t * 4.0
        }
        st.tA.mesh.position.y = 0.06 + Math.sin(t * 5) * 0.06
        st.tB.mesh.position.y = 0.06 + Math.cos(t * 5) * 0.06
        st.tA.setHighlight(phaseIdx === 0)
        st.tB.setHighlight(phaseIdx === 0)
        st.tRes.setHighlight(phaseIdx === 1)
        st.tRes.mesh.scale.setScalar(phaseIdx === 1 ? 1.24 + Math.sin(t * 8) * 0.08 : 0.82)
        st.rings.update(t, { cx: 0, cy: 0.94, cz: 0.02, active: phaseIdx === 1 ? 1.1 : 0.45, maxScale: 1.8 })
        st.sparks.update(t, { cx: 0, cy: 0.5, cz: 0.1, radius: 0.44, active: 0.95 })
        st.badge.setText(phaseIdx === 0 ? '12 ⚙ 18 girando' : 'MCM(12,18) = 36 ✓')
        st.badge.mesh.position.y = 1.34 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 11. pgcd: tijeras cortan ferozmente haciendo saltar trozos recortados hasta igualar MCD = 6
    pgcd: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.24, 0.64)
        root.add(g)
        const barA = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.15, 0.15),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.35, roughness: 0.22 })
        )
        barA.position.set(0, 0.3, 0)
        const barB = new THREE.Mesh(
          new THREE.BoxGeometry(0.58, 0.15, 0.15),
          new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.35, roughness: 0.22 })
        )
        barB.position.set(0, 0.08, 0)
        const chip = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.14, 0.14),
          new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xef4444, emissiveIntensity: 0.7 })
        )
        g.add(barA, barB, chip)
        const res = makeTile('MCD=6', { bg: '#7f1d1d', border: '#fbbf24', size: 0.36 })
        res.mesh.position.set(0, 0.68, 0)
        g.add(res.mesh)
        const sparks = createSparkBurst(g, 0xfbbf24, 8)
        const badge = createActionBadge('¡RECORTA → 6! ✂️', { bg: '#450a0a', border: '#fbbf24', width: 0.98, height: 0.26 })
        badge.mesh.position.set(0, 1.08, 0)
        g.add(badge.mesh)
        return { barA, barB, chip, res, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.06, speed: 6.5, squash: 0.09, tilt: 0.07 })
        const snip = Math.abs(Math.sin(t * 9.5)) * 0.42
        if (rig.loaded && rig.armL && rig.armR) {
          rig.armL.rotation.z = (rig.rest.armLRot?.z ?? 0) - snip
          rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + snip
        }
        const cut = phaseIdx === 0 ? smoothstep(p) : 1
        st.barA.scale.x = 1 - cut * 0.56
        st.barB.scale.x = 1 - cut * 0.44
        // Trozo cortado salta y gira por los aires en bucle
        const fly = (t * 1.4) % 1
        st.chip.position.set(0.35 + fly * 0.65, 0.3 + Math.sin(fly * Math.PI) * 0.45 - fly * 0.3, fly * 0.2)
        st.chip.rotation.set(fly * 6, fly * 5, fly * 7)
        st.chip.scale.setScalar(Math.max(0.05, 1 - fly * 0.85))
        st.res.mesh.scale.setScalar(phaseIdx === 1 ? 1.2 + Math.sin(t * 8) * 0.07 : 0.78)
        st.res.setHighlight(phaseIdx === 1)
        st.sparks.update(t, { cx: 0.2, cy: 0.28, cz: 0.1, radius: 0.38, active: 1.0 })
        st.badge.setText(phaseIdx === 0 ? 'a -= b ¡SNIP! ✂️' : 'a == b → MCD = 6')
        st.badge.mesh.position.y = 1.08 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 12. print_hex: pincel da brochazos locos salpicando gotas cian para pintar 255 → 0xff
    print_hex: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.96, 0.44)
        root.add(g)
        const dec = makeTile('255', { bg: '#1e293b', border: '#94a3b8', size: 0.3 })
        dec.mesh.position.set(-0.38, 0.28, 0)
        const hex = makeTile('0xff', { bg: '#0e7490', border: '#22d3ee', size: 0.38 })
        hex.mesh.position.set(0.34, 0.28, 0.06)
        g.add(dec.mesh, hex.mesh)
        const sparks = createSparkBurst(g, 0x22d3ee, 10)
        const badge = createActionBadge('BASE 16 → 0xff 🎨', { bg: '#083344', border: '#22d3ee', width: 1.0, height: 0.26 })
        badge.mesh.position.set(0, 0.76, 0)
        g.add(badge.mesh)
        return { dec, hex, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 5.5, squash: 0.08, tilt: 0.08 })
        if (rig.loaded && rig.armR) {
          rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + Math.sin(t * 7.2) * 0.45
          rig.armR.position.x = (rig.rest.armRPos?.x ?? 0.36) + Math.sin(t * 4.8) * 0.1
        }
        st.dec.setHighlight(phaseIdx === 0)
        st.dec.mesh.position.y = 0.28 + Math.sin(t * 4) * 0.04
        st.hex.setHighlight(phaseIdx === 1)
        st.hex.mesh.position.y = 0.28 + (phaseIdx === 1 ? Math.abs(Math.sin(t * 7)) * 0.1 : 0)
        st.hex.mesh.rotation.y = phaseIdx === 1 ? Math.sin(t * 5) * 0.3 : 0
        st.hex.mesh.scale.setScalar(phaseIdx === 1 ? 1.2 : 0.78)
        st.sparks.update(t, { cx: 0.32, cy: 0.3, cz: 0.12, radius: 0.44, active: phaseIdx === 1 ? 1.15 : 0.55 })
        st.badge.setText(phaseIdx === 0 ? 'n / 16 & n % 16' : '"ff" en Base 16 🎨')
        st.badge.mesh.position.y = 0.76 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 13. ft_atoi_base: grimorio aletea disparando rayo mágico de 2a₁₆ → = 42
    ft_atoi_base: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.8, 0.46)
        root.add(g)
        const tIn = makeTile('2a₁₆', { bg: '#312e81', border: '#818cf8', size: 0.32 })
        tIn.mesh.position.set(-0.42, 0.18, 0)
        const tOut = makeTile('= 42', { bg: '#064e3b', border: '#fbbf24', size: 0.36 })
        tOut.mesh.position.set(0.42, 0.18, 0)
        const bolt = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 12, 10),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0x818cf8, emissiveIntensity: 1.8 })
        )
        g.add(tIn.mesh, tOut.mesh, bolt)
        const sparks = createSparkBurst(g, 0x818cf8, 8)
        const badge = createActionBadge('2×16 + 10 = 42 ✨', { bg: '#1e1b4b', border: '#818cf8', width: 1.0, height: 0.26 })
        badge.mesh.position.set(0, 0.66, 0)
        g.add(badge.mesh)
        return { tIn, tOut, bolt, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.06, speed: 5.0, squash: 0.08, tilt: 0.06 })
        if (rig.loaded && rig.armL && rig.armR) {
          const flap = Math.sin(t * 7.2) * 0.34
          rig.armL.rotation.z = (rig.rest.armLRot?.z ?? 0) + flap
          rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) - flap
        }
        const fly = (t * 0.9) % 1
        st.bolt.position.set(-0.42 + fly * 0.84, 0.18 + Math.sin(fly * Math.PI) * 0.26, 0.12)
        st.tIn.setHighlight(phaseIdx === 0)
        st.tIn.mesh.position.y = 0.18 + Math.sin(t * 4.5) * 0.05
        st.tOut.setHighlight(phaseIdx === 1)
        st.tOut.mesh.position.y = 0.18 + Math.cos(t * 4.5) * 0.05
        st.tOut.mesh.scale.setScalar(phaseIdx === 1 ? 1.2 + Math.sin(t * 7) * 0.06 : 0.82)
        st.sparks.update(t, { cx: st.bolt.position.x, cy: st.bolt.position.y, cz: 0.12, radius: 0.28, active: 1.0 })
        st.badge.setText(phaseIdx === 0 ? 'res = res*base + v' : '2a₁₆ = 42 ✨')
        st.badge.mesh.position.y = 0.66 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 14. str_capitalizer: coronas doradas giratorias bajan del cielo y coronan H y M
    str_capitalizer: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.9, 0.5)
        root.add(g)
        const letters = ['H', 'o', 'l', 'a', 'M', 'u']
        const tiles = letters.map((ch, i) => {
          const isCap = i === 0 || i === 4
          const tile = makeTile(ch, {
            bg: isCap ? '#78350f' : '#1e293b',
            border: isCap ? '#fbbf24' : '#64748b',
            size: 0.26,
          })
          tile.mesh.position.set((i - 2.5) * 0.28 + (i >= 4 ? 0.14 : 0), 0.12, 0)
          g.add(tile.mesh)
          return { tile, isCap, x: tile.mesh.position.x }
        })
        const crownMat = new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xf59e0b,
          emissiveIntensity: 1.1,
          metalness: 0.7,
        })
        const crowns = [tiles[0].x, tiles[4].x].map((x) => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 16), crownMat)
          ring.rotation.x = Math.PI / 2
          ring.position.set(x, 0.58, 0)
          g.add(ring)
          return ring
        })
        const badge = createActionBadge('1ª LETRA → MAYÚS 👑', { bg: '#451a03', border: '#fbbf24', width: 1.05, height: 0.26 })
        badge.mesh.position.set(0, 0.86, 0)
        g.add(badge.mesh)
        return { tiles, crowns, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 4.5, squash: 0.075, tilt: 0.06 })
        if (rig.loaded && rig.head) rig.head.rotation.y = (rig.rest.headRot?.y ?? 0) + Math.sin(t * 3.2) * 0.35
        if (rig.loaded && rig.armR) rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + Math.sin(t * 6) * 0.38
        const lift = phaseIdx === 1 ? smoothstep(p) : 0.2 + Math.abs(Math.sin(t * 3)) * 0.15
        st.tiles.forEach((item, i) => {
          item.tile.mesh.position.y = 0.12 + (item.isCap ? lift * 0.28 + Math.sin(t * 6 + i) * 0.04 : 0)
          item.tile.mesh.scale.setScalar(item.isCap ? 1 + lift * 0.2 : 0.86)
          item.tile.setHighlight(item.isCap && phaseIdx === 1)
        })
        st.crowns.forEach((c, i) => {
          c.position.y = 0.62 - lift * 0.08 + Math.sin(t * 6 + i) * 0.05
          c.rotation.z = t * 4
        })
        st.badge.setText(phaseIdx === 0 ? 'Todo a minúscula...' : '¡CORONA 1ª LETRA! 👑')
        st.badge.mesh.position.y = 0.86 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 15. rstr_capitalizer: tiaras cian bajan y coronan la ÚLTIMA letra de cada palabra ("holA gO")
    rstr_capitalizer: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.9, 0.5)
        root.add(g)
        const letters = ['h', 'o', 'l', 'A', 'g', 'O']
        const tiles = letters.map((ch, i) => {
          const isCap = i === 3 || i === 5
          const tile = makeTile(ch, {
            bg: isCap ? '#4c1d95' : '#1e293b',
            border: isCap ? '#22d3ee' : '#64748b',
            size: 0.26,
          })
          tile.mesh.position.set((i - 2.5) * 0.28 + (i >= 4 ? 0.14 : 0), 0.12, 0)
          g.add(tile.mesh)
          return { tile, isCap, x: tile.mesh.position.x }
        })
        const tiaraMat = new THREE.MeshStandardMaterial({
          color: 0x22d3ee,
          emissive: 0xa855f7,
          emissiveIntensity: 1.2,
          metalness: 0.7,
        })
        const tiaras = [tiles[3].x, tiles[5].x].map((x) => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 16), tiaraMat)
          ring.rotation.x = Math.PI / 2
          ring.position.set(x, 0.58, 0)
          g.add(ring)
          return ring
        })
        const badge = createActionBadge('ÚLTIMA → MAYÚS 👑', { bg: '#2e1065', border: '#22d3ee', width: 1.05, height: 0.26 })
        badge.mesh.position.set(0, 0.86, 0)
        g.add(badge.mesh)
        return { tiles, tiaras, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 4.5, squash: 0.075, tilt: -0.06 })
        if (rig.loaded && rig.head) rig.head.rotation.y = (rig.rest.headRot?.y ?? 0) - Math.sin(t * 3.2) * 0.35
        if (rig.loaded && rig.armR) rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + Math.sin(t * 6) * 0.38
        const lift = phaseIdx === 1 ? smoothstep(p) : 0.2 + Math.abs(Math.sin(t * 3)) * 0.15
        st.tiles.forEach((item, i) => {
          item.tile.mesh.position.y = 0.12 + (item.isCap ? lift * 0.28 + Math.sin(t * 6 + i) * 0.04 : 0)
          item.tile.mesh.scale.setScalar(item.isCap ? 1 + lift * 0.2 : 0.86)
          item.tile.setHighlight(item.isCap && phaseIdx === 1)
        })
        st.tiaras.forEach((c, i) => {
          c.position.y = 0.62 - lift * 0.08 + Math.sin(t * 6 + i) * 0.05
          c.rotation.z = -t * 4
        })
        st.badge.setText(phaseIdx === 0 ? 'Mira s[i+1] == ␣' : '¡CORONA FINAL! 👑')
        st.badge.mesh.position.y = 0.86 + Math.sin(t * 4.5) * 0.04
      },
    },
  }
}
