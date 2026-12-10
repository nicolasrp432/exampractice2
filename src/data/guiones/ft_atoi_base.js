import { arc, badge, callout, charRow } from '../../components/iso/scenes.js'

export const verificar = (recorrido) =>
  JSON.stringify(recorrido.args) === '["-f","0123456789abcdef"]' && recorrido.stdout.trim() === '-15'

const BASE_VIS = '0123…abcdef'

const esc = (modo) => () => {
  const items = []
  items.push(...charRow('-f', {
    y: 0, prefix: 's',
    toneOf: (_c, k) => (k === 0 ? 'warn' : modo === 'posicion' || modo === 'acumular' ? 'accent' : modo === 'parada' ? 'ok' : 'base'),
  }))
  items.push(callout('ls', 4.1, 0, 'str', { dx: 10, dy: -10, tone: 'base' }))

  items.push(...charRow(BASE_VIS, {
    y: 3, prefix: 'b', terminator: false,
    toneOf: (_c, k) => (k === 10 && (modo === 'posicion' || modo === 'acumular') ? 'ok' : 'info'),
  }))
  items.push(callout('lb', 12.2, 3, 'base (16)', { dx: 18, dy: -10, tone: 'info' }))

  if (modo === 'entrada') {
    items.push(badge('hb', 4, 0, 'diccionario:', 'índice = valor', { dy: -62, tone: 'info' }))
  } else if (modo === 'longitud') {
    items.push(badge('hb', 4, 0, 'base_len =', '16 (multiplicador)', { dy: -62, tone: 'warn' }))
  } else if (modo === 'signo') {
    items.push(badge('hb', 4, 0, 'sign = -1', 'str++ → "f"', { dy: -62, tone: 'warn' }))
  } else if (modo === 'posicion') {
    items.push(arc('lu', { x: 1, y: 0, z: 1 }, { x: 10, y: 3, z: 1 }, "'f' → pos 15", { tone: 'ok', lift: 46 }))
  } else if (modo === 'acumular') {
    items.push(arc('ac', { x: 1, y: 0, z: 1 }, { x: 10, y: 3, z: 1 }, '0×16 + 15 = 15', { tone: 'accent', lift: 46 }))
    items.push(badge('hb', 6, 0, 'result =', '15', { dy: -62, tone: 'accent' }))
  } else {
    items.push(badge('hb', 4, 0, '15 × (-1) =', '-15 ✓', { dy: -62, tone: 'ok' }))
  }
  return items
}

export default {
  titulo: 'ft_atoi_base',
  idea: 'El mismo atoi, pero la base la da una cadena: su longitud es la base y la posición de cada carácter es su valor.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'La base viene como cadena de dígitos',
      cuerpo: '«0123456789abcdef» no es una decoración: su longitud dice que la base es 16, y la posición de cada carácter dentro de ella dice cuánto vale.',
      lineas: [25, 26],
      en: { linea: 26 },
      escena: esc('entrada'),
      pie: 'El texto y la base recibidos.',
    },
    {
      tag: 'LA LONGITUD',
      titulo: 'Y esa longitud es el multiplicador',
      cuerpo: 'ft_strlen cuenta 16. Ese número sustituye al 10 del atoi decimal: es lo único que hay que cambiar para que funcione en cualquier base.',
      lineas: [15, 22, 32],
      en: { linea: 22 },
      escena: esc('longitud'),
      pie: 'La base contada.',
    },
    {
      tag: 'EL SIGNO',
      titulo: 'El menos va antes de los dígitos',
      cuerpo: 'Se guarda aparte y el puntero avanza. Si no avanzara, el bucle siguiente buscaría el guion dentro de la base, no lo encontraría y devolvería 0.',
      lineas: [35, 37, 39, 40],
      en: { linea: 39 },
      escena: esc('signo'),
      pie: 'El signo registrado.',
    },
    {
      tag: 'LA POSICIÓN',
      titulo: 'El valor de un dígito es dónde está',
      cuerpo: 'La función auxiliar recorre la base buscando el carácter y devuelve su índice. La f está en la posición 15, así que vale 15. Sin tablas ni condiciones.',
      lineas: [1, 6, 8, 9],
      en: { linea: 10, vez: 1 },
      escena: esc('posicion'),
      pie: 'El marco de la búsqueda en la base.',
    },
    {
      tag: 'ACUMULAR',
      titulo: 'result * base_len + digit',
      cuerpo: 'Idéntico al atoi decimal con el 10 cambiado por 16. Para «-f» hay un solo dígito: result pasa de 0 a 15 en una vuelta.',
      lineas: [44, 46, 47],
      en: { linea: 46, vez: 1 },
      escena: esc('acumular'),
      pie: 'El acumulador con el dígito dentro.',
    },
    {
      tag: 'LA PARADA',
      titulo: 'Y el -1 es la señal de fin',
      cuerpo: 'Cuando el carácter no está en la base, la auxiliar devuelve -1 y el while se corta. La asignación dentro de la condición hace las dos cosas de una vez.',
      aviso: 'Usar -1 como «no está» obliga a que ninguna posición válida sea -1, y eso se cumple siempre. Devolver 0 en su lugar confundiría el primer dígito con un error.',
      lineas: [44, 49],
      en: { linea: 49 },
      escena: esc('parada'),
      pie: 'El resultado, antes de aplicar el signo.',
    },
  ],
}
