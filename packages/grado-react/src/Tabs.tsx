'use client'
import { forwardRef, useState, type ReactNode } from 'react'
import { cx } from '@1k5-tech-es/grado/classes'
import { moveFocus } from '@1k5-tech-es/grado/patterns'
import { useAutoId, useValue } from './hooks.js'

export interface TabItem {
  value: string
  label: string
  content: ReactNode
  disabled?: boolean
  /** Número que acompaña al nombre: pendientes, sin leer (0.11). Forma parte del nombre de la pestaña. */
  count?: number | string
}
const TAB_VARIANTS = ['line', 'view']

export interface TabsProps {
  items: TabItem[]
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** line (por defecto): subrayado de 2 px en tinta, para navegar entre secciones. pill: píldoras sueltas, para filtrar. view: pastillas pequeñas para cambiar de vista una lista. */
  variant?: 'line' | 'pill' | 'view'
  /** Cada panel se monta la primera vez que se abre y luego se queda, con su estado (0.11). Por defecto, todos al principio. */
  lazy?: boolean
  className?: string
}
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { items, label, value, defaultValue, onValueChange, variant = 'line', lazy = false, className },
  ref,
) {
  const [selected, select] = useValue(value, defaultValue ?? items.find((item) => !item.disabled)?.value ?? '', onValueChange),
    id = useAutoId('k5-tabs')
  const current = items.some((item) => item.value === selected && !item.disabled) ? selected : items.find((item) => !item.disabled)?.value
  // lazy: los paneles ya abiertos. El actual se añade al pintar, sin esperar a un efecto.
  const [opened, setOpened] = useState<string[]>([])
  if (lazy && current != null && !opened.includes(current)) setOpened([...opened, current])
  return (
    <div ref={ref} className={cx('k5-tabs', variant !== 'pill' && TAB_VARIANTS.includes(variant) && `k5-tabs--${variant}`, className)}>
      <div
        className="k5-tabs__list"
        role="tablist"
        aria-label={label}
        onKeyDown={(event) => moveFocus(event, event.currentTarget, '[role="tab"]', true)}
      >
        {items.map((item, i) => (
          <button
            type="button"
            key={item.value}
            id={`${id}-tab-${i}`}
            role="tab"
            className="k5-tabs__tab"
            tabIndex={item.value === current ? 0 : -1}
            disabled={item.disabled}
            aria-selected={item.value === current}
            aria-controls={`${id}-panel-${i}`}
            onClick={() => select(item.value)}
            onFocus={() => select(item.value)}
          >
            {item.label}
            {item.count != null && item.count !== '' ? <span className="k5-tabs__count">{item.count}</span> : null}
          </button>
        ))}
      </div>
      {items.map((item, i) => (
        <div
          key={item.value}
          role="tabpanel"
          className="k5-tabs__panel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          tabIndex={0}
          hidden={item.value !== current}
        >
          {!lazy || item.value === current || opened.includes(item.value) ? item.content : null}
        </div>
      ))}
    </div>
  )
})
