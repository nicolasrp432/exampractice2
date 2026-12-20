import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { Flame, ChevronRight, Shuffle, Download, Cloud, CloudOff, Menu, Search, HelpCircle, RefreshCw, LogOut, AlertTriangle } from 'lucide-react'
import clsx from 'clsx'
import { useProgressStore } from '@/store/progressStore'
import { useFlashcardStore } from '@/store/flashcardStore'
import { useLibftStore } from '@/store/libftStore'
import { useFundamentosStore } from '@/store/fundamentosStore'
import { useUiModalsStore } from '@/store/uiModalsStore'
import AuthModal from './AuthModal'
import CommandSearch from './CommandSearch'
import { catalogo } from '@/data/catalogo'

// Contado, no escrito a mano. Decia 30 con 56 ejercicios en disco: el
// contador de la cabecera iba al 187 % y la barra se quedaba llena desde el
// ejercicio 30. Es el tercer sitio donde aparecia un total fijo; los otros
// dos eran la portada y la barra lateral.
const TOTAL_EXERCISES = catalogo.length
const NIVEL_DE_EX = Object.fromEntries(catalogo.map((e) => [e.id, e.nivel]))
const ROOM_LABEL = { 1: 'Cocina · N1', 2: 'Salón · N2', 3: 'Dormitorio · N3', 4: 'Garaje · N4' }

const ROUTE_LABELS = {
  '/': 'Inicio',
  '/palacio': 'Palacio de la Memoria',
  '/fundamentos': 'Fundamentos',
  '/libft': '42 Libft',
  '/herramientas': 'Herramientas',
  '/examen': 'Simulador de Examen',
  '/progreso': 'Progreso',
  '/ejercicios/1': 'Cocina — Nivel 1',
  '/ejercicios/2': 'Salón — Nivel 2',
  '/ejercicios/3': 'Dormitorio — Nivel 3',
  '/ejercicios/4': 'Garaje — Nivel 4',
}

function buildBreadcrumbs(pathname) {
  if (ROUTE_LABELS[pathname]) {
    return [{ label: ROUTE_LABELS[pathname], to: pathname }]
  }

  if (pathname.startsWith('/ejercicio/')) {
    const id = pathname.split('/').pop()
    const nivel = NIVEL_DE_EX[id] || 1
    return [
      { label: ROOM_LABEL[nivel] || 'Ejercicios', to: `/ejercicios/${nivel}` },
      { label: id, to: pathname },
    ]
  }

  if (pathname.startsWith('/practicar/')) {
    const id = pathname.split('/').pop()
    return [
      { label: 'Práctica', to: `/ejercicio/${id}` },
      { label: id, to: pathname },
    ]
  }

  if (pathname.startsWith('/libft/')) {
    const id = pathname.split('/').pop()
    return [
      { label: '42 Libft', to: '/libft' },
      { label: id, to: pathname },
    ]
  }

  return [{ label: 'Inicio', to: '/' }]
}

const ALL_EXERCISE_IDS = catalogo.map((e) => e.id)

export default function Header({ onToggleMobileMenu = () => {} }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const ejercicios = useProgressStore(s => s.ejercicios)
  const racha = useProgressStore(s => s.racha)
  const user = useProgressStore(s => s.user)
  const logout = useProgressStore(s => s.logout)
  const syncWithCloud = useProgressStore(s => s.syncWithCloud)
  const cloudSyncStatus = useProgressStore(s => s.cloudSyncStatus)
  const cloudSyncError = useProgressStore(s => s.cloudSyncError)
  const openOnboarding = useUiModalsStore(s => s.openOnboarding)

  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [isCloudMenuOpen, setIsCloudMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [installPrompt, setInstallPrompt] = useState(null)
  const cloudMenuRef = useRef(null)

  useEffect(() => {
    if (!isCloudMenuOpen) return
    const onOutside = (e) => {
      if (cloudMenuRef.current && !cloudMenuRef.current.contains(e.target)) {
        setIsCloudMenuOpen(false)
      }
    }
    const onEsc = (e) => {
      if (e.key === 'Escape') setIsCloudMenuOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    window.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      window.removeEventListener('keydown', onEsc)
    }
  }, [isCloudMenuOpen])

  const handleManualSync = async () => {
    await Promise.allSettled([
      syncWithCloud(),
      useFlashcardStore.getState().syncWithCloud(),
      useLibftStore.getState().syncWithCloud(),
      useFundamentosStore.getState().syncWithCloud(),
    ])
  }

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsSearchOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const onPrompt    = (e) => { e.preventDefault(); setInstallPrompt(e) }
    const onInstalled = () => setInstallPrompt(null)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') setInstallPrompt(null)
  }

  const dominados = Object.values(ejercicios).filter(p => p.estado === 'dominado').length
  const pct = Math.round((dominados / TOTAL_EXERCISES) * 100)
  const crumbs = buildBreadcrumbs(pathname)

  function examAleatorio() {
    const id = ALL_EXERCISE_IDS[Math.floor(Math.random() * ALL_EXERCISE_IDS.length)]
    navigate(`/practicar/${id}`)
  }

  return (
    <header className="h-14 shrink-0 border-b border-line bg-surface flex items-center px-3 sm:px-6 gap-2 sm:gap-3">
      {/* Mobile Hamburger Button */}
      <button
        onClick={onToggleMobileMenu}
        data-tour="mobile-menu"
        className="md:hidden p-2 -ml-1 text-ink-soft hover:text-ink active:bg-sunk rounded-lg shrink-0 transition-colors"
        aria-label="Abrir menú de navegación"
        title="Menú principal"
      >
        <Menu size={20} />
      </button>

      {/* Mobile Brand Logo */}
      <Link to="/" className="md:hidden flex items-center gap-1.5 shrink-0 mr-1">
        <div className="w-7 h-7 rounded-lg bg-ink flex items-center justify-center text-paper font-bold text-xs shadow-xs">
          42
        </div>
      </Link>

      {/* Breadcrumb */}
      <nav aria-label="Ruta de navegación" className="flex items-center gap-1 text-xs sm:text-sm flex-1 min-w-0">
        {crumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1 min-w-0">
            {i > 0 && <ChevronRight size={13} className="text-ink-faint shrink-0" />}
            {crumb.to ? (
              <Link
                to={crumb.to}
                className={clsx(
                  'transition-colors truncate max-w-[130px] sm:max-w-none',
                  i === crumbs.length - 1 ? 'font-semibold text-ink font-mono sm:font-sans' : 'text-ink-soft hover:text-ink'
                )}
              >
                {crumb.label}
              </Link>
            ) : (
              <span className="text-ink-soft truncate max-w-[120px] sm:max-w-none font-medium">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>

      {/* Buscador rápido global ⌘K */}
      <button
        type="button"
        data-tour="header-search"
        onClick={() => setIsSearchOpen(true)}
        className="flex items-center gap-2 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs text-ink-soft transition-colors hover:border-line-strong hover:text-ink shrink-0"
        title="Buscar ejercicios, Libft o secciones (⌘K)"
        aria-label="Abrir buscador rápido"
      >
        <Search size={13.5} className="shrink-0 text-ink-faint" />
        <span className="hidden lg:inline">Buscar ejercicios, Libft…</span>
        <kbd className="hidden sm:inline-flex items-center rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-faint">
          ⌘K
        </kbd>
      </button>

      {/* Botón discreto para reabrir la guía / tutorial inicial */}
      <button
        type="button"
        data-tour="header-guide"
        onClick={openOnboarding}
        className="flex items-center justify-center gap-1 rounded-lg border border-line bg-paper px-2 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-accent-line hover:bg-accent-soft hover:text-accent-ink shrink-0"
        title="Cómo funciona 42 Prep Studio (Guía rápida)"
        aria-label="Abrir guía rápida de la plataforma"
      >
        <HelpCircle size={14} className="shrink-0" />
        <span className="hidden xl:inline">Guía</span>
      </button>

      {/* Progreso global */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden sm:flex items-center gap-2">
          <div className="w-20 lg:w-24 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-zinc-800 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs text-zinc-500 whitespace-nowrap">
            <span className="font-semibold text-zinc-800">{dominados}</span>/{TOTAL_EXERCISES}
          </span>
        </div>

        {/* Racha */}
        {racha > 0 && (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200" title={`Racha de ${racha} días`}>
            <Flame size={13} className="text-orange-500" />
            <span className="text-xs font-semibold text-orange-700">{racha}</span>
          </div>
        )}
      </div>

      {/* Sincronización en la Nube */}
      {user ? (
        <div className="relative shrink-0" ref={cloudMenuRef}>
          <button
            type="button"
            onClick={() => setIsCloudMenuOpen((v) => !v)}
            className={clsx(
              'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors duration-150',
              cloudSyncStatus === 'error'
                ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                : 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100 hover:text-green-800'
            )}
            title={
              cloudSyncStatus === 'error'
                ? `Error al sincronizar: ${cloudSyncError || 'revisa permisos'}`
                : `Conectado como ${user.email || 'Invitado'}`
            }
          >
            {cloudSyncStatus === 'error' ? (
              <AlertTriangle size={13} className="text-amber-600 shrink-0" />
            ) : (
              <Cloud size={13} className={clsx('shrink-0 text-green-600', cloudSyncStatus === 'syncing' && 'animate-pulse')} />
            )}
            <span className="hidden sm:inline truncate max-w-[90px]">
              {user.email ? user.email.split('@')[0] : 'Invitado'}
            </span>
          </button>

          {isCloudMenuOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-60 rounded-xl border border-line bg-surface p-2 shadow-pop z-50 text-xs">
              <div className="px-2 py-1.5 border-b border-line mb-1.5">
                <p className="font-semibold text-ink truncate">
                  {user.email || 'Cuenta de invitado'}
                </p>
                <p className={clsx(
                  'mt-0.5 text-[11px]',
                  cloudSyncStatus === 'error' ? 'text-warn' : 'text-ink-faint'
                )}>
                  {cloudSyncStatus === 'syncing'
                    ? 'Sincronizando con Firebase…'
                    : cloudSyncStatus === 'error'
                      ? `Error de nube: ${cloudSyncError || 'sin permiso'}`
                      : 'Progreso sincronizado en la nube'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleManualSync}
                disabled={cloudSyncStatus === 'syncing'}
                className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-ink-soft hover:bg-sunk hover:text-ink transition-colors disabled:opacity-50"
              >
                <RefreshCw size={13} className={clsx(cloudSyncStatus === 'syncing' && 'animate-spin')} />
                <span>Sincronizar ahora</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  setIsCloudMenuOpen(false)
                  await logout()
                }}
                className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-err hover:bg-err-soft transition-colors"
              >
                <LogOut size={13} />
                <span>Cerrar sesión</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => setIsAuthOpen(true)}
          className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg
                     border border-zinc-200 text-zinc-500 text-xs font-medium
                     hover:bg-zinc-50 hover:text-zinc-700 transition-colors duration-150"
          title="Sincronizar progreso en la nube"
        >
          <CloudOff size={13} className="shrink-0" />
          <span className="hidden sm:inline">Nube</span>
        </button>
      )}

      {/* Install PWA */}
      {installPrompt && (
        <button
          onClick={handleInstall}
          className="hidden sm:flex shrink-0 items-center gap-1.5 px-3 py-1.5 rounded-lg
                     border border-zinc-200 text-zinc-500 text-xs font-medium
                     hover:bg-zinc-50 hover:text-zinc-700 transition-colors duration-150"
          title="Instalar como aplicación"
        >
          <Download size={13} />
          <span>Instalar</span>
        </button>
      )}

      {/* Botón aleatorio */}
      <button
        onClick={examAleatorio}
        className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                   bg-zinc-900 text-white text-xs font-medium
                   hover:bg-zinc-700 transition-colors duration-150 shrink-0"
        title="Practicar un ejercicio aleatorio"
      >
        <Shuffle size={13} />
        <span>Aleatorio</span>
      </button>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      <CommandSearch open={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </header>
  )
}
