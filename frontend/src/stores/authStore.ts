import { create } from 'zustand'
import * as authApi from '@/api/auth'
import type { RegistroSolicitanteDatos } from '@/api/auth'
import type { Usuario } from '@/types/usuario'

interface AuthState {
  usuario: Usuario | null
  cargando: boolean
  iniciarSesion: (correo: string, contrasenia: string) => Promise<void>
  registrarSolicitante: (datos: RegistroSolicitanteDatos) => Promise<void>
  cerrarSesion: () => Promise<void>
  cargarSesion: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({  usuario: null,
  cargando: true,
  iniciarSesion: async (correo, contrasenia) => {
    const usuario = await authApi.iniciarSesion(correo, contrasenia)
    set({ usuario })
  },
  registrarSolicitante: async (datos) => {
    const usuario = await authApi.registrarSolicitante(datos)
    set({ usuario })
  },
  cerrarSesion: async () => {
    try {
      await authApi.cerrarSesion()
    } finally {
      set({ usuario: null })
    }
  },
  cargarSesion: async () => {
    try {
      const usuario = await authApi.obtenerSesion()
      set({ usuario })
    } catch {
      set({ usuario: null })
    } finally {
      set({ cargando: false })
    }
  },
}))

export function useUsuarioActual(): Usuario {
  const usuario = useAuthStore((state) => state.usuario)

  if (!usuario) {
    throw new Error('No hay una sesión activa.')
  }

  return usuario
}
