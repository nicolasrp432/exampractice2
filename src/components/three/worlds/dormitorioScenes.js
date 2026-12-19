import * as THREE from 'three'
import { smoothstep as _smoothstep } from '../dioramas/cocinaScenes'

/* ─────────────────────────────────────────────────────────────────────────────
   dormitorioScenes.js · 15 estaciones y animaciones PBR del Dormitorio
   (Nivel 3 · Exam Rank 02) dentro de `dormitorio_mundo.glb`.
   ──────────────────────────────────────────────────────────────────────────── */

const smoothstep = (x) => _smoothstep(0, 1, x)

const SHARED_TILE_BOX_GEO = new THREE.BoxGeometry(0.4, 0.4, 0.1)
const SHARED_TILE_FACE_GEO = new THREE.PlaneGeometry(0.36, 0.36)

function makeTileFaceTex(char, bg, border) {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, 128)
  grad.addColorStop(0, bg)
  grad.addColorStop(1, '#0f172a')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.roundRect(4, 4, 120, 120, 18)
  ctx.fill()

  ctx.strokeStyle = border
  ctx.lineWidth = 6
  ctx.stroke()

  const label = String(char)
  const fs = label.length >= 5 ? 22 : label.length === 4 ? 28 : label.length === 3 ? 36 : label.length === 2 ? 46 : 62
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 ${fs}px "JetBrains Mono", ui-monospace, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, 64, 66)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function makeTile(char, { bg = '#1e293b', border = '#38bdf8', size = 0.28 } = {}) {
  const group = new THREE.Group()
  const s = size / 0.4
  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(border),
    emissive: new THREE.Color(border),
    emissiveIntensity: 0.16,
    roughness: 0.24,
    metalness: 0.25,
  })
  const body = new THREE.Mesh(SHARED_TILE_BOX_GEO, bodyMat)
  body.userData.isSharedGeo = true
  body.scale.setScalar(s)
  group.add(body)

  const faceTex = makeTileFaceTex(char, bg, border)
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.18,
    metalness: 0.08,
    emissive: new THREE.Color(border),
    emissiveIntensity: 0.08,
  })
  const front = new THREE.Mesh(SHARED_TILE_FACE_GEO, faceMat)
  front.userData.isSharedGeo = true
  front.scale.setScalar(s)
  front.position.z = 0.052 * s
  const back = new THREE.Mesh(SHARED_TILE_FACE_GEO, faceMat)
  back.userData.isSharedGeo = true
  back.scale.setScalar(s)
  back.rotation.y = Math.PI
  back.position.z = -0.052 * s
  group.add(front, back)

  return {
    mesh: group,
    setHighlight: (on) => {
      bodyMat.emissiveIntensity = on ? 0.85 : 0.16
      faceMat.emissiveIntensity = on ? 0.36 : 0.08
    },
  }
}

function idleBob(rig, t, amp = 0.03, speed = 2.6) {
  if (!rig?.loaded || !rig.body) return
  rig.body.position.y = rig.rest.bodyPos.y + Math.sin(t * speed) * amp
}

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
    // 1. paramsum: despertador vibra y cuenta 3 argumentos saltando av[0]
    paramsum: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.98, 0.36)
        root.add(g)
        const args = ['av0', 'a1', 'a2', 'a3']
        const tiles = args.map((lbl, i) => {
          const tile = makeTile(lbl, {
            bg: i === 0 ? '#334155' : '#7f1d1d',
            border: i === 0 ? '#94a3b8' : '#fbbf24',
            size: 0.24,
          })
          tile.mesh.position.set((i - 1.5) * 0.28, 0.14, 0)
          g.add(tile.mesh)
          return tile
        })
        const res = makeTile('= 3', { bg: '#991b1b', border: '#f87171', size: 0.34 })
        res.mesh.position.set(0, 0.56, 0)
        g.add(res.mesh)
        return { tiles, res }
      },
      update(st, phaseIdx, p, t, rig) {
        if (rig.loaded && rig.head) {
          rig.head.rotation.z = Math.sin(t * (phaseIdx === 1 ? 24 : 5)) * (phaseIdx === 1 ? 0.18 : 0.04)
        }
        st.tiles.forEach((tile, i) => {
          tile.mesh.scale.setScalar(i === 0 ? 0.72 : 1.0)
          tile.setHighlight(phaseIdx === 1 && i > 0)
          tile.mesh.position.y = 0.14 + Math.sin(t * 3 + i) * 0.025
        })
        st.res.mesh.scale.setScalar(phaseIdx === 1 ? 1.12 + Math.sin(t * 6) * 0.06 : 0.5)
        st.res.setHighlight(phaseIdx === 1)
      },
    },

    // 2. tab_mult: 4 filas brillantes de la tabla del 9 frente al póster
    tab_mult: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.92, 0.22)
        root.add(g)
        const rows = ['1x9=9', '3x9=27', '6x9=54', '9x9=81']
        const tiles = rows.map((txt, i) => {
          const tile = makeTile(txt, { bg: '#064e3b', border: '#34d399', size: 0.34 })
          tile.mesh.position.set((i % 2 === 0 ? -0.36 : 0.36), 0.45 - Math.floor(i / 2) * 0.38, 0)
          g.add(tile.mesh)
          return tile
        })
        return { tiles }
      },
      update(st, phaseIdx, p, t, rig) {
        idleBob(rig, t, 0.03, 2.5)
        if (rig.loaded && rig.armR) rig.armR.rotation.z = rig.rest.armRRot.z + Math.sin(t * 3.5) * 0.25
        const active = phaseIdx === 0 ? (p < 0.5 ? 0 : 1) : (p < 0.5 ? 2 : 3)
        st.tiles.forEach((tile, i) => {
          tile.setHighlight(i === active)
          tile.mesh.scale.setScalar(i === active ? 1.15 : 0.92)
        })
      },
    },

    // 3. epur_str: fuelle del acordeón se comprime apretando huecos a 1 solo espacio
    epur_str: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.88, 0.32)
        root.add(g)
        const w1 = makeTile('hi', { bg: '#881337', border: '#fb7185', size: 0.32 })
        const sp = makeTile('␣', { bg: '#1e293b', border: '#fbbf24', size: 0.24 })
        const w2 = makeTile('42', { bg: '#881337', border: '#fb7185', size: 0.32 })
        g.add(w1.mesh, sp.mesh, w2.mesh)
        return { w1, sp, w2 }
      },
      update(st, phaseIdx, p, t, rig) {
        const squeeze = phaseIdx === 1 ? smoothstep(p) : 0
        if (rig.loaded && rig.armL && rig.armR) {
          rig.armL.position.x = -0.32 + squeeze * 0.14
          rig.armR.position.x = 0.32 - squeeze * 0.14
        }
        const spread = 0.62 - squeeze * 0.28
        st.w1.mesh.position.set(-spread, 0.12, 0)
        st.w2.mesh.position.set(spread, 0.12, 0)
        st.sp.mesh.position.set(0, 0.12, 0)
        st.sp.mesh.scale.setScalar(1.2 - squeeze * 0.3)
        st.sp.setHighlight(phaseIdx === 1)
      },
    },

    // 4. expand_str: persiana tira del cordón y separa las palabras con 3 espacios exactos
    expand_str: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.35, 0.38)
        root.add(g)
        const w1 = makeTile('hi', { bg: '#0e7490', border: '#22d3ee', size: 0.3 })
        const s1 = makeTile('␣', { bg: '#78350f', border: '#fbbf24', size: 0.2 })
        const s2 = makeTile('␣', { bg: '#78350f', border: '#fbbf24', size: 0.2 })
        const s3 = makeTile('␣', { bg: '#78350f', border: '#fbbf24', size: 0.2 })
        const w2 = makeTile('42', { bg: '#0e7490', border: '#22d3ee', size: 0.3 })
        g.add(w1.mesh, s1.mesh, s2.mesh, s3.mesh, w2.mesh)
        return { w1, s1, s2, s3, w2 }
      },
      update(st, phaseIdx, p, t, rig) {
        const open = phaseIdx === 1 ? smoothstep(p) : 0.15
        if (rig.loaded && rig.armR) rig.armR.position.y = 0.82 - open * 0.16
        const spread = 0.36 + open * 0.42
        st.w1.mesh.position.set(-spread, 0, 0)
        st.w2.mesh.position.set(spread, 0, 0)
        ;[st.s1, st.s2, st.s3].forEach((sp, i) => {
          sp.mesh.position.set((i - 1) * 0.24 * open, 0, 0)
          sp.mesh.scale.setScalar(Math.max(0.01, open))
          sp.setHighlight(phaseIdx === 1)
        })
      },
    },

    // 5. add_prime_sum: números 2,3,4,5,6,7 pasan bajo la lente; primos suman 17
    add_prime_sum: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.72, 0.56)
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
            border: item.p ? '#34d399' : '#94a3b8',
            size: 0.24,
          })
          tile.mesh.position.set((i - 2) * 0.28, 0.16, 0)
          g.add(tile.mesh)
          return { tile, isPrime: item.p }
        })
        const total = makeTile('Σ=17', { bg: '#1e3a8a', border: '#fbbf24', size: 0.34 })
        total.mesh.position.set(0, 0.56, 0)
        g.add(total.mesh)
        return { tiles, total }
      },
      update(st, phaseIdx, p, t, rig) {
        if (rig.loaded && rig.armR) rig.armR.rotation.y = t * 1.4
        const scan = Math.floor(p * st.tiles.length)
        st.tiles.forEach((item, i) => {
          item.tile.setHighlight(item.isPrime && (phaseIdx === 1 || i <= scan))
          item.tile.mesh.position.y = 0.16 + (item.isPrime ? Math.sin(t * 3 + i) * 0.04 : -0.04)
        })
        st.total.mesh.scale.setScalar(phaseIdx === 1 ? 1.12 : 0.7)
        st.total.setHighlight(phaseIdx === 1)
      },
    },

    // 6. ft_range: peldaños [1, 2, 3] ascendiendo desde start hasta end
    ft_range: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.2, 0.78)
        root.add(g)
        const tiles = ['1', '2', '3'].map((ch, i) => {
          const tile = makeTile(ch, { bg: '#7c2d12', border: '#fb923c', size: 0.28 })
          tile.mesh.position.set((i - 1) * 0.38, 0.2 + i * 0.28, 0)
          g.add(tile.mesh)
          return tile
        })
        return { tiles }
      },
      update(st, phaseIdx, p, t, rig) {
        idleBob(rig, t, 0.035, 2.8)
        if (rig.loaded && rig.armR) rig.armR.rotation.x = rig.rest.armRRot.x - Math.sin(t * 4) * 0.25
        const active = phaseIdx === 0 ? 0 : Math.min(2, Math.floor(p * 3))
        st.tiles.forEach((tile, i) => {
          const show = phaseIdx === 1 ? (i <= active ? 1.08 : 0.5) : 0.75
          tile.mesh.scale.setScalar(show)
          tile.setHighlight(i === active)
        })
      },
    },

    // 7. ft_rrange: peldaños [3, 2, 1] bajando en orden inverso
    ft_rrange: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.25, 0.8)
        root.add(g)
        const tiles = ['3', '2', '1'].map((ch, i) => {
          const tile = makeTile(ch, { bg: '#4c1d95', border: '#c084fc', size: 0.28 })
          tile.mesh.position.set((i - 1) * 0.38, 0.76 - i * 0.28, 0)
          g.add(tile.mesh)
          return tile
        })
        return { tiles }
      },
      update(st, phaseIdx, p, t, rig) {
        idleBob(rig, t, 0.035, 2.8)
        if (rig.loaded && rig.armL && rig.armR) {
          rig.armL.rotation.x = Math.sin(t * 4) * 0.24
          rig.armR.rotation.x = -Math.sin(t * 4) * 0.24
        }
        const active = phaseIdx === 0 ? 0 : Math.min(2, Math.floor(p * 3))
        st.tiles.forEach((tile, i) => {
          tile.mesh.scale.setScalar(phaseIdx === 1 && i <= active ? 1.08 : 0.75)
          tile.setHighlight(i === active)
        })
      },
    },

    // 8. ft_list_size: ruedas giran y cadena de nodos n1 → n2 → n3 → NULL se ilumina
    ft_list_size: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.14, 0.72)
        root.add(g)
        const labels = ['n1', 'n2', 'n3', 'NULL']
        const nodes = labels.map((lbl, i) => {
          const isNull = i === 3
          const tile = makeTile(lbl, {
            bg: isNull ? '#334155' : '#991b1b',
            border: isNull ? '#94a3b8' : '#fbbf24',
            size: 0.26,
          })
          tile.mesh.position.set((i - 1.5) * 0.36, 0.24, 0)
          g.add(tile.mesh)
          return tile
        })
        return { nodes }
      },
      update(st, phaseIdx, p, t, rig) {
        if (rig.loaded && rig.armL && rig.armR) {
          const spin = phaseIdx === 0 ? t * 4.5 : t * 0.4
          rig.armL.rotation.z = -spin
          rig.armR.rotation.z = -spin
        }
        const idx = phaseIdx === 0 ? Math.min(2, Math.floor(p * 3)) : 3
        st.nodes.forEach((tile, i) => {
          tile.setHighlight(i === idx)
          tile.mesh.position.y = 0.24 + (i === idx ? 0.12 : 0)
        })
      },
    },

    // 9. hidenp: Lupa escanea s1="abc" en s2="axbycz" y emite '1'
    hidenp: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.18, 0.42)
        root.add(g)
        const chars = ['a', 'x', 'b', 'y', 'c']
        const tiles = chars.map((ch, i) => {
          const hit = i % 2 === 0
          const tile = makeTile(ch, {
            bg: hit ? '#064e3b' : '#1e293b',
            border: hit ? '#fbbf24' : '#64748b',
            size: 0.24,
          })
          tile.mesh.position.set((i - 2) * 0.28, 0.12, 0)
          g.add(tile.mesh)
          return { tile, hit }
        })
        const res = makeTile('1', { bg: '#065f46', border: '#34d399', size: 0.32 })
        res.mesh.position.set(0, 0.56, 0.08)
        g.add(res.mesh)
        return { tiles, res }
      },
      update(st, phaseIdx, p, t, rig) {
        if (rig.loaded && rig.head) {
          rig.head.position.x = Math.sin(t * 2.2) * 0.22
        }
        const step = phaseIdx === 0 ? Math.floor(p * 5) : 5
        st.tiles.forEach((item, i) => {
          item.tile.setHighlight(item.hit && i <= step)
        })
        st.res.mesh.scale.setScalar(phaseIdx === 1 ? 1.15 : 0.45)
        st.res.setHighlight(phaseIdx === 1)
      },
    },

    // 10. lcm: dos engranajes rotan engranados en sentidos opuestos mostrando 36
    lcm: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.12, 0.38)
        root.add(g)
        const tA = makeTile('12', { bg: '#78350f', border: '#fbbf24', size: 0.28 })
        tA.mesh.position.set(-0.42, 0.0, 0)
        const tB = makeTile('18', { bg: '#1e3a8a', border: '#60a5fa', size: 0.28 })
        tB.mesh.position.set(0.42, 0.0, 0)
        const tRes = makeTile('36', { bg: '#064e3b', border: '#34d399', size: 0.34 })
        tRes.mesh.position.set(0, 0.92, 0.06)
        g.add(tA.mesh, tB.mesh, tRes.mesh)
        return { tA, tB, tRes }
      },
      update(st, phaseIdx, p, t, rig) {
        if (rig.loaded && rig.armL && rig.armR) {
          rig.armL.rotation.z = t * 1.4
          rig.armR.rotation.z = -t * (1.4 * 8 / 6)
        }
        st.tA.setHighlight(phaseIdx === 0)
        st.tB.setHighlight(phaseIdx === 0)
        st.tRes.setHighlight(phaseIdx === 1)
        st.tRes.mesh.scale.setScalar(phaseIdx === 1 ? 1.16 : 0.78)
      },
    },

    // 11. pgcd: hojas de las tijeras cortan la cinta de 42 → 18 → 6
    pgcd: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.24, 0.62)
        root.add(g)
        const barA = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.14, 0.14),
          new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25 })
        )
        barA.position.set(0, 0.28, 0)
        const barB = new THREE.Mesh(
          new THREE.BoxGeometry(0.54, 0.14, 0.14),
          new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.25 })
        )
        barB.position.set(0, 0.06, 0)
        const res = makeTile('MCD=6', { bg: '#7f1d1d', border: '#fbbf24', size: 0.34 })
        res.mesh.position.set(0, 0.64, 0)
        g.add(barA, barB, res.mesh)
        return { barA, barB, res }
      },
      update(st, phaseIdx, p, t, rig) {
        const snip = Math.abs(Math.sin(t * 5)) * 0.28
        if (rig.loaded && rig.armL && rig.armR) {
          rig.armL.rotation.z = -snip
          rig.armR.rotation.z = snip
        }
        const cut = phaseIdx === 0 ? smoothstep(p) : 1
        st.barA.scale.x = 1 - cut * 0.55
        st.barB.scale.x = 1 - cut * 0.45
        st.res.mesh.scale.setScalar(phaseIdx === 1 ? 1.14 : 0.7)
        st.res.setHighlight(phaseIdx === 1)
      },
    },

    // 12. print_hex: pincel pinta "ff" desde 255 en base 16
    print_hex: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.96, 0.42)
        root.add(g)
        const dec = makeTile('255', { bg: '#1e293b', border: '#94a3b8', size: 0.28 })
        dec.mesh.position.set(-0.36, 0.28, 0)
        const hex = makeTile('0xff', { bg: '#0e7490', border: '#22d3ee', size: 0.36 })
        hex.mesh.position.set(0.32, 0.28, 0.05)
        g.add(dec.mesh, hex.mesh)
        return { dec, hex }
      },
      update(st, phaseIdx, p, t, rig) {
        if (rig.loaded && rig.armR) {
          rig.armR.rotation.z = Math.sin(t * 4.2) * 0.28
          rig.armR.position.x = 0.36 + Math.sin(t * 3.1) * 0.08
        }
        st.dec.setHighlight(phaseIdx === 0)
        st.hex.setHighlight(phaseIdx === 1)
        st.hex.mesh.scale.setScalar(phaseIdx === 1 ? 1.15 : 0.72)
      },
    },

    // 13. ft_atoi_base: páginas aletean convirtiendo "2a" (base 16) → 42
    ft_atoi_base: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.78, 0.44)
        root.add(g)
        const tIn = makeTile('2a₁₆', { bg: '#312e81', border: '#818cf8', size: 0.3 })
        tIn.mesh.position.set(-0.38, 0.16, 0)
        const tOut = makeTile('= 42', { bg: '#064e3b', border: '#fbbf24', size: 0.34 })
        tOut.mesh.position.set(0.38, 0.16, 0)
        g.add(tIn.mesh, tOut.mesh)
        return { tIn, tOut }
      },
      update(st, phaseIdx, p, t, rig) {
        idleBob(rig, t, 0.025, 2.5)
        if (rig.loaded && rig.armL && rig.armR) {
          const flap = Math.sin(t * 4.5) * 0.18
          rig.armL.rotation.z = flap
          rig.armR.rotation.z = -flap
        }
        st.tIn.setHighlight(phaseIdx === 0)
        st.tOut.setHighlight(phaseIdx === 1)
        st.tOut.mesh.scale.setScalar(phaseIdx === 1 ? 1.15 : 0.78)
      },
    },

    // 14. str_capitalizer: corona el inicio de cada palabra ("Hola Mundo")
    str_capitalizer: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.88, 0.48)
        root.add(g)
        const letters = ['H', 'o', 'l', 'a', 'M', 'u']
        const tiles = letters.map((ch, i) => {
          const isCap = i === 0 || i === 4
          const tile = makeTile(ch, {
            bg: isCap ? '#78350f' : '#1e293b',
            border: isCap ? '#fbbf24' : '#64748b',
            size: 0.24,
          })
          tile.mesh.position.set((i - 2.5) * 0.26 + (i >= 4 ? 0.12 : 0), 0.12, 0)
          g.add(tile.mesh)
          return { tile, isCap }
        })
        return { tiles }
      },
      update(st, phaseIdx, p, t, rig) {
        idleBob(rig, t, 0.025, 2.4)
        if (rig.loaded && rig.head) rig.head.rotation.y = Math.sin(t * 2) * 0.25
        if (rig.loaded && rig.armR) rig.armR.rotation.z = Math.sin(t * 4) * 0.24
        const lift = phaseIdx === 1 ? smoothstep(p) : 0
        st.tiles.forEach((item) => {
          item.tile.mesh.position.y = 0.12 + (item.isCap ? lift * 0.22 : 0)
          item.tile.setHighlight(item.isCap && phaseIdx === 1)
        })
      },
    },

    // 15. rstr_capitalizer: corona la última letra de cada palabra ("holA mundO")
    rstr_capitalizer: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.88, 0.48)
        root.add(g)
        const letters = ['h', 'o', 'l', 'A', 'g', 'O']
        const tiles = letters.map((ch, i) => {
          const isCap = i === 3 || i === 5
          const tile = makeTile(ch, {
            bg: isCap ? '#4c1d95' : '#1e293b',
            border: isCap ? '#22d3ee' : '#64748b',
            size: 0.24,
          })
          tile.mesh.position.set((i - 2.5) * 0.26 + (i >= 4 ? 0.12 : 0), 0.12, 0)
          g.add(tile.mesh)
          return { tile, isCap }
        })
        return { tiles }
      },
      update(st, phaseIdx, p, t, rig) {
        idleBob(rig, t, 0.025, 2.4)
        if (rig.loaded && rig.head) rig.head.rotation.y = -Math.sin(t * 2) * 0.25
        if (rig.loaded && rig.armR) rig.armR.rotation.z = Math.sin(t * 4) * 0.24
        const lift = phaseIdx === 1 ? smoothstep(p) : 0
        st.tiles.forEach((item) => {
          item.tile.mesh.position.y = 0.12 + (item.isCap ? lift * 0.22 : 0)
          item.tile.setHighlight(item.isCap && phaseIdx === 1)
        })
      },
    },
  }
}
