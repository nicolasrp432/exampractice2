import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = join(dirname(fileURLToPath(import.meta.url)), 'exercises')
const ejercicios = []
for (const lvl of readdirSync(BASE))
  for (const f of readdirSync(join(BASE, lvl)))
    ejercicios.push((await import(join(BASE, lvl, f))).default)

// La cabecera puede venir vacía, con `none`, o seguida de la línea de guiones.
const delEnunciado = (texto) => {
  const m = /Allowed functions\s*:([^\n]*)/.exec(String(texto || ''))
  if (!m) return null
  const v = m[1].trim()
  if (!v || /^-+$/.test(v)) return []
  return v.split(',').map((s) => s.trim().toLowerCase()).filter((s) => s && s !== 'none').sort()
}

test('las tres fuentes dicen las mismas funciones permitidas', () => {
  // Un ejercicio lleva la lista escrita TRES veces: en `subject`, en
  // `subjectReal` y en `funcionesPermitidas`, que es la que la plataforma
  // aplica al compilar. Discrepaban en cuatro, y siempre en el peor sentido:
  // el enunciado que se ve por defecto era el restrictivo. En `pgcd` decía
  // «none» cuando el examen permite `atoi`, `malloc`, `free` y `printf`, así
  // que el alumno se ponía a leer argv a mano sin necesidad; en
  // `camel_to_snake` ocultaba `malloc`, que cambia la solución entera.
  //
  // Usar una función prohibida es un cero en el examen, y creer que una
  // permitida está prohibida cuesta tiempo que no hay. Mientras el dato viva
  // en tres sitios, esto los mantiene de acuerdo.
  const malos = []
  for (const ex of ejercicios) {
    const vigente = delEnunciado(ex.subject)
    const real = delEnunciado(ex.subjectReal)
    const campo = (ex.funcionesPermitidas || []).map((s) => String(s).toLowerCase()).sort()
    const v = (x) => (x === null ? null : x.length ? x.join(',') : '(ninguna)')
    const dichas = new Set([v(vigente), v(real), v(campo)].filter((x) => x !== null))
    if (dichas.size > 1)
      malos.push(`${ex.id}: vigente=${v(vigente)} · real=${v(real)} · campo=${v(campo)}`)
  }
  assert.deepEqual(malos, [], 'estas listas se contradicen')
})
