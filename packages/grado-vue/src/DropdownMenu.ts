import { defineComponent, h, type PropType } from 'vue'
import { Menu, MenuItem, MenuSeparator } from './Menu.js'

/**
 * Atajo de Menu para una lista de acciones: un botón con su texto y una opción por item. Para
 * iconos, casillas, opciones únicas o un disparador propio, usa Menu y sus partes.
 */
export const DropdownMenu = defineComponent({
  name: 'K5DropdownMenu',
  props: {
    label: { type: String, required: true },
    items: { type: Array as PropType<MenuItem[]>, required: true },
    disabled: Boolean,
    align: { type: String as PropType<'start' | 'end'>, default: 'end' },
  },
  emits: ['action'],
  setup(props, { emit }) {
    return () =>
      h(Menu, { label: props.label, disabled: props.disabled, align: props.align }, () =>
        props.items.map((item) =>
          h('div', { role: 'none', key: item.id }, [
            item.separator ? h(MenuSeparator) : null,
            h(
              MenuItem,
              { disabled: item.disabled, danger: item.danger, shortcut: item.shortcut, onSelect: () => emit('action', item.id) },
              () => item.label,
            ),
          ]),
        ),
      )
  },
})
