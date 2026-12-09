import { defineComponent, h, nextTick, onBeforeUnmount, ref, watch, type PropType } from 'vue'
import { cx, keyShortcuts } from '@1k5-tech-es/grado/classes'
import { menuPosition, moveFocus, raisePanel, type MenuItem } from '@1k5-tech-es/grado/patterns'
import { shortcutKeys } from './ShortcutKeys.js'
import { useGrado } from './Locale.js'
import { autoId } from './helpers.js'

type Point = { x: number; y: number }

/** ¿Pide el teclado el menú contextual? Mayúsculas + F10 o la tecla de menú. */
const wantsMenu = (event: KeyboardEvent) => event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')

/**
 * Menú contextual sobre una zona, con el mismo teclado y aspecto que DropdownMenu.
 * Slot por defecto: la zona. Clic derecho, Mayúsculas + F10 o la tecla de menú abren el menú.
 */
export const ContextMenu = defineComponent({
  name: 'K5ContextMenu',
  props: {
    items: { type: Array as PropType<MenuItem[]>, required: true },
    /** Nombre de la zona y del menú para lectores de pantalla. Por defecto, «Acciones» en el menú. */
    label: String,
    /** Deja el menú del navegador. */
    disabled: Boolean,
    /**
     * La zona es una parada de Tab (0.11). false cuando lo de dentro ya recibe el foco (un lienzo, una
     * tabla): Mayúsculas + F10 desde el hijo enfocado abre el menú igual. Con disabled, nunca lo es.
     */
    focusable: { type: Boolean, default: true },
  },
  emits: ['action'],
  setup(props, { emit, slots }) {
    const t = useGrado()
    // point es donde se pidió el menú; at, dónde queda tras medirlo para que quepa en la ventana.
    // La posición va en el estado y no en el style del elemento: si no, un nuevo pintado la borraría.
    const point = ref<Point | null>(null),
      at = ref<Point | null>(null),
      zone = ref<HTMLElement>(),
      menu = ref<HTMLElement>(),
      id = autoId('k5-context-menu')
    let back: HTMLElement | null = null,
      byKeyboard = 0
    const show = (next: Point) => {
      const active = document.activeElement as HTMLElement | null
      // Al cerrar, el foco vuelve a lo que lo tenía dentro de la zona; si no, a la zona o, si no es
      // enfocable, adonde estaba.
      back = active && zone.value?.contains(active) ? active : props.focusable ? (zone.value ?? null) : active
      point.value = next
    }
    const close = (restore: boolean) => {
      point.value = null
      if (restore) (back?.isConnected ? back : zone.value)?.focus()
    }
    const outside = (event: Event) => {
      if (!menu.value?.contains(event.target as Node)) close(false)
    }
    const listen = (on: boolean) => {
      const method = on ? 'addEventListener' : 'removeEventListener'
      document[method]('pointerdown', outside)
      window[method]('scroll', outside, true)
      window[method]('resize', outside)
    }
    // Lo sube a la capa superior (encima de todo, sin recortes), lo mide antes de pintarlo y lo
    // coloca dentro de la ventana.
    watch(point, async (value, old) => {
      at.value = null
      if (!value) return listen(false)
      await nextTick()
      if (!menu.value || point.value !== value) return
      raisePanel(menu.value)
      const view = document.documentElement
      at.value = menuPosition(
        value,
        { width: menu.value.offsetWidth, height: menu.value.offsetHeight },
        { width: view.clientWidth, height: view.clientHeight },
      )
      if (!old) {
        menu.value.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true })
        listen(true)
      }
    })
    onBeforeUnmount(() => listen(false))

    return () =>
      h(
        'div',
        {
          ref: zone,
          tabindex: props.focusable && !props.disabled ? 0 : undefined,
          role: props.label ? 'group' : undefined,
          'aria-label': props.label,
          class: 'k5-context-menu',
          onContextmenu: (event: MouseEvent) => {
            if (props.disabled) return
            event.preventDefault()
            // La tecla de menú también lanza contextmenu: ya está abierto desde el teclado.
            if (menu.value?.contains(event.target as Node) || (point.value && Date.now() - byKeyboard < 500)) return
            show({ x: event.clientX, y: event.clientY })
          },
          onKeydown: (event: KeyboardEvent) => {
            if (props.disabled || point.value || !wantsMenu(event)) return
            event.preventDefault()
            byKeyboard = Date.now()
            // Desde el teclado se ancla bajo el elemento con el foco (la zona o algo dentro).
            const box = (event.target as HTMLElement).getBoundingClientRect()
            show({ x: box.left, y: box.bottom })
          },
          onFocusout: (event: FocusEvent) => {
            const next = event.relatedTarget as Node | null
            if (point.value && next && !zone.value?.contains(next)) close(false)
          },
        },
        [
          slots.default?.(),
          point.value
            ? h(
                'div',
                {
                  ref: menu,
                  id,
                  role: 'menu',
                  'aria-label': props.label ?? t.value.messages.actions,
                  class: 'k5-menu__content k5-context-menu__content',
                  popover: 'manual',
                  style: { left: `${(at.value ?? point.value).x}px`, top: `${(at.value ?? point.value).y}px` },
                  onKeydown: (event: KeyboardEvent) => {
                    event.stopPropagation()
                    if (event.key === 'Escape' || wantsMenu(event)) {
                      event.preventDefault()
                      close(true)
                    } else moveFocus(event, event.currentTarget as HTMLElement, '[role="menuitem"]')
                  },
                },
                props.items.map((item) =>
                  h('div', { role: 'none', key: item.id }, [
                    item.separator ? h('div', { role: 'separator', class: 'k5-menu__separator' }) : null,
                    h(
                      'button',
                      {
                        type: 'button',
                        role: 'menuitem',
                        tabindex: -1,
                        disabled: item.disabled,
                        class: cx('k5-menu__item', item.danger && 'k5-menu__item--danger'),
                        'aria-keyshortcuts': item.shortcut?.length ? keyShortcuts(item.shortcut) : undefined,
                        onPointermove: (event: PointerEvent) => {
                          if (!item.disabled) (event.currentTarget as HTMLElement).focus()
                        },
                        onClick: () => {
                          close(true)
                          emit('action', item.id)
                        },
                      },
                      item.shortcut?.length ? [item.label, shortcutKeys(item.shortcut, 'k5-menu__shortcut')] : item.label,
                    ),
                  ]),
                ),
              )
            : null,
        ],
      )
  },
})
