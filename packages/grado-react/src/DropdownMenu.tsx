'use client'
import { forwardRef } from 'react'
import { Menu, MenuItem, MenuSeparator } from './Menu.js'

export interface DropdownMenuProps {
  label: string
  items: MenuItem[]
  onAction?: (id: string) => void
  disabled?: boolean
  align?: 'start' | 'end'
  className?: string
}

/**
 * Atajo de Menu para una lista de acciones: un botón con su texto y una opción por item. Para
 * iconos, casillas, opciones únicas o un disparador propio, usa Menu y sus partes.
 */
export const DropdownMenu = forwardRef<HTMLDivElement, DropdownMenuProps>(function DropdownMenu(
  { label, items, onAction, disabled, align = 'end', className },
  ref,
) {
  return (
    <Menu ref={ref} label={label} disabled={disabled} align={align} className={className}>
      {items.map((item) => (
        <div role="none" key={item.id}>
          {item.separator && <MenuSeparator />}
          <MenuItem disabled={item.disabled} danger={item.danger} shortcut={item.shortcut} onSelect={() => onAction?.(item.id)}>
            {item.label}
          </MenuItem>
        </div>
      ))}
    </Menu>
  )
})
