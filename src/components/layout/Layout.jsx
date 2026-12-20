import { lazy, Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from './Sidebar'
import Header from './Header'
import TutorFab from '@/components/chat/TutorFab'
import ProjectOnboardingTour from '@/components/onboarding/ProjectOnboardingTour'
import DonationReturnBanner from '@/components/community/DonationReturnBanner'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useUiModalsStore } from '@/store/uiModalsStore'

const SupportModal = lazy(() => import('@/components/community/SupportModal'))
const SuggestionsModal = lazy(() => import('@/components/community/SuggestionsModal'))

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const isOnline = useOnlineStatus()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [donationStatus, setDonationStatus] = useState(null)

  const supportOpen = useUiModalsStore((s) => s.supportOpen)
  const closeSupport = useUiModalsStore((s) => s.closeSupport)
  const suggestionsOpen = useUiModalsStore((s) => s.suggestionsOpen)
  const closeSuggestions = useUiModalsStore((s) => s.closeSuggestions)

  // Detecta retorno desde Stripe Checkout (`?donacion=gracias` o `?donacion=cancelada`)
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const status = params.get('donacion')
    if (status === 'gracias' || status === 'cancelada') {
      if (status === 'gracias') setDonationStatus('gracias')
      params.delete('donacion')
      const cleanSearch = params.toString()
      navigate(
        { pathname: location.pathname, search: cleanSearch ? `?${cleanSearch}` : '' },
        { replace: true }
      )
    }
  }, [location.pathname, location.search, navigate])

  return (
    <div className="flex h-[100dvh] w-full max-w-[100vw] bg-paper overflow-hidden">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 w-full overflow-hidden">
        <Header onToggleMobileMenu={() => setMobileMenuOpen((o) => !o)} />

        {/* ── Banner sutil de agradecimiento tras donación Stripe ── */}
        <AnimatePresence>
          {donationStatus === 'gracias' && (
            <DonationReturnBanner
              status={donationStatus}
              onDismiss={() => setDonationStatus(null)}
            />
          )}
        </AnimatePresence>

        {/* ── Offline banner ── */}
        <AnimatePresence>
          {!isOnline && (
            <motion.div
              key="offline-banner"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="shrink-0 overflow-hidden"
            >
              <div className="flex items-center justify-center gap-2 px-4 py-2
                              bg-amber-50 border-b border-amber-200
                              text-xs font-medium text-amber-700">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                Modo offline — todo el contenido disponible
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* `pb-24`: el boton del tutor es `fixed` y flota sobre el contenido.
            `overflow-x-hidden`: garantiza cero scroll horizontal en móvil. */}
        <main className="flex-1 min-w-0 w-full overflow-y-auto overflow-x-hidden pb-24 sm:pb-20">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="min-h-full min-w-0 w-full pb-6 md:pb-0"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <TutorFab />
      <ProjectOnboardingTour
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      <Suspense fallback={null}>
        {supportOpen && <SupportModal open={supportOpen} onClose={closeSupport} />}
        {suggestionsOpen && <SuggestionsModal open={suggestionsOpen} onClose={closeSuggestions} />}
      </Suspense>
    </div>
  )
}
