import clsx from 'clsx'

/* ─────────────────────────────────────────────────────────────────────────────
   Metadatos canónicos e iconos isométricos 3D para las 4 habitaciones del
   Palacio de la Memoria (Nivel 1 Cocina, Nivel 2 Salón, Nivel 3 Dormitorio,
   Nivel 4 Garaje). Sustituyen los emojis genéricos en toda la plataforma.
   ──────────────────────────────────────────────────────────────────────────── */

export const PALACE_ROOMS = [
  {
    id: 'cocina',
    nivel: 1,
    nombre: 'Cocina',
    desc: 'Fundamentos — strings, ASCII, argc',
    tagline: 'Fogones flotantes, ollas y letras al vapor',
    to: '/ejercicios/1',
    accentHex: '#7c3aed',
    floorHex: '#f5efe6',
    wallHex: '#e7dfd2',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    dotClass: 'bg-purple-500',
    barClass: 'bg-purple-500',
  },
  {
    id: 'salon',
    nivel: 2,
    nombre: 'Salón',
    desc: 'Intermedio — bits, manipulación de strings',
    tagline: 'Sofá levitante, tele de bits y lámpara cálida',
    to: '/ejercicios/2',
    accentHex: '#2f7d4f',
    floorHex: '#eef3ec',
    wallHex: '#dce5d9',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
    barClass: 'bg-emerald-500',
  },
  {
    id: 'dormitorio',
    nivel: 3,
    nombre: 'Dormitorio',
    desc: 'Avanzado — malloc, recursión y matemáticas',
    tagline: 'Cama de ensueño, luna colgante y órbitas',
    to: '/ejercicios/3',
    accentHex: '#c97b18',
    floorHex: '#f6f0e4',
    wallHex: '#eadcc6',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-500',
  },
  {
    id: 'garaje',
    nivel: 4,
    nombre: 'Garaje',
    desc: 'Experto — algoritmos, grafos y listas enlazadas',
    tagline: 'Banco de engranajes, pórtico láser y listas',
    to: '/ejercicios/4',
    accentHex: '#c0392b',
    floorHex: '#f4ecea',
    wallHex: '#e5d4d0',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
    barClass: 'bg-rose-500',
  },
]

export const PALACE_ROOM_BY_LEVEL = Object.fromEntries(PALACE_ROOMS.map((r) => [r.nivel, r]))
export const PALACE_ROOM_BY_ID = Object.fromEntries(PALACE_ROOMS.map((r) => [r.id, r]))

/**
 * Icono isométrico 3D vectorial para cada una de las 4 habitaciones.
 * Acepta `nivel` (1..4) o `room` ('cocina'|'salon'|'dormitorio'|'garaje').
 */
export default function RoomIcon({ nivel, room, size = 24, className = '' }) {
  const n =
    nivel ||
    (room === 'cocina'
      ? 1
      : room === 'salon' || room === 'salón'
      ? 2
      : room === 'dormitorio'
      ? 3
      : 4)

  const common = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: clsx('shrink-0', className),
    'aria-hidden': true,
  }

  // Nivel 1 · Cocina (isla isométrica + fogón + olla de cobre + vapor)
  if (n === 1) {
    return (
      <svg {...common}>
        {/* Suelo isométrico */}
        <polygon points="24,42 6,33 24,24 42,33" fill="#EDE4F7" stroke="#2A2B2F" strokeWidth="1.7" strokeLinejoin="round" />
        {/* Isla / hornilla 3D */}
        <polygon points="24,27 11,33.5 11,26 24,19.5" fill="#FFFDF8" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="24,27 37,33.5 37,26 24,19.5" fill="#D8C9EE" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="24,19.5 11,26 24,32.5 37,26" fill="#F8F5EE" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
        {/* Fogón encendido */}
        <ellipse cx="24" cy="25.8" rx="6.2" ry="3.2" fill="#D9614A" stroke="#2A2B2F" strokeWidth="1.4" />
        {/* Olla flotante isométrica */}
        <path d="M18.5 19.5v4.8c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.8" fill="#7C3AED" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
        <ellipse cx="24" cy="19.5" rx="5.5" ry="2.6" fill="#A78BFA" stroke="#2A2B2F" strokeWidth="1.5" />
        {/* Vapor en espiral */}
        <path d="M21 14c0-2 2-2.2 2-4.2" stroke="#D9614A" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M26.5 13c0-1.8 1.8-2 1.8-3.8" stroke="#7C3AED" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  }

  // Nivel 2 · Salón (alfombra isométrica + sofá esculpido + lámpara cálida)
  if (n === 2) {
    return (
      <svg {...common}>
        {/* Suelo / alfombra isométrica */}
        <polygon points="24,42 6,33 24,24 42,33" fill="#E1EFE5" stroke="#2A2B2F" strokeWidth="1.7" strokeLinejoin="round" />
        {/* Respaldo del sofá 3D */}
        <polygon points="13,22 25,16 25,24 13,30" fill="#2F7D4F" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
        {/* Asiento del sofá 3D */}
        <polygon points="13,27 25,21 33,25 21,31" fill="#52A473" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="21,31 33,25 33,30.5 21,36.5" fill="#23633D" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="13,27 21,31 21,36.5 13,32.5" fill="#3B8D5C" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
        {/* Lámpara de pie cálida */}
        <line x1="35" y1="30" x2="35" y2="16" stroke="#2A2B2F" strokeWidth="1.8" strokeLinecap="round" />
        <polygon points="30.5,16.5 39.5,16.5 37.5,10 32.5,10" fill="#D9614A" stroke="#2A2B2F" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="35" cy="18.2" r="2" fill="#FDE68A" />
      </svg>
    )
  }

  // Nivel 3 · Dormitorio (cama isométrica + almohada + luna flotante)
  if (n === 3) {
    return (
      <svg {...common}>
        {/* Suelo isométrico */}
        <polygon points="24,42 6,33 24,24 42,33" fill="#F6E9D2" stroke="#2A2B2F" strokeWidth="1.7" strokeLinejoin="round" />
        {/* Cabecero */}
        <polygon points="12,21 22,16 22,25 12,30" fill="#A9711A" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
        {/* Colchón y edredón */}
        <polygon points="13,27 23,22 36,28.5 26,33.5" fill="#FFFDF8" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="19,24 23,22 36,28.5 32,30.5" fill="#D9614A" stroke="#2A2B2F" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="26,33.5 36,28.5 36,33 26,38" fill="#B64935" stroke="#2A2B2F" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="13,27 26,33.5 26,38 13,31.5" fill="#E8DFCF" stroke="#2A2B2F" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Luna creciente flotante + estrella */}
        <path d="M33 9a5.2 5.2 0 1 0 5.5 6.8A4.2 4.2 0 0 1 33 9Z" fill="#E59A24" stroke="#2A2B2F" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="27" cy="11.5" r="1.4" fill="#D9614A" />
      </svg>
    )
  }

  // Nivel 4 · Garaje (plataforma taller + banco 3D + engranaje de precisión)
  return (
    <svg {...common}>
      {/* Suelo taller isométrico */}
      <polygon points="24,42 6,33 24,24 42,33" fill="#F4DFDC" stroke="#2A2B2F" strokeWidth="1.7" strokeLinejoin="round" />
      {/* Banco de trabajo 3D */}
      <polygon points="24,22 10,29 24,36 38,29" fill="#FFFDF8" stroke="#2A2B2F" strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="10,29 24,36 24,40 10,33" fill="#C0392B" stroke="#2A2B2F" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="24,36 38,29 38,33 24,40" fill="#8E281E" stroke="#2A2B2F" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Engranaje flotante */}
      <circle cx="24" cy="17" r="6.5" fill="#D9614A" stroke="#2A2B2F" strokeWidth="1.6" />
      <circle cx="24" cy="17" r="2.4" fill="#FFFDF8" stroke="#2A2B2F" strokeWidth="1.4" />
      <path d="M24 8.2v2.4M24 23.4v2.4M15.2 17h2.4M30.4 17h2.4M17.8 10.8l1.7 1.7M28.5 21.5l1.7 1.7M30.2 10.8l-1.7 1.7M19.5 21.5l-1.7 1.7" stroke="#2A2B2F" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}
