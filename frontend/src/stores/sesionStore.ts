import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as sesionApi from '@/api/sesion'
import type { RegistroSolicitanteDatos } from '@/api/sesion'
import type { Usuario } from '@/types/usuario'

interface SesionState {
  usuario: Usuario | null
  iniciarSesion: (correo: string, contrasenia: string) => Promise<void>
  registrarSolicitante: (datos: RegistroSolicitanteDatos) => Promise<void>
  cerrarSesion: () => Promise<void>
  descartarSesion: () => void
}

export const useSesionStore = create<SesionState>()(
  persist(
    (set) => ({
      usuario: null,
      iniciarSesion: async (correo, contrasenia) => {
        const usuario = await sesionApi.iniciarSesion(correo, contrasenia)
        set({ usuario })
      },
      registrarSolicitante: async (datos) => {
        const usuario = await sesionApi.registrarSolicitante(datos)
        set({ usuario })
      },
      cerrarSesion: async () => {
        try {
          await sesionApi.cerrarSesion()
        } finally {
          set({ usuario: null })
        }
      },
      descartarSesion: () => set({ usuario: null }),
    }),
    { name: 'sesion-mesa-ayuda-v2' },
  ),
)

export function useUsuarioActual(): Usuario {
  const usuario = useSesionStore((state) => state.usuario)

  if (!usuario) {
    throw new Error('No hay una sesión activa.')
  }

  return usuario
}
