import { defineComponent, h, type PropType, type VNodeChild } from 'vue'
import { cx } from '@1k5-tech-es/grado/classes'
import { moveFocus } from '@1k5-tech-es/grado/patterns'
import { autoId, model } from './helpers.js'

export interface TabItem {
  value: string
  label: string
  content?: VNodeChild
  disabled?: boolean
  /** Número que acompaña al nombre: pendientes, sin leer (0.11). Forma parte del nombre de la pestaña. */
  count?: number | string
}
export const Tabs = defineComponent({
  name: 'K5Tabs',
  props: {
    items: { type: Array as PropType<TabItem[]>, required: true },
    label: { type: String, required: true },
    modelValue: String,
    defaultValue: String,
    /** line (por defecto): subrayado de 2 px en tinta, para navegar entre secciones. pill: píldoras sueltas, para filtrar. view: pastillas pequeñas para cambiar de vista una lista. */
    variant: { type: String as PropType<'line' | 'pill' | 'view'>, default: 'line' },
    /** Cada panel se monta la primera vez que se abre y luego se queda, con su estado (0.11). Por defecto, todos al principio. */
    lazy: Boolean,
  },
  emits: ['update:modelValue'],
  setup(props, { emit, slots }) {
    const [selected, select] = model(
        () => props.modelValue,
        props.defaultValue ?? props.items.find((item) => !item.disabled)?.value ?? '',
        (value) => emit('update:modelValue', value),
      ),
      id = autoId('k5-tabs')
    // lazy: los paneles ya abiertos. El actual se añade al pintar; solo lo lee el pintado, que ya se
    // repite al cambiar de pestaña, así que no hace falta que sea reactivo.
    const opened = new Set<string>()
    return () => {
      const current = props.items.some((item) => item.value === selected.value && !item.disabled)
        ? selected.value
        : props.items.find((item) => !item.disabled)?.value
      if (props.lazy && current != null) opened.add(current)
      return h('div', { class: cx('k5-tabs', ['line', 'view'].includes(props.variant) && `k5-tabs--${props.variant}`) }, [
        h(
          'div',
          {
            class: 'k5-tabs__list',
            role: 'tablist',
            'aria-label': props.label,
            onKeydown: (event: KeyboardEvent) => moveFocus(event, event.currentTarget as HTMLElement, '[role="tab"]', true),
          },
          props.items.map((item, i) =>
            h(
              'button',
              {
                type: 'button',
                key: item.value,
                id: `${id}-tab-${i}`,
                role: 'tab',
                class: 'k5-tabs__tab',
                tabindex: item.value === current ? 0 : -1,
                disabled: item.disabled,
                'aria-selected': item.value === current,
                'aria-controls': `${id}-panel-${i}`,
                onClick: () => select(item.value),
                onFocus: () => select(item.value),
              },
              item.count != null && item.count !== ''
                ? [item.label, h('span', { class: 'k5-tabs__count' }, String(item.count))]
                : item.label,
            ),
          ),
        ),
        ...props.items.map((item, i) =>
          h(
            'div',
            {
              key: item.value,
              role: 'tabpanel',
              class: 'k5-tabs__panel',
              id: `${id}-panel-${i}`,
              'aria-labelledby': `${id}-tab-${i}`,
              tabindex: 0,
              hidden: item.value !== current,
            },
            !props.lazy || opened.has(item.value) ? [slots[item.value]?.() ?? item.content] : [],
          ),
        ),
      ])
    }
  },
})
