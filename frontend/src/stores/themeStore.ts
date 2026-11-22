import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Tema = 'ninos' | 'jovenes' | 'adultos'
export type Modo = 'claro' | 'oscuro'
export type Contraste = 'normal' | 'alto'

interface ThemeState {
  tema: Tema
  modo: Modo
  contraste: Contraste
  fuente: number
  setTema: (tema: Tema) => void
  setModo: (modo: Modo) => void
  setContraste: (contraste: Contraste) => void
  setFuente: (fuente: number) => void
  reiniciar: () => void
}

const INICIAL = {
  tema: 'jovenes' as Tema,
  modo: 'claro' as Modo,
  contraste: 'normal' as Contraste,
  fuente: 100,
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      ...INICIAL,
      setTema: (tema) => set({ tema }),
      setModo: (modo) => set({ modo }),
      setContraste: (contraste) => set({ contraste }),
      setFuente: (fuente) =>
        set({ fuente: Math.min(150, Math.max(90, fuente)) }),
      reiniciar: () => set(INICIAL),
    }),
    {
      name: 'tema-mesa-ayuda',
      partialize: (state) => ({
        tema: state.tema,
        modo: state.modo,
        contraste: state.contraste,
        fuente: state.fuente,
      }),
    },
  ),
)
