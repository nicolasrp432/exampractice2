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
   garajeScenes.js · 10 estaciones y animaciones PBR del Garaje
   (Nivel 4 · Exam Rank 02) dentro de `garaje_mundo.glb`.
   ──────────────────────────────────────────────────────────────────────────── */

const smoothstep = (x) => _smoothstep(0, 1, x)

export const GARAJE_WORLD_MODEL_URL = '/models/garaje/garaje_mundo.glb'

export const GARAJE_OVERVIEW_CAM = {
  tx: 0.0,
  ty: 1.3,
  tz: -0.2,
  dist: 14.5,
  yaw: 0.2,
  pitch: 0.52,
}

export const GARAJE_STATIONS = [
  {
    id: 'ft_itoa',
    order: 1,
    locus: 'Caja Fuerte',
    character: 'La Caja Fuerte',
    accent: '#2563eb',
    modelUrl: '/models/garaje/ft_itoa.glb',
    anchor: [-5.15, 0.55, -3.35],
    rotY: 0.58,
    scale: 0.72,
    markerY: 1.48,
    hitBox: { w: 1.8, h: 1.7, d: 1.8, y: 0.78 },
    cam: { tx: -4.95, ty: 1.25, tz: -3.2, dist: 3.1, yaw: 0.55, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'long n & len',
        code: 'long n = nbr; // evita overflow en INT_MIN',
        caption: 'Convierte a long, cuenta los dígitos (+1 si es negativo) y reserva malloc(len + 1).',
        duration: 2.5,
        vars: [{ k: 'nbr', v: '-42' }, { k: 'len', v: '3 (+\\0)', accent: true }],
      },
      {
        id: 1,
        label: 'Rellena atrás→delante',
        code: "res[--len] = (n % 10) + '0'; n /= 10;",
        caption: 'Gira el dial y escribe la combinación desde el final hacia el inicio: \'2\', \'4\', \'-\'.',
        duration: 2.8,
        vars: [{ k: 'return', v: '"-42\\0"', accent: true }],
      },
    ],
  },
  {
    id: 'fprime',
    order: 2,
    locus: 'Engranes Primos',
    character: 'Destornillador Primo',
    accent: '#f59e0b',
    modelUrl: '/models/garaje/fprime.glb',
    anchor: [-2.45, 0.88, -3.95],
    rotY: 0.12,
    scale: 0.62,
    markerY: 1.42,
    hitBox: { w: 1.7, h: 1.6, d: 1.5, y: 0.72 },
    cam: { tx: -2.45, ty: 1.52, tz: -3.75, dist: 3.0, yaw: 0.12, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Divide por i=2,3…',
        code: 'if (n % i == 0) { printf("%d", i); n /= i; i = 1; }',
        caption: 'Prueba divisores desde i=2: divide 42/2=21, reinicia, divide 21/3=7 y queda 7.',
        duration: 2.7,
        vars: [{ k: 'n', v: '42 → 21 → 7' }, { k: 'i', v: '2, 3, 7', accent: true }],
      },
      {
        id: 1,
        label: 'Encadena "*"',
        code: 'if (n > 1) printf("*"); // "2*3*7"',
        caption: 'Une cada factor primo con \'*\' (caso especial n == 1 imprime "1").',
        duration: 2.5,
        vars: [{ k: 'stdout', v: '"2*3*7"', accent: true }],
      },
    ],
  },
  {
    id: 'ft_split',
    order: 3,
    locus: 'Sierra Circular',
    character: 'La Sierra Circular',
    accent: '#ef4444',
    modelUrl: '/models/garaje/ft_split.glb',
    anchor: [-5.2, 0.84, -0.35],
    rotY: Math.PI / 2,
    scale: 0.68,
    markerY: 1.32,
    hitBox: { w: 1.7, h: 1.5, d: 2.0, y: 0.65 },
    cam: { tx: -4.85, ty: 1.42, tz: -0.35, dist: 3.1, yaw: 1.52, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Cuenta & malloc**',
        code: 'out = malloc(sizeof(char *) * (words + 1));',
        caption: 'Cuenta las palabras saltando espacios/tabs/\\n y reserva el array char** con NULL final.',
        duration: 2.4,
        vars: [{ k: 'in', v: '"a  42  hi"' }, { k: 'words', v: '3', accent: true }],
      },
      {
        id: 1,
        label: 'Corta copias + NULL',
        code: 'out[w] = copy_word(s, len); out[words] = NULL;',
        caption: 'La sierra corta un bloque independiente para cada palabra y cierra el array con NULL.',
        duration: 2.8,
        vars: [{ k: 'out', v: '["a","42","hi",NULL]', accent: true }],
      },
    ],
  },
  {
    id: 'sort_list',
    order: 4,
    locus: 'Banco · Nivel',
    character: 'Nivel de Burbuja',
    accent: '#22c55e',
    modelUrl: '/models/garaje/sort_list.glb',
    anchor: [0.45, 0.88, -3.95],
    rotY: 0.0,
    scale: 0.64,
    markerY: 1.28,
    hitBox: { w: 2.0, h: 1.4, d: 1.5, y: 0.58 },
    cam: { tx: 0.45, ty: 1.46, tz: -3.75, dist: 3.0, yaw: 0.0, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'cmp(a, b) == 0',
        code: 'if ((*cmp)(cur->data, cur->next->data) == 0)',
        caption: 'El Nivel se inclina al detectar dos nodos desordenados (9 antes que 2).',
        duration: 2.5,
        vars: [{ k: 'par', v: '9 > 2', accent: true }, { k: 'cmp', v: '0 (desorden)' }],
      },
      {
        id: 1,
        label: 'Swap & reinicia',
        code: 'swap(&cur->data, &next->data); cur = head;',
        caption: 'Intercambia los valores data y vuelve a la cabeza hasta que todo quede nivelado.',
        duration: 2.7,
        vars: [{ k: 'lista', v: '2 → 5 → 9', accent: true }],
      },
    ],
  },
  {
    id: 'rev_wstr',
    order: 5,
    locus: 'Megáfono',
    character: 'El Megáfono',
    accent: '#f97316',
    modelUrl: '/models/garaje/rev_wstr.glb',
    anchor: [-5.15, 0.72, 2.45],
    rotY: Math.PI / 2 - 0.24,
    scale: 0.68,
    markerY: 1.38,
    hitBox: { w: 1.7, h: 1.5, d: 1.7, y: 0.68 },
    cam: { tx: -4.85, ty: 1.35, tz: 2.4, dist: 3.1, yaw: 1.35, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Lee desde atrás',
        code: 'while (i >= 0) // delimita [start..end]',
        caption: 'Avanza al final de "You hate people" y delimita cada palabra de derecha a izquierda.',
        duration: 2.5,
        vars: [{ k: 'in', v: '"You hate people"' }],
      },
      {
        id: 1,
        label: 'Proyecta invertido',
        code: 'write(1, &s[start], end - start); // + espacio',
        caption: 'El Megáfono proyecta "people hate You" separando con espacio solo si quedan más palabras.',
        duration: 2.7,
        vars: [{ k: 'stdout', v: '"people hate You"', accent: true }],
      },
    ],
  },
  {
    id: 'rostring',
    order: 6,
    locus: 'Cinta Transportadora',
    character: 'Grúa de la Cinta',
    accent: '#06b6d4',
    modelUrl: '/models/garaje/rostring.glb',
    anchor: [-1.45, 0.78, 1.35],
    rotY: 0.14,
    scale: 0.64,
    markerY: 1.38,
    hitBox: { w: 2.4, h: 1.5, d: 1.5, y: 0.65 },
    cam: { tx: -1.4, ty: 1.38, tz: 1.35, dist: 3.15, yaw: 0.16, pitch: 0.28 },
    phases: [
      {
        id: 0,
        label: 'Aparta 1ª palabra',
        code: 'first_start = i; while (!sp) i++; first_end = i;',
        caption: 'La Grúa guarda los índices de la primera palabra ("abc") y la levanta en el aire.',
        duration: 2.5,
        vars: [{ k: 'primera', v: '"abc"', accent: true }, { k: 'resto', v: '"123 42"' }],
      },
      {
        id: 1,
        label: 'Pega al final',
        code: '// imprime resto + " " + primera → "123 42 abc"',
        caption: 'Saca las demás palabras separadas por 1 espacio y suelta la primera al final.',
        duration: 2.8,
        vars: [{ k: 'stdout', v: '"123 42 abc"', accent: true }],
      },
    ],
  },
  {
    id: 'sort_int_tab',
    order: 7,
    locus: 'Mesa del Mecánico',
    character: 'El Mecánico',
    accent: '#3b82f6',
    modelUrl: '/models/garaje/sort_int_tab.glb',
    anchor: [1.95, 0.84, 1.35],
    rotY: -0.22,
    scale: 0.62,
    markerY: 1.45,
    hitBox: { w: 2.2, h: 1.6, d: 1.5, y: 0.72 },
    cam: { tx: 1.88, ty: 1.48, tz: 1.35, dist: 3.15, yaw: -0.22, pitch: 0.26 },
    phases: [
      {
        id: 0,
        label: 'Compara i y i+1',
        code: 'if (tab[i] > tab[i + 1]) // 7 > 2!',
        caption: 'El Mecánico compara elementos adyacentes con su llave inglesa.',
        duration: 2.4,
        vars: [{ k: 'tab', v: '[7, 2, 5, 1]' }, { k: 'swap', v: '7 ↔ 2', accent: true }],
      },
      {
        id: 1,
        label: 'Swap & i = 0',
        code: 'swap(&tab[i], &tab[i+1]); i = 0; // reinicia!',
        caption: 'Tras cada intercambio reinicia desde i = 0 hasta dejar el array en orden ascendente.',
        duration: 2.7,
        vars: [{ k: 'ordenado', v: '[1, 2, 5, 7]', accent: true }],
      },
    ],
  },
  {
    id: 'ft_list_foreach',
    order: 8,
    locus: 'Carril de Nodos',
    character: 'Director del Carril',
    accent: '#10b981',
    modelUrl: '/models/garaje/ft_list_foreach.glb',
    anchor: [3.65, 0.76, -3.85],
    rotY: -0.15,
    scale: 0.64,
    markerY: 1.42,
    hitBox: { w: 2.6, h: 1.6, d: 1.5, y: 0.72 },
    cam: { tx: 3.55, ty: 1.44, tz: -3.65, dist: 3.15, yaw: -0.14, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'Aplica (*f)(data)',
        code: 'while (lst) { (*f)(lst->data); lst = lst->next; }',
        caption: 'El Director toca cada vagón del carril con su batuta ejecutando el callback (*f).',
        duration: 2.7,
        vars: [{ k: 'estación', v: 'n1 → n2 → n3', accent: true }],
      },
      {
        id: 1,
        label: 'Llega a NULL',
        code: '// lst == NULL → todos transformados',
        caption: 'Avanza puntero a puntero hasta que lst es NULL, sin perder la estructura.',
        duration: 2.3,
        vars: [{ k: 'lst', v: 'NULL' }, { k: 'aplicado', v: '100%', accent: true }],
      },
    ],
  },
  {
    id: 'ft_list_remove_if',
    order: 9,
    locus: 'Cubo Eliminador',
    character: 'Cubo Eliminador',
    accent: '#ec4899',
    modelUrl: '/models/garaje/ft_list_remove_if.glb',
    anchor: [5.15, 0.72, -1.25],
    rotY: -Math.PI / 2,
    scale: 0.66,
    markerY: 1.42,
    hitBox: { w: 1.6, h: 1.6, d: 1.9, y: 0.72 },
    cam: { tx: 4.82, ty: 1.38, tz: -1.25, dist: 3.1, yaw: -1.52, pitch: 0.22 },
    phases: [
      {
        id: 0,
        label: 'cmp(data, ref)==0',
        code: 'if (cmp(cur->data, data_ref) == 0) // ¡coincide!',
        caption: 'La garra detecta el nodo objetivo usando la función comparadora cmp.',
        duration: 2.5,
        vars: [{ k: 'ref', v: '"X"' }, { k: 'nodo', v: '"X" (eliminar)', accent: true }],
      },
      {
        id: 1,
        label: 'Puente + free()',
        code: '*begin = cur->next; free(cur); // sin fugas',
        caption: 'Tiende el puente al siguiente nodo ANTES de liberar con free(cur) (incluyendo cabeza).',
        duration: 2.7,
        vars: [{ k: 'lista', v: 'A → C (sin X)', accent: true }],
      },
    ],
  },
  {
    id: 'flood_fill',
    order: 10,
    locus: 'Pizarra de Zonas',
    character: 'La Pintora',
    accent: '#06b6d4',
    modelUrl: '/models/garaje/flood_fill.glb',
    anchor: [5.38, 0.0, 1.95],
    rotY: -Math.PI / 2,
    scale: 0.72,
    markerY: 1.85,
    hitBox: { w: 1.9, h: 2.1, d: 2.2, y: 1.0 },
    cam: { tx: 4.95, ty: 1.25, tz: 1.95, dist: 3.35, yaw: -1.52, pitch: 0.18 },
    phases: [
      {
        id: 0,
        label: 'Valida límites',
        code: "if (x<0||y<0||x>=w||y>=h||tab[y][x]!=target) return;",
        caption: 'Comprueba bordes y que la casilla tenga el color objetivo antes de pintar \'F\'.',
        duration: 2.4,
        vars: [{ k: 'target', v: "'0'" }, { k: 'fill', v: "'F'", accent: true }],
      },
      {
        id: 1,
        label: 'Ola 4 direcciones',
        code: 'fill(x+1,y); fill(x-1,y); fill(x,y+1); fill(x,y-1);',
        caption: 'El rodillo cian propaga la ola recursiva arriba, abajo, izquierda y derecha.',
        duration: 2.8,
        vars: [{ k: 'pintadas', v: 'zona entera → F', accent: true }],
      },
    ],
  },
]

export const GARAJE_STATION_BY_ID = Object.fromEntries(GARAJE_STATIONS.map((s) => [s.id, s]))

export function createGarajeAnimators() {
  return {
    // 1. ft_itoa: caja fuerte rebota, gira el dial a toda velocidad y clava "-42\0" de atrás hacia delante
    ft_itoa: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 1.08, 0.4)
        root.add(g)
        const chars = ['-', '4', '2', '\\0']
        const tiles = chars.map((ch, i) => {
          const tile = makeTile(ch, {
            bg: i === 3 ? '#334155' : '#1e3a8a',
            border: i === 3 ? '#94a3b8' : '#60a5fa',
            size: 0.27,
          })
          tile.mesh.position.set((i - 1.5) * 0.31, 0.14, 0)
          g.add(tile.mesh)
          return tile
        })
        const cursor = new THREE.Mesh(
          new THREE.ConeGeometry(0.08, 0.16, 4),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.4 })
        )
        cursor.rotation.x = Math.PI
        cursor.position.set(0.46, 0.44, 0)
        g.add(cursor)
        const sparks = createSparkBurst(g, 0x60a5fa, 8)
        const badge = createActionBadge('long n = -42', { bg: '#172554', border: '#60a5fa', width: 0.94, height: 0.26 })
        badge.mesh.position.set(0, 0.72, 0)
        g.add(badge.mesh)
        return { tiles, cursor, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: phaseIdx === 1 ? 7.2 : 3.6, squash: 0.08, tilt: 0.06 })
        if (rig.loaded && rig.head) {
          rig.head.rotation.z = (rig.rest.headRot?.z ?? 0) + t * (phaseIdx === 1 ? 6.5 : 1.6)
        }
        const fillFromRight = phaseIdx === 1 ? Math.min(3, Math.floor(p * 4)) : -1
        const curIdx = phaseIdx === 1 ? 3 - fillFromRight : 3 - (Math.floor(t * 2) % 4)
        st.cursor.position.x = (curIdx - 1.5) * 0.31
        st.cursor.position.y = 0.44 + Math.abs(Math.sin(t * 7)) * 0.12
        st.cursor.rotation.y = t * 4
        st.tiles.forEach((tile, i) => {
          const filled = phaseIdx === 1 && 3 - i <= fillFromRight
          const active = i === curIdx
          tile.setHighlight(filled || active)
          const pop = active ? 0.14 + Math.abs(Math.sin(t * 9)) * 0.12 : filled ? 0.06 : 0
          tile.mesh.position.y = 0.14 + pop
          tile.mesh.rotation.y = active ? Math.sin(t * 8) * 0.35 : 0
          tile.mesh.scale.setScalar(filled ? 1.15 : active ? 1.05 : 0.8)
        })
        st.sparks.update(t, { cx: st.cursor.position.x, cy: 0.24, cz: 0.08, radius: 0.34, active: phaseIdx === 1 ? 1.1 : 0.45 })
        st.badge.setText(phaseIdx === 0 ? 'malloc(len+1)' : '← --len : "-42"')
        st.badge.mesh.position.y = 0.72 + Math.sin(t * 4) * 0.04
      },
    },

    // 2. fprime: taladro primo vibra a lo loco, dispara chispas y escupe 2 * 3 * 7
    fprime: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 1.24, 0.38)
        root.add(g)
        const items = ['2', '*', '3', '*', '7']
        const tiles = items.map((ch, i) => {
          const isOp = ch === '*'
          const tile = makeTile(ch, {
            bg: isOp ? '#78350f' : '#9a3412',
            border: isOp ? '#fbbf24' : '#fb923c',
            size: isOp ? 0.22 : 0.29,
          })
          tile.mesh.position.set((i - 2) * 0.28, 0.14, 0)
          g.add(tile.mesh)
          return tile
        })
        const sparks = createSparkBurst(g, 0xfbbf24, 10)
        const rings = createShockRing(g, 0xf59e0b, 2)
        const badge = createActionBadge('42 / 2 / 3 / 7', { bg: '#451a03', border: '#fbbf24', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 0.64, 0)
        g.add(badge.mesh)
        return { tiles, sparks, rings, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.06, speed: 9.5, squash: 0.09, tilt: 0.07 })
        if (rig.loaded && rig.head) rig.head.rotation.y = t * 8.5
        if (rig.loaded && rig.armR) rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) - t * 5.0
        const show = phaseIdx === 1 ? 5 : Math.min(5, Math.floor(p * 5) + 1)
        st.tiles.forEach((tile, i) => {
          const vis = i < show
          const jump = vis ? Math.abs(Math.sin(t * 6.5 - i * 0.7)) * 0.14 : -0.1
          tile.mesh.position.y = 0.14 + jump
          tile.mesh.rotation.z = vis ? Math.sin(t * 5 + i) * 0.16 : 0
          tile.mesh.scale.setScalar(vis ? 1.12 : 0.3)
          tile.setHighlight(vis)
        })
        st.sparks.update(t, { cx: 0, cy: 0.06, cz: 0.05, radius: 0.56, spreadY: 0.52, active: 1.15, speed: 4.5 })
        st.rings.update(t, { cx: 0, cy: 0.16, cz: -0.05, active: phaseIdx === 1 ? 0.95 : 0.5, maxScale: 1.8, speed: 1.5 })
        st.badge.setText(phaseIdx === 0 ? '42 % i == 0 ⚡' : '2 * 3 * 7 ✓')
        st.badge.mesh.position.y = 0.64 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 3. ft_split: sierra circular ruge con chispas y parte la cadena en ["a","42","hi",NULL]
    ft_split: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.98, 0.44)
        root.add(g)
        const words = ['"a"', '"42"', '"hi"', 'NULL']
        const tiles = words.map((w, i) => {
          const isNull = i === 3
          const tile = makeTile(w, {
            bg: isNull ? '#334155' : '#991b1b',
            border: isNull ? '#94a3b8' : '#fb7185',
            size: 0.3,
          })
          g.add(tile.mesh)
          return tile
        })
        const cutBeam = new THREE.Mesh(
          new THREE.PlaneGeometry(0.05, 0.75),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
        )
        cutBeam.position.set(0, 0.16, 0.06)
        g.add(cutBeam)
        const sparks = createSparkBurst(g, 0xfb7185, 10)
        const badge = createActionBadge('¡CORTA char**!', { bg: '#450a0a', border: '#f87171', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 0.66, 0)
        g.add(badge.mesh)
        return { tiles, cutBeam, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 11.0, squash: 0.085, tilt: 0.05 })
        if (rig.loaded && rig.head) rig.head.rotation.z = -t * 14.0
        const split = phaseIdx === 1 ? smoothstep(p) : 0.18 + Math.abs(Math.sin(t * 4)) * 0.14
        st.cutBeam.position.x = Math.sin(t * 7.5) * 0.42
        st.cutBeam.material.opacity = phaseIdx === 1 ? 0.9 : 0.45 + 0.35 * Math.sin(t * 12)
        st.tiles.forEach((tile, i) => {
          const spread = (i - 1.5) * (0.28 + split * 0.2)
          const bounce = Math.abs(Math.sin(t * 5.2 + i * 1.1)) * (phaseIdx === 1 ? 0.14 : 0.05)
          tile.mesh.position.set(spread, 0.16 + bounce, 0)
          tile.mesh.rotation.z = (i - 1.5) * split * 0.2 + Math.sin(t * 6 + i) * 0.12
          tile.setHighlight(phaseIdx === 1 || Math.abs(spread - st.cutBeam.position.x) < 0.22)
        })
        st.sparks.update(t, { cx: st.cutBeam.position.x, cy: 0.12, cz: 0.08, radius: 0.48, spreadY: 0.55, active: 1.15, speed: 5.2 })
        st.badge.setText(phaseIdx === 0 ? '3 palabras + NULL' : '¡CHOP! char** ✂️')
        st.badge.mesh.position.y = 0.66 + Math.sin(t * 5) * 0.04
      },
    },

    // 4. sort_list: nivel de burbuja se tambalea loco hasta que 9 salta sobre 2 y 5 → [2,5,9]
    sort_list: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.92, 0.4)
        root.add(g)
        const n9 = makeTile('9', { bg: '#7f1d1d', border: '#f87171', size: 0.3 })
        const n2 = makeTile('2', { bg: '#064e3b', border: '#4ade80', size: 0.3 })
        const n5 = makeTile('5', { bg: '#1e3a8a', border: '#60a5fa', size: 0.3 })
        g.add(n9.mesh, n2.mesh, n5.mesh)
        const rings = createShockRing(g, 0x4ade80, 2)
        const sparks = createSparkBurst(g, 0x4ade80, 8)
        const badge = createActionBadge('9 > 2 ¡DESNIVEL!', { bg: '#052e16', border: '#4ade80', width: 0.98, height: 0.26 })
        badge.mesh.position.set(0, 0.68, 0)
        g.add(badge.mesh)
        return { n9, n2, n5, rings, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        const s = phaseIdx === 1 ? smoothstep(p) : 0
        const wobble = (1 - s) * 0.32 * Math.sin(t * 6.5)
        applyComicBob(rig, t, { amp: 0.05, speed: 4.5, squash: 0.07, tilt: 0.08 * (1 - s) + 0.02 })
        if (rig.loaded && rig.head) rig.head.rotation.z = wobble
        if (rig.loaded && rig.body && rig.rest.bodyRot) {
          rig.body.rotation.z = rig.rest.bodyRot.z + wobble * 0.75
        }
        const idleJitter = phaseIdx === 0 ? Math.abs(Math.sin(t * 7)) * 0.09 : 0
        st.n9.mesh.position.set(-0.46 + s * 0.92, 0.14 + Math.sin(s * Math.PI) * 0.42 + idleJitter, Math.sin(s * Math.PI) * 0.16)
        st.n9.mesh.rotation.z = s * Math.PI * 2
        st.n2.mesh.position.set(0.0 - s * 0.46, 0.14 - Math.sin(s * Math.PI) * 0.14 + Math.sin(t * 4) * 0.03, 0)
        st.n5.mesh.position.set(0.46 - s * 0.46, 0.14 + Math.cos(t * 4) * 0.03, 0)
        st.n2.setHighlight(phaseIdx === 1)
        st.n5.setHighlight(phaseIdx === 1)
        st.n9.setHighlight(phaseIdx === 0)
        st.rings.update(t, { cx: 0, cy: 0.14, cz: -0.05, active: phaseIdx === 1 ? 1.0 : 0.35, maxScale: 2.0 })
        st.sparks.update(t, { cx: st.n9.mesh.position.x, cy: st.n9.mesh.position.y, cz: 0.08, radius: 0.34, active: phaseIdx === 1 ? 1.1 : 0.5 })
        st.badge.setText(phaseIdx === 0 ? '9 > 2 ¡SWAP!' : '2 → 5 → 9 ✓')
        st.badge.mesh.position.y = 0.68 + Math.sin(t * 4) * 0.04
      },
    },

    // 5. rev_wstr: megáfono retumba con ondas sonoras naranjas y dispara palabras al revés
    rev_wstr: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.88, 0.65)
        root.add(g)
        const words = ['people', 'hate', 'You']
        const tiles = words.map((w, i) => {
          const tile = makeTile(w, { bg: '#7c2d12', border: '#fb923c', size: 0.34 })
          tile.mesh.position.set((i - 1) * 0.46, 0.24, 0)
          g.add(tile.mesh)
          return tile
        })
        const rings = createShockRing(g, 0xf97316, 3)
        const sparks = createSparkBurst(g, 0xfb923c, 8)
        const badge = createActionBadge('← GRITA AL REVÉS!', { bg: '#431407', border: '#fb923c', width: 1.05, height: 0.26 })
        badge.mesh.position.set(0, 0.72, 0)
        g.add(badge.mesh)
        return { tiles, rings, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        const blasting = phaseIdx === 1
        applyComicBob(rig, t, {
          amp: blasting ? 0.08 : 0.05,
          speed: blasting ? 9.5 : 4.2,
          squash: blasting ? 0.14 : 0.07,
          tilt: 0.08,
        })
        if (rig.loaded && rig.head) {
          const pulse = 1 + Math.sin(t * (blasting ? 14 : 5)) * (blasting ? 0.14 : 0.06)
          rig.head.scale.setScalar(pulse)
        }
        st.tiles.forEach((tile, i) => {
          const active = blasting ? p * 3 >= i : Math.floor(t * 2) % 3 === 2 - i
          const launch = blasting && p * 3 >= i ? Math.min(1, p * 3 - i) : 0
          tile.mesh.position.set(
            (i - 1) * 0.46,
            0.24 + Math.sin(t * 5.2 + i * 1.3) * 0.08 + launch * 0.12,
            launch * 0.24
          )
          tile.mesh.rotation.y = Math.sin(t * 4 + i) * 0.22
          tile.mesh.scale.setScalar(active ? 1.18 + Math.sin(t * 10) * 0.06 : 0.82)
          tile.setHighlight(active)
        })
        st.rings.update(t, { cx: 0, cy: 0.2, cz: -0.18, active: blasting ? 1.2 : 0.65, maxScale: 2.3, speed: blasting ? 1.7 : 0.9, axisZ: 0.55 })
        st.sparks.update(t, { cx: 0, cy: 0.24, cz: 0.15, radius: 0.55, active: blasting ? 1.1 : 0.5 })
        st.badge.setText(blasting ? '"people hate You"' : '← escanea i--')
        st.badge.mesh.position.y = 0.72 + Math.sin(t * 5) * 0.04
      },
    },

    // 6. rostring: grúa engancha "abc" con imán cian, la iza por los aires y la suelta al final
    rostring: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.32, 0.58)
        root.add(g)
        const w1 = makeTile('abc', { bg: '#0e7490', border: '#22d3ee', size: 0.31 })
        const w2 = makeTile('123', { bg: '#1e293b', border: '#94a3b8', size: 0.29 })
        const w3 = makeTile('42', { bg: '#1e293b', border: '#94a3b8', size: 0.29 })
        const cable = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.018, 0.55, 8),
          new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.5 })
        )
        const hook = new THREE.Mesh(
          new THREE.TorusGeometry(0.07, 0.02, 8, 16, Math.PI * 1.4),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.8, metalness: 0.7 })
        )
        g.add(w1.mesh, w2.mesh, w3.mesh, cable, hook)
        const sparks = createSparkBurst(g, 0x22d3ee, 8)
        const badge = createActionBadge('1ª PALABRA → FIN', { bg: '#083344', border: '#22d3ee', width: 1.0, height: 0.26 })
        badge.mesh.position.set(0, 0.98, 0)
        g.add(badge.mesh)
        return { w1, w2, w3, cable, hook, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.045, speed: 4.0, squash: 0.06, tilt: 0.04 })
        const liftPhase = phaseIdx === 0 ? smoothstep(p) : 1
        const swing = phaseIdx === 1 ? smoothstep(p) : 0
        if (rig.loaded && rig.armR) {
          rig.armR.rotation.y = (rig.rest.armRRot?.y ?? 0) - 0.65 + swing * 1.35 + Math.sin(t * 3) * 0.08
        }
        const x1 = -0.48 + swing * 0.96
        const y1 =
          phaseIdx === 0
            ? 0.16 + liftPhase * 0.44 + Math.sin(t * 7) * 0.03
            : 0.6 - Math.pow(swing * 2 - 1, 2) * 0.42 + (1 - swing) * 0.16
        st.w1.mesh.position.set(x1, y1, Math.sin(swing * Math.PI) * 0.18)
        st.w1.mesh.rotation.z = Math.sin(t * 6) * (phaseIdx === 0 ? 0.18 : 0.28 * Math.sin(swing * Math.PI))
        st.w2.mesh.position.set(0.0 - swing * 0.48, 0.16 + Math.abs(Math.sin(t * 4)) * 0.03, 0)
        st.w3.mesh.position.set(0.48 - swing * 0.48, 0.16 + Math.abs(Math.sin(t * 4 + 1)) * 0.03, 0)
        st.hook.position.set(x1, y1 + 0.2, st.w1.mesh.position.z)
        st.cable.position.set(x1, y1 + 0.48, st.w1.mesh.position.z)
        st.w1.setHighlight(true)
        st.w2.setHighlight(phaseIdx === 1)
        st.w3.setHighlight(phaseIdx === 1)
        st.sparks.update(t, { cx: x1, cy: y1 + 0.16, cz: 0.1, radius: 0.34, active: 0.95 })
        st.badge.setText(phaseIdx === 0 ? '¡IZA "abc"! 🏗️' : '"123 42 abc" ✓')
        st.badge.mesh.position.y = 0.98 + Math.sin(t * 4) * 0.04
      },
    },

    // 7. sort_int_tab: mecánico golpea con llave inglesa haciendo saltar las barras en arcos a [1,2,5,7]
    sort_int_tab: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.06, 0.68)
        root.add(g)
        const heights = [0.76, 0.32, 0.56, 0.18]
        const labels = ['7', '2', '5', '1']
        const bars = heights.map((h, i) => {
          const mat = new THREE.MeshStandardMaterial({
            color: 0x3b82f6,
            emissive: 0x1d4ed8,
            emissiveIntensity: 0.28,
            roughness: 0.24,
          })
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.23, h, 0.21), mat)
          mesh.position.set((i - 1.5) * 0.33, h / 2, 0)
          const tag = makeTile(labels[i], { bg: '#1e3a8a', border: '#60a5fa', size: 0.24 })
          tag.mesh.position.set((i - 1.5) * 0.33, h + 0.18, 0)
          g.add(mesh, tag.mesh)
          return { mesh, mat, tag, h }
        })
        const sparks = createSparkBurst(g, 0x38bdf8, 8)
        const badge = createActionBadge('7 > 2 SWAP!', { bg: '#172554', border: '#60a5fa', width: 0.96, height: 0.26 })
        badge.mesh.position.set(0, 1.18, 0)
        g.add(badge.mesh)
        return { bars, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.06, speed: 5.8, squash: 0.085, tilt: 0.07 })
        if (rig.loaded && rig.armR) rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + Math.sin(t * 8.5) * 0.48
        const s = phaseIdx === 1 ? smoothstep(p) : 0
        const targets = [3, 1, 2, 0]
        st.bars.forEach((b, i) => {
          const x0 = (i - 1.5) * 0.33
          const x1 = (targets[i] - 1.5) * 0.33
          const x = x0 + (x1 - x0) * s
          const arc = Math.sin(s * Math.PI) * (i === 0 ? 0.32 : i === 3 ? 0.24 : 0.1)
          const wobble = phaseIdx === 0 && (i === 0 || i === 1) ? Math.abs(Math.sin(t * 8 + i)) * 0.1 : 0
          b.mesh.position.set(x, b.h / 2 + arc + wobble, Math.sin(s * Math.PI) * (i === 0 ? 0.14 : -0.1))
          b.tag.mesh.position.set(x, b.h + 0.18 + arc + wobble, b.mesh.position.z)
          b.mat.color.setHex(phaseIdx === 1 ? 0x10b981 : 0x3b82f6)
          b.mat.emissive.setHex(phaseIdx === 1 ? 0x059669 : 0x1d4ed8)
          b.mat.emissiveIntensity = phaseIdx === 1 ? 0.65 : 0.28
          b.tag.setHighlight(phaseIdx === 1 || (phaseIdx === 0 && (i === 0 || i === 1)))
        })
        st.sparks.update(t, { cx: 0, cy: 0.55, cz: 0.12, radius: 0.52, active: 0.95 })
        st.badge.setText(phaseIdx === 0 ? 'tab[i]>tab[i+1]' : '[1, 2, 5, 7] ✓')
        st.badge.mesh.position.y = 1.18 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 8. ft_list_foreach: director lanza rayos esmeralda de su batuta encendiendo f(n1) → f(n2) → f(n3)
    ft_list_foreach: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.24, 0.66)
        root.add(g)
        const nodes = ['f(n1)', 'f(n2)', 'f(n3)'].map((lbl, i) => {
          const tile = makeTile(lbl, { bg: '#064e3b', border: '#34d399', size: 0.32 })
          tile.mesh.position.set((i - 1) * 0.48, 0.18, 0)
          g.add(tile.mesh)
          return tile
        })
        const zap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.055, 0.65, 8),
          new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85 })
        )
        zap.position.set(0, 0.54, 0)
        g.add(zap)
        const rings = createShockRing(g, 0x10b981, 2)
        const sparks = createSparkBurst(g, 0x34d399, 8)
        const badge = createActionBadge('(*f)(lst->data) ⚡', { bg: '#022c22', border: '#34d399', width: 1.05, height: 0.26 })
        badge.mesh.position.set(0, 0.86, 0)
        g.add(badge.mesh)
        return { nodes, zap, rings, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 5.0, squash: 0.08, tilt: 0.07 })
        if (rig.loaded && rig.armR) rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + Math.sin(t * 7.2) * 0.5
        const cur = phaseIdx === 1 ? 2 : Math.min(2, Math.floor(p * 3))
        const targetX = (cur - 1) * 0.48
        st.zap.position.x += (targetX - st.zap.position.x) * 0.22
        st.zap.rotation.z = Math.sin(t * 14) * 0.12
        st.zap.material.opacity = 0.55 + 0.4 * Math.abs(Math.sin(t * 12))
        st.nodes.forEach((tile, i) => {
          const lit = phaseIdx === 1 || i <= cur
          const active = i === cur
          tile.setHighlight(lit)
          tile.mesh.position.y = 0.18 + (active ? 0.2 + Math.abs(Math.sin(t * 9)) * 0.1 : lit ? 0.08 : 0)
          tile.mesh.rotation.y = active ? Math.sin(t * 8) * 0.45 : 0
          tile.mesh.scale.setScalar(active ? 1.18 : lit ? 1.04 : 0.84)
        })
        st.rings.update(t, { cx: targetX, cy: 0.26, cz: 0.02, active: 1.0, maxScale: 1.5, flat: true })
        st.sparks.update(t, { cx: targetX, cy: 0.34, cz: 0.08, radius: 0.36, active: 1.1 })
        st.badge.setText(phaseIdx === 0 ? `(*f)(n${cur + 1}) ⚡` : 'lst == NULL ✓')
        st.badge.mesh.position.y = 0.86 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 9. ft_list_remove_if: garra apunta láser a "X", lo pulveriza con free() y tiende puente verde A → C
    ft_list_remove_if: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.66, 0.54)
        root.add(g)
        const nA = makeTile('A', { bg: '#064e3b', border: '#34d399', size: 0.28 })
        nA.mesh.position.set(-0.46, 0.26, 0)
        const nX = makeTile('X', { bg: '#831843', border: '#f472b6', size: 0.29 })
        nX.mesh.position.set(0, 0.26, 0)
        const nC = makeTile('C', { bg: '#064e3b', border: '#34d399', size: 0.28 })
        nC.mesh.position.set(0.46, 0.26, 0)
        const bridge = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.06, 0.06),
          new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.4 })
        )
        bridge.position.set(0, 0.26, -0.04)
        g.add(nA.mesh, nX.mesh, nC.mesh, bridge)
        const sparks = createSparkBurst(g, 0xf472b6, 10)
        const badge = createActionBadge('cmp(X,ref)==0 🎯', { bg: '#500724', border: '#f472b6', width: 1.02, height: 0.26 })
        badge.mesh.position.set(0, 0.72, 0)
        g.add(badge.mesh)
        return { nA, nX, nC, bridge, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.055, speed: 5.5, squash: 0.08, tilt: 0.07 })
        const drop = phaseIdx === 1 ? smoothstep(p) : 0
        if (rig.loaded && rig.armR) {
          rig.armR.rotation.z = (rig.rest.armRRot?.z ?? 0) + (phaseIdx === 0 ? Math.sin(t * 7) * 0.18 : drop * 0.55)
        }
        const panicShake = phaseIdx === 0 ? Math.sin(t * 22) * 0.045 : 0
        st.nX.mesh.position.set(panicShake, 0.26 - drop * 0.52, drop * 0.12)
        st.nX.mesh.rotation.z = phaseIdx === 0 ? Math.sin(t * 18) * 0.2 : drop * Math.PI * 3
        st.nX.mesh.scale.setScalar(Math.max(0.04, 1 - drop * 0.9))
        st.nX.setHighlight(phaseIdx === 0)
        st.nA.mesh.position.set(-0.46 + drop * 0.2, 0.26 + Math.sin(t * 4) * 0.03, 0)
        st.nC.mesh.position.set(0.46 - drop * 0.2, 0.26 + Math.cos(t * 4) * 0.03, 0)
        st.nA.setHighlight(phaseIdx === 1)
        st.nC.setHighlight(phaseIdx === 1)
        st.bridge.visible = drop > 0.15
        st.bridge.scale.x = Math.max(0.05, drop)
        st.sparks.update(t, { cx: 0, cy: st.nX.mesh.position.y, cz: 0.08, radius: 0.42, active: phaseIdx === 1 ? 1.2 : 0.65 })
        st.badge.setText(phaseIdx === 0 ? '¡DETECTA "X"! 🎯' : 'A → C (free X)')
        st.badge.mesh.position.y = 0.72 + Math.sin(t * 4.5) * 0.04
      },
    },

    // 10. flood_fill: pintora rebota pintando la ola recursiva 4-dir con chispas y ondas cian
    flood_fill: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 1.38, -0.56)
        root.add(g)
        const cells = []
        for (let r = 0; r < 3; r += 1) {
          for (let c = 0; c < 3; c += 1) {
            const dist = Math.abs(r - 1) + Math.abs(c - 1)
            const isWall = r === 0 && c === 2
            const mat = new THREE.MeshStandardMaterial({
              color: isWall ? 0x334155 : 0x64748b,
              emissive: isWall ? 0x0f172a : 0x06b6d4,
              emissiveIntensity: 0.1,
              roughness: 0.2,
            })
            const cell = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.27, 0.09), mat)
            cell.position.set((c - 1) * 0.33, (1 - r) * 0.33, 0)
            g.add(cell)
            cells.push({ cell, mat, dist, isWall })
          }
        }
        const rings = createShockRing(g, 0x22d3ee, 2)
        const sparks = createSparkBurst(g, 0x22d3ee, 8)
        const badge = createActionBadge('OLA 4-DIR → "F"', { bg: '#083344', border: '#22d3ee', width: 1.0, height: 0.26 })
        badge.mesh.position.set(0, 0.76, 0.08)
        g.add(badge.mesh)
        return { cells, rings, sparks, badge }
      },
      update(st, phaseIdx, p, t, rig) {
        applyComicBob(rig, t, { amp: 0.06, speed: 5.5, squash: 0.085, tilt: 0.07 })
        if (rig.loaded && rig.armR) rig.armR.rotation.x = (rig.rest.armRRot?.x ?? 0) + Math.sin(t * 8.5) * 0.45
        const wave = phaseIdx === 1 ? p * 3.2 : 0.25 + Math.abs(Math.sin(t * 3)) * 0.5
        st.cells.forEach((c) => {
          if (c.isWall) return
          const flooded = phaseIdx === 1 ? c.dist <= wave : c.dist === 0
          c.mat.color.setHex(flooded ? 0x06b6d4 : 0x94a3b8)
          c.mat.emissiveIntensity = flooded ? 1.15 : 0.1
          const popZ = flooded ? 0.06 + Math.sin(t * 8 - c.dist) * 0.04 : 0
          c.cell.position.z = popZ
          c.cell.scale.setScalar(flooded ? 1.12 : 0.92)
        })
        st.rings.update(t, { cx: 0, cy: 0, cz: 0.12, active: phaseIdx === 1 ? 1.1 : 0.55, maxScale: 2.2, speed: 1.4 })
        st.sparks.update(t, { cx: 0, cy: 0, cz: 0.14, radius: 0.58, spreadY: 0.45, active: phaseIdx === 1 ? 1.1 : 0.5 })
        st.badge.setText(phaseIdx === 0 ? '¿color == "0"?' : '¡OLA 4-DIR → F! 🌊')
        st.badge.mesh.position.y = 0.76 + Math.sin(t * 4.5) * 0.04
      },
    },
  }
}
