import { Component } from 'react'
import { AlertTriangle, Home, RefreshCw } from 'lucide-react'
import { isChunkLoadError, reloadOnceForChunkError } from '@/utils/lazyWithRetry'

/**
 * Límite de errores global/por ruta: impide que cualquier error de renderizado
 * o chunk obsoleto deje al usuario frente a una pantalla en blanco.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary capturó un error:', error, info?.componentStack)
    if (isChunkLoadError(error)) {
      reloadOnceForChunkError()
    }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null })
    }
  }

  handleReload = () => {
    window.location.reload()
  }

  handleGoHome = () => {
    this.setState({ hasError: false, error: null })
    if (this.props.onReset) {
      this.props.onReset()
    } else {
      window.location.assign('/')
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children

    const isChunk = isChunkLoadError(this.state.error)

    return (
      <div className="flex min-h-[70vh] w-full items-center justify-center bg-paper p-5">
        <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-center shadow-soft space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-warn/25 bg-warn-soft text-warn">
            <AlertTriangle size={22} />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-base font-bold text-ink">
              {isChunk
                ? 'Hay una versión nueva disponible'
                : 'Algo falló al cargar esta vista'}
            </h1>
            <p className="text-xs leading-relaxed text-ink-soft">
              {isChunk
                ? 'Se actualizó la plataforma mientras tenías la pestaña abierta. Recarga para abrir este ejercicio sin problemas.'
                : 'Ocurrió un error inesperado al mostrar este ejercicio. Tu progreso local sigue a salvo.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-card hover:bg-accent-hover transition-colors"
            >
              <RefreshCw size={14} />
              <span>Recargar página</span>
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper px-4 py-2 text-xs font-semibold text-ink-soft hover:text-ink transition-colors"
            >
              <Home size={14} />
              <span>Volver al inicio</span>
            </button>
          </div>
        </div>
      </div>
    )
  }
}
