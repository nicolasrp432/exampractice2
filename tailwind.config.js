/**
 * Los colores del sistema viven en CSS (src/styles/tokens.css) para que el
 * tema claro y el oscuro cambien sin recompilar. Declarados como un simple
 * `var(--x)`, Tailwind NO sabe aplicarles opacidad: ante un `text-code-ink/75`
 * no genera la clase y punto —sin aviso, sin error de build—, así que el
 * elemento se queda con el color que herede. En el panel de código eso era
 * `rgb(24,24,27)` sobre un fondo `rgb(27,29,33)`: contraste 1,01:1, el código
 * de las soluciones literalmente invisible, y lo mismo en otras doce clases
 * repartidas por ocho ficheros.
 *
 * `conAlfa` las declara como función: sin opacidad devuelve el `var()` de
 * siempre, y con ella un `color-mix`, que es lo que hace falta para que el
 * modificador funcione sin tener que partir cada token en canales RGB.
 */
const conAlfa = (nombre) => ({ opacityValue }) => {
  // Sin modificador, Tailwind no pasa `undefined`: pasa la variable que usa
  // para la opacidad (`var(--tw-text-opacity)`). Multiplicarla da NaN y el
  // color entero se vuelve inválido, así que solo se mezcla cuando llega un
  // número de verdad.
  const alfa = Number(opacityValue)
  if (!Number.isFinite(alfa)) return `var(${nombre})`
  return `color-mix(in srgb, var(${nombre}) ${alfa * 100}%, transparent)`
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── Sistema de diseño (src/styles/tokens.css) ──────────────────────
        // Usa estos. Los de abajo quedan para el código aún sin migrar.
        paper:   conAlfa('--paper'),
        surface: conAlfa('--surface'),
        sunk:    conAlfa('--surface-sunk'),
        line:    conAlfa('--line'),
        'line-strong': conAlfa('--line-strong'),
        ink:       conAlfa('--ink'),
        'ink-soft':  conAlfa('--ink-soft'),
        'ink-faint': conAlfa('--ink-faint'),
        accent:        conAlfa('--accent'),
        'accent-hover':conAlfa('--accent-hover'),
        'accent-soft': conAlfa('--accent-soft'),
        'accent-line': conAlfa('--accent-line'),
        'accent-ink':  conAlfa('--accent-ink'),
        ok:        conAlfa('--ok'),
        'ok-soft': conAlfa('--ok-soft'),
        warn:        conAlfa('--warn'),
        'warn-soft': conAlfa('--warn-soft'),
        err:        conAlfa('--err'),
        'err-soft': conAlfa('--err-soft'),
        'code-bg':    conAlfa('--code-bg'),
        'code-ink':   conAlfa('--code-ink'),
        'code-faint': conAlfa('--code-faint'),

        // ── Heredado ────────────────────────────────────────────────────────
        // Fondos
        'bg-primary': '#FAFAFA',
        'bg-secondary': '#F4F4F5',
        'bg-card': '#FFFFFF',
        'border-default': '#E4E4E7',

        // Texto
        'text-primary': '#18181B',
        'text-secondary': '#71717A',
        'text-tertiary': '#A1A1AA',

        // Acentos
        'accent-green': '#16A34A',
        'accent-purple': '#7C3AED',
        'accent-orange': '#EA580C',
        'accent-red': '#DC2626',
        'accent-blue': '#2563EB',

        // Niveles
        'level-1': '#7C3AED',
        'level-2': '#16A34A',
        'level-3': '#EA580C',
        'level-4': '#DC2626',

        // Terminal
        'terminal-bg': '#1E1E2E',
        'terminal-text': '#A6E3A1',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
      },
      boxShadow: {
        soft: conAlfa('--shadow-card'),
        pop:  conAlfa('--shadow-pop'),
        card: '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.06)',
        'card-hover': '0 4px 12px 0 rgb(0 0 0 / 0.10), 0 2px 4px -2px rgb(0 0 0 / 0.06)',
      },
    },
  },
  plugins: [],
}
