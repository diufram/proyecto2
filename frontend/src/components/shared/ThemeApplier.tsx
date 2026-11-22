import { useEffect } from 'react'
import { useThemeStore } from '@/stores/themeStore'

export function ThemeApplier() {
  const tema = useThemeStore((state) => state.tema)
  const modo = useThemeStore((state) => state.modo)
  const contraste = useThemeStore((state) => state.contraste)
  const fuente = useThemeStore((state) => state.fuente)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.tema = tema
    root.dataset.contraste = contraste
    root.classList.toggle('dark', modo === 'oscuro')
    root.style.setProperty('--font-scale', String(fuente / 100))
  }, [tema, modo, contraste, fuente])

  return null
}
