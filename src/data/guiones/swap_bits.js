export default {
  titulo: 'swap_bits',
  idea: 'Intercambiar las dos mitades de un byte: los cuatro bits de arriba por los cuatro de abajo.',
  compases: [
    {
      tag: 'ENTRADA',
      titulo: 'Un byte son dos cuartetos',
      cuerpo: 'Los cuatro bits de arriba y los cuatro de abajo. Con 1 (00000001) el cuarteto bajo vale 1 y el alto 0; intercambiarlos da 00010000, que es 16.',
      lineas: [7, 10],
      en: { linea: 8 },
      pie: 'El byte antes de intercambiar.',
    },
    {
      tag: 'SUBIR',
      titulo: 'octet << 4 sube el cuarteto bajo',
      cuerpo: 'Desplazar cuatro posiciones a la izquierda lleva los bits de abajo arriba. Los que se salen por la izquierda se pierden, y eso aquí es lo correcto.',
      lineas: [1, 2],
      en: { linea: 2 },
      pie: 'Los ocho bits, antes del desplazamiento.',
    },
    {
      tag: 'BAJAR Y UNIR',
      titulo: 'Y el >> 4 baja el de arriba',
      cuerpo: 'La otra mitad del intercambio, en la misma línea. El or junta los dos resultados: cada uno tiene su mitad a cero, así que no se pisan.',
      aviso: 'El tipo tiene que ser unsigned char. Con char firmado, el >> 4 copia el bit de signo y los bits de arriba se llenan de unos.',
      lineas: [3],
      en: { linea: 3 },
      pie: 'El byte en el momento de la operación.',
    },
    {
      tag: 'RESULTADO',
      titulo: 'Una sola línea, sin bucle',
      cuerpo: 'No hay que recorrer bit a bit: dos desplazamientos y un or hacen el trabajo de golpe. Es el ejercicio más corto del nivel y el que más hay que entender.',
      lineas: [10],
      en: { linea: 10 },
      pie: 'El resultado, de vuelta en main.',
    },
  ],
}
