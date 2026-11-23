import {
  Check,
  Contrast,
  Moon,
  RotateCcw,
  Sun,
  Type,
} from 'lucide-react'
import { useThemeStore } from '@/stores/themeStore'
import type { Tema } from '@/stores/themeStore'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

const TEMAS: {
  valor: Tema
  etiqueta: string
  descripcion: string
  sidebar: string
  primario: string
  acento: string
  fondo: string
}[] = [
  {
    valor: 'ninos',
    etiqueta: 'Niños',
    descripcion: 'Colores vivos y amigables.',
    sidebar: 'bg-orange-500',
    primario: 'bg-orange-500',
    acento: 'bg-amber-300',
    fondo: 'bg-orange-50/70',
  },
  {
    valor: 'jovenes',
    etiqueta: 'Jóvenes',
    descripcion: 'Moderno y equilibrado.',
    sidebar: 'bg-blue-600',
    primario: 'bg-blue-500',
    acento: 'bg-cyan-300',
    fondo: 'bg-sky-50/70',
  },
  {
    valor: 'adultos',
    etiqueta: 'Adultos',
    descripcion: 'Sobrio y directo.',
    sidebar: 'bg-slate-700',
    primario: 'bg-slate-600',
    acento: 'bg-slate-300',
    fondo: 'bg-slate-100/70',
  },
]

export function ThemeSettings() {
  const tema = useThemeStore((state) => state.tema)
  const modo = useThemeStore((state) => state.modo)
  const contraste = useThemeStore((state) => state.contraste)
  const fuente = useThemeStore((state) => state.fuente)
  const setTema = useThemeStore((state) => state.setTema)
  const setModo = useThemeStore((state) => state.setModo)
  const setContraste = useThemeStore((state) => state.setContraste)
  const setFuente = useThemeStore((state) => state.setFuente)
  const reiniciar = useThemeStore((state) => state.reiniciar)

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div>
          <p className="text-sm font-medium">Tema</p>
          <p className="text-xs text-muted-foreground">
            Elige el estilo visual del panel.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {TEMAS.map(
            ({
              valor,
              etiqueta,
              descripcion,
              sidebar,
              primario,
              acento,
              fondo,
            }) => {
              const activo = tema === valor

              return (
                <button
                  key={valor}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => setTema(valor)}
                  className={cn(
                    'group flex flex-col gap-3 rounded-xl border p-3 text-left transition-all',
                    activo
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm',
                  )}
                >
                  <span
                    className={cn(
                      'block overflow-hidden rounded-lg border',
                      fondo,
                    )}
                  >
                    <span className="flex items-center gap-1 border-b border-black/5 bg-white/70 px-2 py-1.5">
                      <span className="size-1.5 rounded-full bg-red-400" />
                      <span className="size-1.5 rounded-full bg-amber-400" />
                      <span className="size-1.5 rounded-full bg-emerald-400" />
                    </span>
                    <span className="flex h-24">
                      <span className={cn('w-8 shrink-0', sidebar)} />
                      <span className="flex-1 space-y-1.5 p-2">
                        <span
                          className={cn('block h-2 w-2/3 rounded-full', primario)}
                        />
                        <span className="block h-1.5 w-full rounded-full bg-slate-300/80" />
                        <span className="block h-1.5 w-5/6 rounded-full bg-slate-300/80" />
                        <span className="mt-2 flex gap-1">
                          <span
                            className={cn('h-4 w-10 rounded', primario)}
                          />
                          <span
                            className={cn('h-4 w-8 rounded', acento)}
                          />
                        </span>
                      </span>
                    </span>
                  </span>

                  <span className="flex items-start justify-between gap-2">
                    <span>
                      <span className="block text-sm font-medium">
                        {etiqueta}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {descripcion}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'flex size-5 shrink-0 items-center justify-center rounded-full border',
                        activo
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border text-transparent',
                      )}
                    >
                      <Check className="size-3" />
                    </span>
                  </span>
                </button>
              )
            },
          )}
        </div>
      </section>

      <Separator />

      <section className="space-y-3">
        <div>
          <p className="text-sm font-medium">Modo</p>
          <p className="text-xs text-muted-foreground">
            Cambia entre día y noche.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={modo === 'claro'}
            onClick={() => setModo('claro')}
            className={cn(
              'flex items-center gap-3 rounded-lg border p-3 text-left transition-colors',
              modo === 'claro'
                ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                : 'hover:bg-muted/50',
            )}
          >
            <Sun className="size-5 text-muted-foreground" />
            <span>
              <span className="block text-sm font-medium">Día</span>
              <span className="block text-xs text-muted-foreground">
                Fondo claro
              </span>
            </span>
          </button>

          <button
            type="button"
            aria-pressed={modo === 'oscuro'}
            onClick={() => setModo('oscuro')}
            className={cn(
              'flex items-center gap-3 rounded-lg border p-3 text-left transition-colors',
              modo === 'oscuro'
                ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                : 'hover:bg-muted/50',
            )}
          >
            <Moon className="size-5 text-muted-foreground" />
            <span>
              <span className="block text-sm font-medium">Noche</span>
              <span className="block text-xs text-muted-foreground">
                Fondo oscuro
              </span>
            </span>
          </button>
        </div>
      </section>

      <Separator />

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <Type className="size-4 text-muted-foreground" />
              Tamaño de fuente
            </p>
            <p className="text-xs text-muted-foreground">
              Entre 90 % y 150 %.
            </p>
          </div>
          <span className="text-sm font-medium" aria-live="polite">
            {fuente} %
          </span>
        </div>

        <Slider
          id="tamano-fuente"
          min={90}
          max={150}
          step={5}
          value={[fuente]}
          aria-label="Tamaño de fuente"
          onValueChange={(valores) => setFuente(valores[0] ?? 100)}
        />

        <p className="rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
          Texto de ejemplo para previsualizar el tamaño de fuente.
        </p>
      </section>

      <Separator />

      <section className="flex items-center justify-between gap-4">
        <div>
          <Label
            htmlFor="alto-contraste"
            className="flex items-center gap-1.5"
          >
            <Contrast className="size-4 text-muted-foreground" />
            Alto contraste
          </Label>
          <p className="text-xs text-muted-foreground">
            Refuerza bordes y textos.
          </p>
        </div>
        <Switch
          id="alto-contraste"
          checked={contraste === 'alto'}
          onCheckedChange={(valor) => setContraste(valor ? 'alto' : 'normal')}
        />
      </section>

      <Separator />

      <Button variant="outline" size="sm" onClick={reiniciar}>
        <RotateCcw className="size-4" />
        Restablecer configuración
      </Button>
    </div>
  )
}
