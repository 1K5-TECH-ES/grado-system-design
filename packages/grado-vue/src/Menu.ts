import {
  cloneVNode,
  defineComponent,
  h,
  inject,
  isVNode,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  watch,
  type Component,
  type InjectionKey,
  type PropType,
  type VNode,
} from 'vue'
import { cx, ICON_PATHS, keyShortcuts } from '@1k5-tech-es/grado/classes'
import { moveFocus, type MenuItem as MenuItemData } from '@1k5-tech-es/grado/patterns'
import { Button } from './Button.js'
import { shortcutKeys } from './ShortcutKeys.js'
import { pathIcon } from './PathIcon.js'
import { autoId, booleanOptional, model, useFloating } from './helpers.js'

// Opciones del menú que reciben el foco: las tres clases de opción, sin las desactivadas.
const ITEMS = '[role^="menuitem"]'
const ENABLED = '[role^="menuitem"]:not(:disabled)'

const MENU: InjectionKey<{ close: () => void }> = /* @__PURE__ */ Symbol('k5-menu')
const RADIO: InjectionKey<{ value: () => string | undefined; select: (value: string) => void }> = /* @__PURE__ */ Symbol('k5-menu-radio')

/** Una opción de la lista de DropdownMenu y ContextMenu (items). También es el componente MenuItem. */
export type MenuItem = MenuItemData

/**
 * Menú desplegable por partes, con el teclado del patrón Menu Button de la APG: flechas, Inicio,
 * Fin y una letra para saltar; Escape lo cierra y devuelve el foco al disparador; Tab sale y lo cierra.
 * Slots: #trigger (el control que lo abre: recibe aria-haspopup, aria-expanded y aria-controls) y el
 * slot por defecto: MenuItem, MenuCheckboxItem, MenuRadioGroup, MenuGroup, MenuLabel y MenuSeparator.
 */
export const Menu = /* @__PURE__ */ defineComponent({
  name: 'K5Menu',
  props: {
    /** Nombre del menú. Sin #trigger, también es el texto del botón que lo abre. */
    label: { type: String, required: true },
    open: booleanOptional,
    defaultOpen: Boolean,
    /** Borde del disparador con el que se alinea el menú. Si no cabe, se alinea con el otro. */
    align: { type: String as PropType<'start' | 'end'>, default: 'end' },
    /** Lado por el que se abre. Si no cabe, se abre por el otro. */
    side: { type: String as PropType<'bottom' | 'top'>, default: 'bottom' },
    disabled: Boolean,
    /** Clases del panel, que se suman a k5-menu__content: un ancho, un alto máximo. */
    contentClass: String,
  },
  emits: ['update:open'],
  setup(props, { emit, slots }) {
    const [open, setOpen] = model(
      () => props.open,
      props.defaultOpen,
      (value) => emit('update:open', value),
    )
    const root = ref<HTMLElement>(),
      menu = ref<HTMLElement>(),
      id = autoId('k5-menu')
    let first = 'first'
    const toggler = () => root.value?.querySelector<HTMLElement>('[aria-haspopup="menu"]')
    const close = () => {
      setOpen(false)
      toggler()?.focus()
    }
    provide(MENU, { close })
    // El menú va en la capa superior, junto al disparador: no lo recorta ningún contenedor. Si no
    // cabe por su lado o con su borde, se abre por el otro.
    const { placement, panelProps } = useFloating(
      () => open.value,
      toggler,
      menu,
      () => ({ side: props.side, align: props.align }),
    )
    const outside = (event: PointerEvent) => {
      if (!root.value?.contains(event.target as Node)) setOpen(false)
    }
    watch(
      open,
      (value) => {
        if (value) {
          const items = menu.value?.querySelectorAll<HTMLElement>(ENABLED)
          if (items?.length) items[first === 'last' ? items.length - 1 : 0].focus({ preventScroll: true })
          document.addEventListener('pointerdown', outside)
        } else document.removeEventListener('pointerdown', outside)
      },
      { flush: 'post' },
    )
    // Abierto desde el principio: escucha los clics fuera, pero no mueve el foco.
    onMounted(() => {
      if (open.value) document.addEventListener('pointerdown', outside)
    })
    onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))

    const toggle = () => {
      first = 'first'
      setOpen(!open.value)
    }
    // Flecha abajo abre en la primera opción; flecha arriba, en la última.
    const arrows = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      event.preventDefault()
      first = event.key === 'ArrowUp' ? 'last' : 'first'
      setOpen(true)
    }
    return () => {
      const triggerProps = {
        'aria-haspopup': 'menu',
        'aria-expanded': open.value,
        'aria-controls': open.value ? id : undefined,
      }
      const given = slots.trigger?.().find((node): node is VNode => isVNode(node) && typeof node.type !== 'symbol')
      const control = given
        ? cloneVNode(
            given,
            {
              ...triggerProps,
              ...(props.disabled ? { disabled: true } : null),
              onClick: (event: MouseEvent) => {
                if (!event.defaultPrevented) toggle()
              },
              onKeydown: (event: KeyboardEvent) => {
                if (!event.defaultPrevented) arrows(event)
              },
            },
            true,
          )
        : h(
            Button,
            { variant: 'secondary', disabled: props.disabled, ...triggerProps, onClick: toggle, onKeydown: arrows },
            { default: () => [props.label, pathIcon(ICON_PATHS.chevronDown, 'k5-menu__chevron')] },
          )
      return h(
        'div',
        {
          ref: root,
          class: 'k5-menu',
          onFocusout: (event: FocusEvent) => {
            if (open.value && !root.value?.contains(event.relatedTarget as Node)) setOpen(false)
          },
        },
        [
          control,
          open.value
            ? h(
                'div',
                {
                  ref: menu,
                  class: cx(
                    'k5-menu__content',
                    (placement.value?.align ?? props.align) === 'start' && 'k5-menu__content--start',
                    props.contentClass,
                  ),
                  ...panelProps.value,
                  role: 'menu',
                  'aria-label': props.label,
                  id,
                  onKeydown: (event: KeyboardEvent) => {
                    if (event.key === 'Escape') {
                      // Solo cierra el menú: un diálogo o un panel de debajo sigue abierto.
                      event.preventDefault()
                      event.stopPropagation()
                      close()
                    } else moveFocus(event, event.currentTarget as HTMLElement, ITEMS)
                  },
                },
                slots.default?.(),
              )
            : null,
        ],
      )
    }
  },
})

// Lo que comparten las tres clases de opción: fuera del orden de Tab (el menú mueve el foco con las
// flechas), el puntero las enfoca al pasar y, al elegir, el menú se cierra salvo con keepOpen. Sus
// props (icon, disabled, keepOpen) se repiten en cada una a propósito: con un objeto común
// desplegado (...), el bundler no puede quitar las partes que la app no usa.
function useOption() {
  const menu = inject(MENU, null)
  return {
    attrs: (disabled: boolean) => ({
      type: 'button',
      tabindex: -1,
      disabled,
      onPointermove: (event: PointerEvent) => {
        if (!disabled) (event.currentTarget as HTMLElement).focus()
      },
    }),
    choose: (keepOpen: boolean, act: () => void) => {
      if (!keepOpen) menu?.close()
      act()
    },
    // Casillas y opciones únicas (APG): Espacio cambia la marca sin cerrar el menú; Enter, o el clic,
    // la cambia y lo cierra. Se cancela también al soltar: en Firefox es ahí donde Espacio hace clic.
    space: (disabled: boolean, act: () => void) => ({
      onKeydown: (event: KeyboardEvent) => {
        if (event.key !== ' ') return
        event.preventDefault()
        if (!disabled) act()
      },
      onKeyup: (event: KeyboardEvent) => {
        if (event.key === ' ') event.preventDefault()
      },
    }),
  }
}
const iconOf = (icon: Component | undefined) => (icon ? h(icon, { 'aria-hidden': 'true' }) : null)

/** Una acción del menú. Al elegirla, el menú se cierra, el foco vuelve al disparador y llega @select. */
export const MenuItem = /* @__PURE__ */ defineComponent({
  name: 'K5MenuItem',
  props: {
    /** Icono delante del texto: uno de Lucide u otro componente SVG. */
    icon: [Object, Function] as PropType<Component>,
    disabled: Boolean,
    /** Elegirla no cierra el menú. */
    keepOpen: Boolean,
    /** Acción destructiva, en rojo. */
    danger: Boolean,
    /** Atajo de la opción: ['⌘', 'D']. Se pinta a la derecha y se anuncia con aria-keyshortcuts; la app escucha la tecla. */
    shortcut: Array as PropType<string[]>,
  },
  emits: ['select'],
  setup(props, { emit, slots }) {
    const option = useOption()
    return () =>
      h(
        'button',
        {
          ...option.attrs(props.disabled),
          role: 'menuitem',
          class: cx('k5-menu__item', props.danger && 'k5-menu__item--danger'),
          'aria-keyshortcuts': props.shortcut?.length ? keyShortcuts(props.shortcut) : undefined,
          onClick: () => option.choose(props.keepOpen, () => emit('select')),
        },
        [iconOf(props.icon), slots.default?.(), props.shortcut?.length ? shortcutKeys(props.shortcut, 'k5-menu__shortcut') : null],
      )
  },
})

/** Opción que se marca y se desmarca (mostrar archivadas, columnas visibles), con v-model. Lleva la marca a la izquierda. */
export const MenuCheckboxItem = /* @__PURE__ */ defineComponent({
  name: 'K5MenuCheckboxItem',
  props: {
    /** Icono delante del texto: uno de Lucide u otro componente SVG. */
    icon: [Object, Function] as PropType<Component>,
    disabled: Boolean,
    /** Elegirla no cierra el menú. */
    keepOpen: Boolean,
    modelValue: { type: Boolean, required: true },
  },
  emits: ['update:modelValue'],
  setup(props, { emit, slots }) {
    const option = useOption()
    return () =>
      h(
        'button',
        {
          ...option.attrs(props.disabled),
          role: 'menuitemcheckbox',
          'aria-checked': props.modelValue,
          class: 'k5-menu__item',
          ...option.space(props.disabled, () => emit('update:modelValue', !props.modelValue)),
          onClick: () => option.choose(props.keepOpen, () => emit('update:modelValue', !props.modelValue)),
        },
        [
          h('span', { class: 'k5-menu__indicator', 'aria-hidden': 'true' }, props.modelValue ? [pathIcon(ICON_PATHS.check)] : []),
          iconOf(props.icon),
          slots.default?.(),
        ],
      )
  },
})

/** Título visual dentro del menú. Suelto, un lector de pantalla no lo anuncia: para eso, el label de MenuGroup o de MenuRadioGroup. */
export const MenuLabel = /* @__PURE__ */ defineComponent({
  name: 'K5MenuLabel',
  props: { id: String },
  setup(props, { slots }) {
    return () => h('div', { id: props.id, role: 'presentation', class: 'k5-menu__label' }, slots.default?.())
  },
})

function group(label: string | undefined, id: string, children: VNode[] | undefined) {
  return h('div', { role: 'group', 'aria-labelledby': label ? id : undefined }, [
    label ? h(MenuLabel, { id }, () => label) : null,
    ...(children ?? []),
  ])
}

/** Opciones relacionadas, con su título. Un lector de pantalla anuncia el título al entrar en el grupo. */
export const MenuGroup = /* @__PURE__ */ defineComponent({
  name: 'K5MenuGroup',
  props: {
    /** Título del grupo: se ve encima de sus opciones y le da nombre accesible. */
    label: String,
  },
  setup(props, { slots }) {
    const id = autoId('k5-menu-group')
    return () => group(props.label, id, slots.default?.())
  },
})

/** Grupo de MenuRadioItem del que solo una está marcada (orden, vista, idioma), con v-model. */
export const MenuRadioGroup = /* @__PURE__ */ defineComponent({
  name: 'K5MenuRadioGroup',
  props: {
    /** Título del grupo: se ve encima de sus opciones y le da nombre accesible. */
    label: String,
    modelValue: String,
  },
  emits: ['update:modelValue'],
  setup(props, { emit, slots }) {
    const id = autoId('k5-menu-group')
    provide(RADIO, { value: () => props.modelValue, select: (value) => emit('update:modelValue', value) })
    return () => group(props.label, id, slots.default?.())
  },
})

/** Una opción de un MenuRadioGroup. La marcada lleva un punto a la izquierda. */
export const MenuRadioItem = /* @__PURE__ */ defineComponent({
  name: 'K5MenuRadioItem',
  props: {
    /** Icono delante del texto: uno de Lucide u otro componente SVG. */
    icon: [Object, Function] as PropType<Component>,
    disabled: Boolean,
    /** Elegirla no cierra el menú. */
    keepOpen: Boolean,
    value: { type: String, required: true },
  },
  setup(props, { slots }) {
    const option = useOption()
    const radio = inject(RADIO, null)
    return () => {
      const checked = radio?.value() === props.value
      const check = () => {
        if (!checked) radio?.select(props.value)
      }
      return h(
        'button',
        {
          ...option.attrs(props.disabled),
          role: 'menuitemradio',
          'aria-checked': checked,
          class: 'k5-menu__item',
          ...option.space(props.disabled, check),
          onClick: () => option.choose(props.keepOpen, check),
        },
        [
          h('span', { class: 'k5-menu__indicator', 'aria-hidden': 'true' }, checked ? [h('span', { class: 'k5-menu__dot' })] : []),
          iconOf(props.icon),
          slots.default?.(),
        ],
      )
    }
  },
})

/** Línea entre grupos de opciones. */
export const MenuSeparator = /* @__PURE__ */ defineComponent({
  name: 'K5MenuSeparator',
  setup() {
    return () => h('div', { role: 'separator', class: 'k5-menu__separator' })
  },
})
