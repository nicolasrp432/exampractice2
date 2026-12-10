import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import IsometricStage from '/home/user/exampractice2/src/components/iso/IsometricStage.jsx'

const word = 'abc'
const items = []
word.split('').forEach((ch, i) => {
  const rep = /[a-z]/i.test(ch) ? ch.toLowerCase().charCodeAt(0) - 96 : 1
  items.push({ key: `c${i}`, x: i, y: 0, h: 1, label: ch, tone: i === 1 ? 'accent' : 'base', hatch: i === 1 })
  items.push({ key: `s${i}`, x: i, y: 2, h: Math.max(1, rep), label: String(rep), tone: i === 1 ? 'accent' : 'base', hatch: i === 1 })
})
items.push({ type: 'callout', key: 'k1', x: 1, y: 0, z: 1, text: "'b' - 'a' + 1 = 2", tone: 'accent', dx: 120, dy: -70 })

const html = renderToStaticMarkup(
  React.createElement(IsometricStage, { items, focus: null, gridCols: 4, gridRows: 3, height: 420, caption: 'repeat_alpha · cada letra crece según su posición' })
)
process.stdout.write(html)
