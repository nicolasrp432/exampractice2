import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildSystemInstruction,
  buildUserPrompt,
  compactTutorContext,
  parseTutorMessage,
  sanitizeVisualBlock,
} from './tutorPrompt.js'
import { generateSocraticResponse } from './socraticTutor.js'

test('parseTutorMessage extrae markdown, bloques visual y followups manteniendo orden', () => {
  const sample = `
Aquí tienes cómo funciona \`ft_strlen\`:

\`\`\`visual
{"type":"memory","title":"Recorrido de hola","cells":["h","o","l","a","\\\\0"],"frames":[{"pointers":[{"name":"i","index":0}],"active":[0],"note":"Empieza en 0"}]}
\`\`\`

Cuando llega a \`'\\0'\` se detiene.

\`\`\`followups
["Ver casos borde", "Revisa mi código"]
\`\`\`
`
  const parsed = parseTutorMessage(sample)
  assert.equal(parsed.segments.length, 3)
  assert.equal(parsed.segments[0].kind, 'markdown')
  assert.equal(parsed.segments[1].kind, 'visual')
  assert.equal(parsed.segments[1].data.type, 'memory')
  assert.equal(parsed.segments[1].data.cells.length, 5)
  assert.equal(parsed.segments[2].kind, 'markdown')
  assert.deepEqual(parsed.followups, ['Ver casos borde', 'Revisa mi código'])
})

test('parseTutorMessage ignora JSON malformado o tipos visuales desconocidos sin romper', () => {
  const broken = `
Texto inicial.

\`\`\`visual
{esto no es json valido
\`\`\`

\`\`\`visual
{"type":"desconocido","foo":1}
\`\`\`

Texto final.
`
  const parsed = parseTutorMessage(broken)
  assert.equal(parsed.segments.length, 2)
  assert.equal(parsed.segments[0].kind, 'markdown')
  assert.equal(parsed.segments[1].kind, 'markdown')
  assert.deepEqual(parsed.followups, [])
})

test('sanitizeVisualBlock valida y acota punteros fuera de rango y bits', () => {
  const mem = sanitizeVisualBlock({
    type: 'memory',
    title: 'Test',
    cells: ['a', 'b'],
    frames: [{ pointers: [{ name: 'i', index: 99 }], active: [0] }],
  })
  assert.equal(mem.frames[0].pointers[0].index, 1)

  const bits = sanitizeVisualBlock({ type: 'bits', value: 300 })
  assert.equal(bits.frames[0].value, 300 & 0xff)

  const nav = sanitizeVisualBlock({
    type: 'nav',
    items: [
      { label: 'Externo bloqueado', to: 'https://evil.example' },
      { label: 'Válido', to: '/libft/ft_split', badge: 'Libft' },
    ],
  })
  assert.equal(nav.items.length, 1)
  assert.equal(nav.items[0].to, '/libft/ft_split')
})

test('buildSystemInstruction incluye contexto de Rank 02, Libft, Fundamentos y progreso', () => {
  const r2 = buildSystemInstruction({
    context: {
      kind: 'rank02',
      id: 'first_word',
      nombre: 'first_word',
      nivel: 1,
      tipoEntrega: 'programa',
      funcionesPermitidas: ['write'],
      descripcion: 'Imprime la primera palabra',
    },
    mode: 'visual',
    platformProgress: {
      rank02Done: 10,
      rank02Total: 56,
      libftDone: 5,
      libftTotal: 43,
      fundamentosDone: 4,
      fundamentosTotal: 22,
    },
  })
  assert.match(r2, /MODO VISUAL ACTIVO/)
  assert.match(r2, /first_word/)
  assert.match(r2, /10\/56/)
  assert.match(r2, /5\/43/)

  const lf = buildSystemInstruction({
    context: {
      kind: 'libft',
      id: 'ft_split',
      nombre: 'ft_split',
      parte: 'parte2',
      categoria: 'adicionales',
      prototipo: 'char **ft_split(char const *s, char c);',
      resumen: 'Divide un string usando c como delimitador',
      funcionesPermitidas: ['malloc', 'free'],
    },
    mode: 'directo',
  })
  assert.match(lf, /PROYECTO 42 LIBFT/)
  assert.match(lf, /ft_split/)
  assert.match(lf, /MODO DIRECTO ACTIVO/)
})

test('buildUserPrompt adjunta código y tests solo si tienen contenido real', () => {
  const empty = buildUserPrompt({ message: 'Hola', codeContext: '// Tu código aquí' })
  assert.equal(empty, 'Hola')

  const enriched = buildUserPrompt({
    message: 'Revisa',
    codeContext: 'int main(void) { return 0; }',
    testSummary: '2/4 tests pasando',
  })
  assert.match(enriched, /CÓDIGO ACTUAL DEL ALUMNO/)
  assert.match(enriched, /2\/4 tests pasando/)
})

test('generateSocraticResponse genera bloques visuales parseables para plataforma, código, bits, listas y Libft', () => {
  const cases = [
    { message: '¿Cómo funciona esta plataforma?' },
    { message: 'Explícame los punteros visualmente' },
    { message: 'Explícame los bits y máscaras' },
    { message: 'Cómo recorro una lista t_list' },
    {
      message: 'Revisa mi código',
      context: { kind: 'rank02', id: 'first_word', nombre: 'first_word', nivel: 1, tipoEntrega: 'programa', funcionesPermitidas: ['write'] },
      code: 'int main(void)\n{\n    printf("hola");\n    return (0);\n}',
    },
    {
      message: 'Explícame esta función',
      context: {
        kind: 'libft',
        id: 'ft_lstsize',
        nombre: 'ft_lstsize',
        parte: 'bonus',
        categoria: 'listas',
        prototipo: 'int ft_lstsize(t_list *lst);',
        resumen: 'Cuenta los nodos de una lista.',
        regla: 'while (lst) { n++; lst = lst->next; }',
      },
    },
  ]

  for (const input of cases) {
    const reply = generateSocraticResponse(input)
    const parsed = parseTutorMessage(reply)
    assert.ok(parsed.segments.some((s) => s.kind === 'visual'), `esperaba bloque visual para: ${input.message}`)
    assert.ok(parsed.followups.length >= 2, `esperaba followups para: ${input.message}`)
  }
})

test('compactTutorContext soporta objetos heredados sin campo kind', () => {
  const c = compactTutorContext({ id: 'ft_atoi', nombre: 'ft_atoi', nivel: 2 })
  assert.equal(c.kind, 'rank02')
  assert.equal(c.nombre, 'ft_atoi')
})
