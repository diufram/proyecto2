import { useEffect, useRef } from 'react'
import { guardarConfiguracion, obtenerConfiguracion } from '@/api/configuracion'
import { useSesionStore } from '@/stores/sesionStore'
import { useThemeStore } from '@/stores/themeStore'

export function SincronizarConfiguracion() {
  const usuario = useSesionStore((state) => state.usuario)
  const tema = useThemeStore((state) => state.tema)
  const modo = useThemeStore((state) => state.modo)
  const contraste = useThemeStore((state) => state.contraste)
  const fuente = useThemeStore((state) => state.fuente)
  const cargado = useRef(false)

  useEffect(() => {
    if (!usuario) {
      cargado.current = false
      return
    }

    let activo = true

    obtenerConfiguracion()
      .then((configuracion) => {
        if (!activo) {
          return
        }

        const estado = useThemeStore.getState()
        estado.setTema(configuracion.tema)
        estado.setModo(configuracion.modo)
        estado.setContraste(configuracion.contraste)
        estado.setFuente(configuracion.tamano_fuente)
        cargado.current = true
      })
      .catch(() => {
        cargado.current = true
      })

    return () => {
      activo = false
    }
  }, [usuario])

  useEffect(() => {
    if (!usuario || !cargado.current) {
      return
    }

    const temporizador = setTimeout(() => {
      void guardarConfiguracion({
        tema,
        modo,
        contraste,
        tamano_fuente: fuente,
      }).catch(() => undefined)
    }, 600)

    return () => clearTimeout(temporizador)
  }, [usuario, tema, modo, contraste, fuente])

  return null
}
