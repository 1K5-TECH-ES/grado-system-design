'use client'
import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { cx, ICON_PATHS, keyShortcuts } from '@1k5-tech-es/grado/classes'
import { moveFocus, type MenuItem as MenuItemData } from '@1k5-tech-es/grado/patterns'
import { Button } from './Button.js'
import { ShortcutKeys } from './ShortcutKeys.js'
import { PathIcon } from './PathIcon.js'
import type { IconComponent } from './types.js'
import { useAutoId, useFloating, useValue } from './hooks.js'

// Opciones del menú que reciben el foco: las tres clases de opción, sin las desactivadas.
const ITEMS = '[role^="menuitem"]'
const ENABLED = '[role^="menuitem"]:not(:disabled)'

const MenuContext = /* @__PURE__ */ createContext<{ close: () => void } | null>(null)
const RadioContext = /* @__PURE__ */ createContext<{ value?: string; select: (value: string) => void } | null>(null)

/** Una opción de la lista de DropdownMenu y ContextMenu (items). También es el componente MenuItem. */
export type MenuItem = MenuItemData

export interface MenuProps {
  /** Nombre del menú. Sin trigger, también es el texto del botón que lo abre. */
  label: string
  /** Control que abre el menú: un Button, un IconButton… Recibe aria-haspopup, aria-expanded y aria-controls. */
  trigger?: ReactElement
  /** MenuItem, MenuCheckboxItem, MenuRadioGroup, MenuGroup, MenuLabel y MenuSeparator. */
  children?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Borde del disparador con el que se alinea el menú. Si no cabe, se alinea con el otro. */
  align?: 'start' | 'end'
  /** Lado por el que se abre. Si no cabe, se abre por el otro. */
  side?: 'bottom' | 'top'
  disabled?: boolean
  className?: string
  /** Clases del panel, que se suman a k5-menu__content: un ancho, un alto máximo. */
  contentClassName?: string
}

/**
 * Menú desplegable por partes, con el teclado del patrón Menu Button de la APG: flechas, Inicio,
 * Fin y una letra para saltar; Escape lo cierra y devuelve el foco al disparador; Tab sale y lo cierra.
 */
export const Menu = /* @__PURE__ */ forwardRef<HTMLDivElement, MenuProps>(function Menu(
  {
    label,
    trigger,
    children,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    align = 'end',
    side = 'bottom',
    disabled,
    className,
    contentClassName,
  },
  ref,
) {
  const [open, setOpen] = useValue(openProp, defaultOpen, onOpenChange)
  const root = useRef<HTMLDivElement>(null),
    menu = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => root.current as HTMLDivElement, [])
  const first = useRef<'first' | 'last'>('first'),
    id = useAutoId('k5-menu')
  const toggler = () => root.current?.querySelector<HTMLElement>('[aria-haspopup="menu"]')
  const close = () => {
    setOpen(false)
    toggler()?.focus()
  }
  // El menú va en la capa superior, junto al disparador: no lo recorta ningún contenedor. Si no
  // cabe por su lado o con su borde, se abre por el otro.
  const { placement, panelProps } = useFloating(open, toggler, menu, { side, align })
  const latest = useRef(setOpen)
  latest.current = setOpen
  // Abierto desde el principio: escucha los clics fuera, pero no mueve el foco.
  const mounted = useRef(false)
  useEffect(() => {
    const initial = !mounted.current
    mounted.current = true
    if (!open) return
    if (!initial) {
      const items = menu.current?.querySelectorAll<HTMLElement>(ENABLED)
      if (items?.length) items[first.current === 'last' ? items.length - 1 : 0].focus({ preventScroll: true })
    }
    const outside = (event: globalThis.PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) latest.current(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  const triggerProps = {
    'aria-haspopup': 'menu' as const,
    'aria-expanded': open,
    'aria-controls': open ? id : undefined,
  }
  const toggle = () => {
    first.current = 'first'
    setOpen(!open)
  }
  // Flecha abajo abre en la primera opción; flecha arriba, en la última.
  const arrows = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    first.current = event.key === 'ArrowUp' ? 'last' : 'first'
    setOpen(true)
  }
  type TriggerProps = { onClick?: (event: MouseEvent<HTMLElement>) => void; onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void }
  const control = isValidElement<TriggerProps>(trigger) ? (
    cloneElement(trigger, {
      ...triggerProps,
      ...(disabled ? { disabled: true } : null),
      onClick: (event: MouseEvent<HTMLElement>) => {
        trigger.props.onClick?.(event)
        if (!event.defaultPrevented) toggle()
      },
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        trigger.props.onKeyDown?.(event)
        if (!event.defaultPrevented) arrows(event)
      },
    } as Record<string, unknown>)
  ) : (
    <Button variant="secondary" disabled={disabled} {...triggerProps} onClick={toggle} onKeyDown={arrows}>
      {label}
      <PathIcon paths={ICON_PATHS.chevronDown} className="k5-menu__chevron" />
    </Button>
  )
  return (
    <div
      className={cx('k5-menu', className)}
      ref={root}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      {control}
      {open && (
        <div
          ref={menu}
          className={cx('k5-menu__content', (placement?.align ?? align) === 'start' && 'k5-menu__content--start', contentClassName)}
          {...panelProps}
          role="menu"
          aria-label={label}
          id={id}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              // Solo cierra el menú: un diálogo o un panel de debajo sigue abierto.
              event.preventDefault()
              event.stopPropagation()
              close()
            } else moveFocus(event, event.currentTarget, ITEMS)
          }}
        >
          <MenuContext.Provider value={{ close }}>{children}</MenuContext.Provider>
        </div>
      )}
    </div>
  )
})

// Lo que comparten las tres clases de opción: fuera del orden de Tab (el menú mueve el foco con las
// flechas), el puntero las enfoca al pasar y, al elegir, el menú se cierra salvo con keepOpen.
function useOption(disabled: boolean | undefined, keepOpen: boolean | undefined) {
  const menu = useContext(MenuContext)
  return {
    props: {
      type: 'button' as const,
      tabIndex: -1,
      disabled,
      onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
        if (!disabled) event.currentTarget.focus()
      },
    },
    choose: (act: () => void) => {
      if (!keepOpen) menu?.close()
      act()
    },
    // Casillas y opciones únicas (APG): Espacio cambia la marca sin cerrar el menú; Enter, o el clic,
    // la cambia y lo cierra. Se cancela también al soltar: en Firefox es ahí donde Espacio hace clic.
    space: (act: () => void) => ({
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key !== ' ') return
        event.preventDefault()
        if (!disabled) act()
      },
      onKeyUp: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === ' ') event.preventDefault()
      },
    }),
  }
}

interface OptionProps {
  children?: ReactNode
  /** Icono delante del texto: uno de Lucide u otro componente SVG. */
  icon?: IconComponent
  disabled?: boolean
  /** Elegirla no cierra el menú. */
  keepOpen?: boolean
  className?: string
}

export interface MenuItemProps extends OptionProps {
  /** Acción destructiva, en rojo. */
  danger?: boolean
  /** Atajo de la opción: ['⌘', 'D']. Se pinta a la derecha y se anuncia con aria-keyshortcuts; la app escucha la tecla. */
  shortcut?: string[]
  onSelect?: () => void
}

/** Una acción del menú. Al elegirla, el menú se cierra, el foco vuelve al disparador y llega onSelect. */
export const MenuItem = /* @__PURE__ */ forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem(
  { children, icon: Icon, disabled, keepOpen, danger, shortcut, onSelect, className },
  ref,
) {
  const option = useOption(disabled, keepOpen)
  return (
    <button
      ref={ref}
      {...option.props}
      role="menuitem"
      className={cx('k5-menu__item', danger && 'k5-menu__item--danger', className)}
      aria-keyshortcuts={shortcut?.length ? keyShortcuts(shortcut) : undefined}
      onClick={() => option.choose(() => onSelect?.())}
    >
      {Icon ? <Icon aria-hidden="true" /> : null}
      {children}
      {shortcut?.length ? <ShortcutKeys keys={shortcut} className="k5-menu__shortcut" /> : null}
    </button>
  )
})

export interface MenuCheckboxItemProps extends OptionProps {
  checked: boolean
  onCheckedChange?: (checked: boolean) => void
}

/** Opción que se marca y se desmarca (mostrar archivadas, columnas visibles). Lleva la marca a la izquierda. */
export const MenuCheckboxItem = /* @__PURE__ */ forwardRef<HTMLButtonElement, MenuCheckboxItemProps>(function MenuCheckboxItem(
  { children, icon: Icon, disabled, keepOpen, checked, onCheckedChange, className },
  ref,
) {
  const option = useOption(disabled, keepOpen)
  return (
    <button
      ref={ref}
      {...option.props}
      role="menuitemcheckbox"
      aria-checked={checked}
      className={cx('k5-menu__item', className)}
      {...option.space(() => onCheckedChange?.(!checked))}
      onClick={() => option.choose(() => onCheckedChange?.(!checked))}
    >
      <span className="k5-menu__indicator" aria-hidden="true">
        {checked ? <PathIcon paths={ICON_PATHS.check} /> : null}
      </span>
      {Icon ? <Icon aria-hidden="true" /> : null}
      {children}
    </button>
  )
})

export interface MenuGroupProps {
  /** Título del grupo: se ve encima de sus opciones y le da nombre accesible. */
  label?: string
  children?: ReactNode
  className?: string
}

/** Opciones relacionadas, con su título. Un lector de pantalla anuncia el título al entrar en el grupo. */
export const MenuGroup = /* @__PURE__ */ forwardRef<HTMLDivElement, MenuGroupProps>(function MenuGroup(
  { label, children, className },
  ref,
) {
  const id = useAutoId('k5-menu-group')
  return (
    <div ref={ref} role="group" aria-labelledby={label ? id : undefined} className={className}>
      {label ? <MenuLabel id={id}>{label}</MenuLabel> : null}
      {children}
    </div>
  )
})

export interface MenuRadioGroupProps extends MenuGroupProps {
  value?: string
  onValueChange?: (value: string) => void
}

/** Grupo de MenuRadioItem del que solo una está marcada (orden, vista, idioma). */
export const MenuRadioGroup = /* @__PURE__ */ forwardRef<HTMLDivElement, MenuRadioGroupProps>(function MenuRadioGroup(
  { value, onValueChange, ...group },
  ref,
) {
  return (
    <RadioContext.Provider value={{ value, select: (next) => onValueChange?.(next) }}>
      <MenuGroup ref={ref} {...group} />
    </RadioContext.Provider>
  )
})

export interface MenuRadioItemProps extends OptionProps {
  value: string
}

/** Una opción de un MenuRadioGroup. La marcada lleva un punto a la izquierda. */
export const MenuRadioItem = /* @__PURE__ */ forwardRef<HTMLButtonElement, MenuRadioItemProps>(function MenuRadioItem(
  { children, icon: Icon, disabled, keepOpen, value, className },
  ref,
) {
  const option = useOption(disabled, keepOpen)
  const group = useContext(RadioContext)
  const checked = group?.value === value
  const check = () => {
    if (!checked) group?.select(value)
  }
  return (
    <button
      ref={ref}
      {...option.props}
      role="menuitemradio"
      aria-checked={checked}
      className={cx('k5-menu__item', className)}
      {...option.space(check)}
      onClick={() => option.choose(check)}
    >
      <span className="k5-menu__indicator" aria-hidden="true">
        {checked ? <span className="k5-menu__dot" /> : null}
      </span>
      {Icon ? <Icon aria-hidden="true" /> : null}
      {children}
    </button>
  )
})

export interface MenuLabelProps {
  children?: ReactNode
  id?: string
  className?: string
}

/**
 * Título visual dentro del menú. Suelto, un lector de pantalla no lo anuncia: para que se oiga con
 * sus opciones, usa el label de MenuGroup o de MenuRadioGroup.
 */
export const MenuLabel = /* @__PURE__ */ forwardRef<HTMLDivElement, MenuLabelProps>(function MenuLabel({ children, id, className }, ref) {
  return (
    <div ref={ref} id={id} role="presentation" className={cx('k5-menu__label', className)}>
      {children}
    </div>
  )
})

/** Línea entre grupos de opciones. */
export const MenuSeparator = /* @__PURE__ */ forwardRef<HTMLDivElement, { className?: string }>(function MenuSeparator({ className }, ref) {
  return <div ref={ref} role="separator" className={cx('k5-menu__separator', className)} />
})
