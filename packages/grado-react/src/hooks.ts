import { useId, useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react'
import { followAnchor, type FloatingOptions, type FloatingPlacement } from '@1k5-tech-es/grado/patterns'

/** Estado controlado o no controlado: usa `value` si llega y, si no, su propio estado. */
export function useValue<T>(value: T | undefined, initial: T, change?: (value: T) => void) {
  const [inner, setInner] = useState(initial)
  return [
    value ?? inner,
    (next: T) => {
      if (value === undefined) setInner(next)
      change?.(next)
    },
  ] as const
}

/** id estable con prefijo k5-: el pasado o uno generado. */
export function useAutoId(prefix: string, id?: string) {
  const auto = useId()
  return id ?? `${prefix}-${auto.replace(/[^a-zA-Z0-9_-]/g, '')}`
}

export const present = (node: unknown) => node != null && node !== false && node !== ''

/**
 * Panel flotante en la capa superior del navegador (0.11): mientras `open`, lo sube con
 * popover="manual", lo coloca junto a `anchor()` y lo sigue con scroll y resize. Devuelve la posición
 * con la que ha quedado (null hasta medirlo) y las props del panel: popover y style. La posición es
 * estado: un nuevo pintado no la borra.
 */
export function useFloating(
  open: boolean,
  anchor: () => Element | null | undefined,
  panel: RefObject<HTMLElement | null>,
  { side, align, offset, matchWidth = false }: FloatingOptions & { matchWidth?: boolean } = {},
) {
  const [placement, setPlacement] = useState<(FloatingPlacement & { width: number }) | null>(null)
  useLayoutEffect(() => {
    const at = anchor(),
      element = panel.current
    if (!open || !at || !element) {
      setPlacement(null)
      return
    }
    return followAnchor(at, element, { side, align, offset, matchWidth }, setPlacement)
    // anchor es una función nueva en cada render y panel una ref: se leen al abrir, no hace falta repetir.
  }, [open, side, align, offset, matchWidth]) // eslint-disable-line react-hooks/exhaustive-deps
  const style: CSSProperties | undefined = placement
    ? { top: placement.y, left: placement.x, ...(matchWidth ? { width: placement.width } : null) }
    : undefined
  return { placement, panelProps: { popover: 'manual' as const, style } }
}
