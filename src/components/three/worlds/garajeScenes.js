import * as THREE from 'three'
import { smoothstep as _smoothstep } from '../dioramas/cocinaScenes'

/* ─────────────────────────────────────────────────────────────────────────────
   garajeScenes.js · 10 estaciones y animaciones PBR del Garaje
   (Nivel 4 · Exam Rank 02) dentro de `garaje_mundo.glb`.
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
    // 1. ft_itoa: dial gira y combina "-42" de atrás hacia delante
    ft_itoa: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 1.05, 0.36)
        root.add(g)
        const chars = ['-', '4', '2', '\\0']
        const tiles = chars.map((ch, i) => {
          const tile = makeTile(ch, { bg: '#1e3a8a', border: '#60a5fa', size: 0.25 })
          tile.mesh.position.set((i - 1.5) * 0.29, 0.12, 0)
          g.add(tile.mesh)
          return tile
        })
        return { tiles }
      },
      update(st, phaseIdx, p, t, rig) {
        if (rig.loaded && rig.head) rig.head.rotation.z = t * (phaseIdx === 1 ? 3.2 : 0.8)
        const fillFromRight = phaseIdx === 1 ? Math.floor(p * 4) : 0
        st.tiles.forEach((tile, i) => {
          const filled = phaseIdx === 1 && 3 - i <= fillFromRight
          tile.setHighlight(filled)
          tile.mesh.scale.setScalar(filled ? 1.12 : 0.78)
        })
      },
    },

    // 2. fprime: broca y engranaje giran descomponiendo 42 → 2 * 3 * 7
    fprime: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 1.25, 0.34)
        root.add(g)
        const items = ['2', '*', '3', '*', '7']
        const tiles = items.map((ch, i) => {
          const isOp = ch === '*'
          const tile = makeTile(ch, {
            bg: isOp ? '#78350f' : '#9a3412',
            border: isOp ? '#fbbf24' : '#fb923c',
            size: isOp ? 0.2 : 0.26,
          })
          tile.mesh.position.set((i - 2) * 0.27, 0.14, 0)
          g.add(tile.mesh)
          return tile
        })
        return { tiles }
      },
      update(st, phaseIdx, p, t, rig) {
        if (rig.loaded && rig.head) rig.head.rotation.y = t * 5.2
        if (rig.loaded && rig.armR) rig.armR.rotation.z = -t * 3.0
        const show = phaseIdx === 1 ? 5 : Math.floor(p * 5) + 1
        st.tiles.forEach((tile, i) => {
          tile.mesh.scale.setScalar(i < show ? 1.06 : 0.35)
          tile.setHighlight(i < show)
        })
      },
    },

    // 3. ft_split: disco de sierra gira cortando "a", "42", "hi", NULL
    ft_split: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.94, 0.42)
        root.add(g)
        const words = ['"a"', '"42"', '"hi"', 'NULL']
        const tiles = words.map((w, i) => {
          const isNull = i === 3
          const tile = makeTile(w, {
            bg: isNull ? '#334155' : '#991b1b',
            border: isNull ? '#94a3b8' : '#fb7185',
            size: 0.28,
          })
          g.add(tile.mesh)
          return tile
        })
        return { tiles }
      },
      update(st, phaseIdx, p, t, rig) {
        if (rig.loaded && rig.head) rig.head.rotation.z = -t * 8.5
        const split = phaseIdx === 1 ? smoothstep(p) : 0.12
        st.tiles.forEach((tile, i) => {
          const spread = (i - 1.5) * (0.28 + split * 0.16)
          tile.mesh.position.set(spread, 0.16 + Math.sin(t * 4 + i) * 0.03, 0)
          tile.setHighlight(phaseIdx === 1)
        })
      },
    },

    // 4. sort_list: nivel de burbuja se nivela mientras [9, 2, 5] se ordena a [2, 5, 9]
    sort_list: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.88, 0.36)
        root.add(g)
        const n9 = makeTile('9', { bg: '#7f1d1d', border: '#f87171', size: 0.28 })
        const n2 = makeTile('2', { bg: '#064e3b', border: '#4ade80', size: 0.28 })
        const n5 = makeTile('5', { bg: '#1e3a8a', border: '#60a5fa', size: 0.28 })
        g.add(n9.mesh, n2.mesh, n5.mesh)
        return { n9, n2, n5 }
      },
      update(st, phaseIdx, p, t, rig) {
        const s = phaseIdx === 1 ? smoothstep(p) : 0
        if (rig.loaded && rig.head) {
          rig.head.rotation.z = (1 - s) * 0.24 * Math.sin(t * 3)
        }
        st.n9.mesh.position.set(-0.44 + s * 0.88, 0.14 + Math.sin(s * Math.PI) * 0.24, 0)
        st.n2.mesh.position.set(0.0 - s * 0.44, 0.14 - Math.sin(s * Math.PI) * 0.16, 0)
        st.n5.mesh.position.set(0.44 - s * 0.44, 0.14, 0)
        st.n2.setHighlight(phaseIdx === 1)
        st.n9.setHighlight(phaseIdx === 0)
      },
    },

    // 5. rev_wstr: megáfono proyecta palabras invertidas "people" "hate" "You"
    rev_wstr: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.82, 0.65)
        root.add(g)
        const words = ['people', 'hate', 'You']
        const tiles = words.map((w, i) => {
          const tile = makeTile(w, { bg: '#7c2d12', border: '#fb923c', size: 0.32 })
          tile.mesh.position.set((i - 1) * 0.44, 0.24, 0)
          g.add(tile.mesh)
          return tile
        })
        return { tiles }
      },
      update(st, phaseIdx, p, t, rig) {
        if (rig.loaded && rig.head) {
          const pulse = 1 + (phaseIdx === 1 ? Math.sin(t * 10) * 0.06 : 0)
          rig.head.scale.setScalar(pulse)
        }
        st.tiles.forEach((tile, i) => {
          const active = phaseIdx === 1 && p * 3 >= i
          tile.mesh.scale.setScalar(active ? 1.12 : 0.72)
          tile.setHighlight(active)
          tile.mesh.position.y = 0.24 + Math.sin(t * 3 + i) * 0.04
        })
      },
    },

    // 6. rostring: grúa levanta "abc" del inicio y la suelta al final tras "123" y "42"
    rostring: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.28, 0.56)
        root.add(g)
        const w1 = makeTile('abc', { bg: '#0e7490', border: '#22d3ee', size: 0.28 })
        const w2 = makeTile('123', { bg: '#1e293b', border: '#94a3b8', size: 0.28 })
        const w3 = makeTile('42', { bg: '#1e293b', border: '#94a3b8', size: 0.28 })
        g.add(w1.mesh, w2.mesh, w3.mesh)
        return { w1, w2, w3 }
      },
      update(st, phaseIdx, p, t, rig) {
        const s = phaseIdx === 1 ? smoothstep(p) : 0
        if (rig.loaded && rig.armR) {
          rig.armR.rotation.y = -0.65 + s * 1.3
        }
        st.w1.mesh.position.set(-0.46 + s * 0.92, 0.14 + Math.sin(s * Math.PI) * 0.42, 0)
        st.w2.mesh.position.set(0.0 - s * 0.46, 0.14, 0)
        st.w3.mesh.position.set(0.46 - s * 0.46, 0.14, 0)
        st.w1.setHighlight(true)
      },
    },

    // 7. sort_int_tab: mecánico balancea llave inglesa ordenando 4 barras [7,2,5,1] → [1,2,5,7]
    sort_int_tab: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.06, 0.68)
        root.add(g)
        const heights = [0.75, 0.3, 0.56, 0.18]
        const labels = ['7', '2', '5', '1']
        const bars = heights.map((h, i) => {
          const mat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.28 })
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, h, 0.2), mat)
          mesh.position.set((i - 1.5) * 0.32, h / 2, 0)
          const tag = makeTile(labels[i], { bg: '#1e3a8a', border: '#60a5fa', size: 0.22 })
          tag.mesh.position.set((i - 1.5) * 0.32, h + 0.16, 0)
          g.add(mesh, tag.mesh)
          return { mesh, mat, tag, h }
        })
        return { bars }
      },
      update(st, phaseIdx, p, t, rig) {
        idleBob(rig, t, 0.025, 2.6)
        if (rig.loaded && rig.armR) rig.armR.rotation.z = Math.sin(t * 5) * 0.32
        const s = phaseIdx === 1 ? smoothstep(p) : 0
        // Target sorted indices: 1(idx3)->pos0, 2(idx1)->pos1, 5(idx2)->pos2, 7(idx0)->pos3
        const targets = [3, 1, 2, 0]
        st.bars.forEach((b, i) => {
          const x0 = (i - 1.5) * 0.32
          const x1 = (targets[i] - 1.5) * 0.32
          const x = x0 + (x1 - x0) * s
          b.mesh.position.x = x
          b.tag.mesh.position.x = x
          b.mat.color.setHex(phaseIdx === 1 ? 0x10b981 : 0x3b82f6)
          b.tag.setHighlight(phaseIdx === 1)
        })
      },
    },

    // 8. ft_list_foreach: director enciende vagones n1 → n2 → n3 en verde esmeralda con su batuta
    ft_list_foreach: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.22, 0.65)
        root.add(g)
        const nodes = ['f(n1)', 'f(n2)', 'f(n3)'].map((lbl, i) => {
          const tile = makeTile(lbl, { bg: '#064e3b', border: '#34d399', size: 0.3 })
          tile.mesh.position.set((i - 1) * 0.44, 0.16, 0)
          g.add(tile.mesh)
          return tile
        })
        return { nodes }
      },
      update(st, phaseIdx, p, t, rig) {
        idleBob(rig, t, 0.025, 2.5)
        if (rig.loaded && rig.armR) rig.armR.rotation.z = Math.sin(t * 4.8) * 0.34
        const cur = phaseIdx === 1 ? 3 : Math.floor(p * 3)
        st.nodes.forEach((tile, i) => {
          const lit = i <= cur
          tile.setHighlight(lit)
          tile.mesh.position.y = 0.16 + (i === cur ? 0.14 : 0)
        })
      },
    },

    // 9. ft_list_remove_if: garra saca el nodo "X" y tiende puente A → C
    ft_list_remove_if: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 0.66, 0.52)
        root.add(g)
        const nA = makeTile('A', { bg: '#064e3b', border: '#34d399', size: 0.26 })
        nA.mesh.position.set(-0.44, 0.26, 0)
        const nX = makeTile('X', { bg: '#831843', border: '#f472b6', size: 0.26 })
        nX.mesh.position.set(0, 0.26, 0)
        const nC = makeTile('C', { bg: '#064e3b', border: '#34d399', size: 0.26 })
        nC.mesh.position.set(0.44, 0.26, 0)
        g.add(nA.mesh, nX.mesh, nC.mesh)
        return { nA, nX, nC }
      },
      update(st, phaseIdx, p, t, rig) {
        const drop = phaseIdx === 1 ? smoothstep(p) : 0
        if (rig.loaded && rig.armR) rig.armR.rotation.z = drop * 0.38
        st.nX.mesh.position.y = 0.26 - drop * 0.42
        st.nX.mesh.scale.setScalar(Math.max(0.05, 1 - drop * 0.85))
        st.nA.mesh.position.x = -0.44 + drop * 0.2
        st.nC.mesh.position.x = 0.44 - drop * 0.2
        st.nA.setHighlight(phaseIdx === 1)
        st.nC.setHighlight(phaseIdx === 1)
      },
    },

    // 10. flood_fill: cuadrícula 3×3 se inunda en ola recursiva de '0' a 'F' cian
    flood_fill: {
      setup(root) {
        const g = new THREE.Group()
        g.position.set(0, 1.38, -0.58)
        root.add(g)
        const cells = []
        // 3x3 grid; center (1,1) is origin, corners have distance 2, edges distance 1
        for (let r = 0; r < 3; r += 1) {
          for (let c = 0; c < 3; c += 1) {
            const dist = Math.abs(r - 1) + Math.abs(c - 1)
            const isWall = r === 0 && c === 2
            const mat = new THREE.MeshStandardMaterial({
              color: isWall ? 0x334155 : 0x64748b,
              emissive: isWall ? 0x0f172a : 0x06b6d4,
              emissiveIntensity: 0.1,
              roughness: 0.22,
            })
            const cell = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.08), mat)
            cell.position.set((c - 1) * 0.32, (1 - r) * 0.32, 0)
            g.add(cell)
            cells.push({ cell, mat, dist, isWall })
          }
        }
        return { cells }
      },
      update(st, phaseIdx, p, t, rig) {
        idleBob(rig, t, 0.025, 2.5)
        if (rig.loaded && rig.armR) rig.armR.rotation.x = rig.rest.armRRot.x + Math.sin(t * 5) * 0.28
        const wave = phaseIdx === 1 ? p * 3.2 : 0.2
        st.cells.forEach((c) => {
          if (c.isWall) return
          const flooded = phaseIdx === 1 && c.dist <= wave
          c.mat.color.setHex(flooded ? 0x06b6d4 : 0x94a3b8)
          c.mat.emissiveIntensity = flooded ? 0.95 : 0.08
          c.cell.scale.setScalar(flooded ? 1.08 : 0.94)
        })
      },
    },
  }
}
