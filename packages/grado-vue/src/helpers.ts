import { computed, onBeforeUnmount, onMounted, shallowRef, useId, watch, type Ref } from 'vue'
import { followAnchor, type FloatingOptions, type FloatingPlacement } from '@1k5-tech-es/grado/patterns'

/** v-model controlado o no: usa la prop si llega y, si no, su propio estado. */
export function model<T>(read: () => T | undefined, initial: T, change: (value: T) => void) {
  const inner = shallowRef(initial)
  return [
    computed(() => read() ?? inner.value),
    (next: T) => {
      if (read() === undefined) inner.value = next
      change(next)
    },
  ] as const
}

/**
 * id estable con prefijo k5-. Llámalo dentro de setup(). Vue 3.5.0 tipa useId() como
 * string | undefined (undefined solo fuera de setup); desde 3.5.1, string.
 */
export const autoId = (prefix: string) => `${prefix}-${(useId() ?? '').replace(/[^a-zA-Z0-9_-]/g, '')}`

/** Booleano que distingue «no pasado» (undefined) de false. */
export const booleanOptional = { type: Boolean, default: undefined }

/**
 * Panel flotante en la capa superior del navegador (0.11): mientras `open()`, lo sube con
 * popover="manual", lo coloca junto a `anchor()` y lo sigue con scroll y resize. Devuelve la posición
 * con la que ha quedado (null hasta medirlo) y las props del panel: popover y style. La posición es
 * estado, no una escritura en el.style: un nuevo pintado no la borra (context-menu-1).
 */
export function useFloating(
  open: () => boolean,
  anchor: () => Element | null | undefined,
  panel: Ref<HTMLElement | undefined>,
  options: () => FloatingOptions & { matchWidth?: boolean } = () => ({}),
) {
  const placement = shallowRef<(FloatingPlacement & { width: number }) | null>(null)
  let stop: (() => void) | undefined
  const start = () => {
    stop?.()
    stop = undefined
    const at = anchor(),
      element = panel.value
    if (!open() || !at || !element) {
      placement.value = null
      return
    }
    stop = followAnchor(at, element, options(), (next) => (placement.value = next))
  }
  watch([open, () => options().side, () => options().align, () => options().offset], start, { flush: 'post' })
  onMounted(start)
  onBeforeUnmount(() => stop?.())
  const panelProps = computed(() => {
    const at = placement.value
    const width = at && options().matchWidth ? `${at.width}px` : undefined
    // Sin posición todavía (en el servidor, o antes de medirlo), sin style: el mismo HTML que React.
    return at ? { popover: 'manual', style: { top: `${at.y}px`, left: `${at.x}px`, width } } : { popover: 'manual' }
  })
  return { placement, panelProps }
}
