import { create } from 'zustand'

export const ONBOARDING_STORAGE_KEY = '42prep-onboarding-v1'

export function isOnboardingDone() {
  if (typeof localStorage === 'undefined') return true
  try {
    return localStorage.getItem(ONBOARDING_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function markOnboardingDone() {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, '1')
  } catch {
    /* ignore */
  }
}

/**
 * Estado ligero en memoria para abrir/cerrar modales globales
 * (Apoyar proyecto, Sugerencias y Tutorial inicial) desde cualquier vista.
 */
export const useUiModalsStore = create((set) => ({
  supportOpen: false,
  suggestionsOpen: false,
  onboardingOpen: !isOnboardingDone(),

  openSupport: () => set({ supportOpen: true, suggestionsOpen: false }),
  closeSupport: () => set({ supportOpen: false }),

  openSuggestions: () => set({ suggestionsOpen: true, supportOpen: false }),
  closeSuggestions: () => set({ suggestionsOpen: false }),

  openOnboarding: () => set({ onboardingOpen: true }),
  closeOnboarding: () => {
    markOnboardingDone()
    set({ onboardingOpen: false })
  },
}))
