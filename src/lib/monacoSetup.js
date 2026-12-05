/**
 * Monaco desde el bundle, no desde un CDN.
 *
 * `@monaco-editor/react` carga Monaco de jsdelivr en tiempo de ejecución. Eso
 * significa que el editor —el centro de la aplicación— no arranca sin internet,
 * detrás de un firewall o con el CDN caído, por mucho que esto sea una PWA que
 * dice funcionar offline. Aquí se empaqueta con la app y se registran solo los
 * lenguajes que el selector ofrece, en vez de los ~80 que trae Monaco.
 */
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api'
import { loader } from '@monaco-editor/react'

import 'monaco-editor/esm/vs/basic-languages/cpp/cpp.contribution'
import 'monaco-editor/esm/vs/basic-languages/shell/shell.contribution'
import 'monaco-editor/esm/vs/basic-languages/python/python.contribution'

import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }

loader.config({ monaco })

export default monaco
