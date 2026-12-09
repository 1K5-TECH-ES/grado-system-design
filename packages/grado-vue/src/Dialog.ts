import {
  defineComponent,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type ExtractPropTypes,
  type PropType,
  type SetupContext,
  type VNode,
} from 'vue'
import { cx, ICON_PATHS } from '@1k5-tech-es/grado/classes'
import { backdropGesture, dialogInitialFocus, lockScroll } from '@1k5-tech-es/grado/patterns'
import { pathIcon } from './PathIcon.js'
import { Button } from './Button.js'
import { useGrado } from './Locale.js'
import { autoId, booleanOptional, model } from './helpers.js'

const closeIcon = () => pathIcon(ICON_PATHS.x)

export type AlertTone = 'danger' | 'warning' | 'primary'
const toneIcon = { danger: ICON_PATHS.circleAlert, warning: ICON_PATHS.triangleAlert }

// Solo AlertDialog (0.11): la confirmación con sus acciones. onConfirm es una prop y no un evento para
// poder esperar a la promesa que devuelva; en la plantilla se escribe igual, @confirm.
const ALERT_PROPS = {
  /**
   * Texto del botón que confirma. Con él, AlertDialog pinta su pie: «Cancelar» y la acción, en ese
   * orden, y el slot footer no se usa. Al abrir, el foco va a «Cancelar», la opción menos destructiva.
   */
  confirmLabel: String,
  /** Texto del botón que cancela. Por defecto, «Cancelar» en el idioma del plugin. */
  cancelLabel: String,
  /**
   * @confirm. El diálogo se cierra al volver; si devuelve una promesa, muestra la espera (sin dejar
   * cerrar) y se cierra cuando se cumple. Si falla, se queda abierto y el error sigue su camino.
   */
  onConfirm: Function as PropType<() => unknown>,
  /** danger (por defecto con confirmLabel): icono y botón destructive. warning: triángulo y botón primary. primary: sin icono. */
  tone: String as PropType<AlertTone>,
  /** Espera de la app: spinner en la acción y ni «Cancelar», ni el aspa, ni Escape cierran. */
  loading: Boolean,
  /** Desactiva la acción, por ejemplo hasta escribir el nombre de lo que se borra. */
  confirmDisabled: Boolean,
}
type AlertOptions = {
  confirmLabel?: string
  cancelLabel?: string
  onConfirm?: () => unknown
  tone?: AlertTone
  loading?: boolean
  confirmDisabled?: boolean
}

// Props comunes a Dialog, AlertDialog y Drawer.
const MODAL_PROPS = {
  title: { type: String, required: true },
  description: String,
  open: booleanOptional,
  defaultOpen: Boolean,
  closeLabel: String,
  closeOnOutside: { type: Boolean, default: true },
  closeOnEscape: { type: Boolean, default: true },
  fullscreen: Boolean,
  header: { type: Boolean, default: true },
  side: { type: String as PropType<'left' | 'right'>, default: 'right' },
  /**
   * Solo Drawer. false: vista previa sin velo. La página sigue usable detrás (por ejemplo, pasar de una
   * fila a otra de la lista) y Escape o el botón de cierre lo cierran.
   */
  modal: { type: Boolean, default: true },
  /**
   * El cuerpo y el pie se montan al abrir y se desmontan al cerrar (0.11): lo de dentro empieza de cero
   * cada vez. true: se quedan montados con el diálogo cerrado y conservan su estado (un formulario a medias).
   */
  keepMounted: Boolean,
  /**
   * Hay cambios sin guardar (0.11). Cerrar con Escape, el aspa o el fondo pregunta antes si se
   * descartan; cerrar desde la app (open a false, el botón «Guardar») no pregunta.
   */
  dirty: Boolean,
  /**
   * Ancho (0.11). Dialog: sm 28 rem, md 32 rem, lg 42 rem, xl 58 rem. Drawer: sm 26,25 rem, md 32 rem,
   * lg 42 rem, xl 56 rem. Sin size, el de antes (md en Dialog, sm en Drawer). Siempre cabe en la ventana.
   */
  size: String as PropType<DialogSize>,
  /**
   * El cuerpo y el pie van en un mismo <form> (0.11): un botón type="submit" del pie envía sin form="id",
   * Intro en un campo también y la validación del navegador funciona. El envío llega a @submit del
   * diálogo (event.target es el formulario) y la página no se recarga.
   */
  asForm: Boolean,
}
export type DialogSize = 'sm' | 'md' | 'lg' | 'xl'
type ModalProps = ExtractPropTypes<typeof MODAL_PROPS> & AlertOptions

// El montaje compartido. Cada componente declara sus props: AlertDialog suma las de la confirmación.
function modalSetup(kind: string) {
  return function setup(props: ModalProps, { attrs, slots, emit }: SetupContext) {
    const [visible, setVisible] = model(
      () => props.open,
      props.defaultOpen,
      (value) => emit('update:open', value),
    )
    const dialog = ref<HTMLDialogElement>(),
      id = autoId('k5-dialog'),
      backdrop = backdropGesture(),
      t = useGrado()
    let unlock: (() => void) | undefined,
      previous: HTMLElement | null = null
    // El contenido se monta al abrir y se desmonta después de cerrar, no en el mismo pintado: así, al
    // cerrar, el foco todavía está dentro y puede volver adonde estaba (también sin velo).
    const rendered = ref(visible.value)
    // AlertDialog con acciones: la espera es la de la app (loading) o la de la promesa de onConfirm.
    const alert: AlertOptions = props
    const actions = () => kind === 'alert' && alert.confirmLabel != null
    const tone = () => alert.tone ?? (actions() ? 'danger' : undefined)
    const pending = ref(false)
    // Cerrar desde el propio diálogo (Escape, aspa, fondo). Con cambios sin guardar, antes pregunta.
    // Si la app cierra el diálogo mientras pregunta, la pregunta se va con él.
    const asking = ref(false)
    const requestClose = () => (props.dirty ? (asking.value = true) : setVisible(false))
    watch(visible, (open) => {
      if (!open) asking.value = false
    })
    const busy = () => !!alert.loading || pending.value
    const confirm = () => {
      const result = alert.onConfirm?.()
      if (typeof (result as PromiseLike<unknown> | undefined)?.then === 'function') {
        pending.value = true
        ;(result as PromiseLike<unknown>).then(
          () => {
            pending.value = false
            if (visible.value) setVisible(false)
          },
          (error) => {
            pending.value = false
            throw error
          },
        )
      } else setVisible(false)
    }
    const modal = () => kind !== 'drawer' || props.modal
    // Sin velo, el foco vuelve al último control usado fuera del panel (la fila elegida), y solo si estaba dentro.
    const track = (event: FocusEvent) => {
      if (!dialog.value?.contains(event.target as Node)) previous = event.target as HTMLElement
    }
    const close = () => {
      document.removeEventListener('focusin', track)
      const inside = !!dialog.value?.contains(document.activeElement)
      dialog.value?.close()
      unlock?.()
      unlock = undefined
      if ((modal() || inside) && previous?.isConnected) previous.focus()
      previous = null
    }
    onMounted(() =>
      watch(
        visible,
        (open) => {
          if (open && dialog.value) {
            rendered.value = true
            previous = document.activeElement as HTMLElement
            // Sin velo (modal false) la página sigue viva: ni bloqueo de scroll ni foco atrapado.
            if (!modal()) {
              dialog.value.show()
              document.addEventListener('focusin', track)
            } else {
              dialog.value.showModal()
              unlock = lockScroll(document)
            }
            // Una confirmación abre con el foco en «Cancelar», la opción menos destructiva (APG). Un diálogo
            // modal, en lo marcado con data-autofocus o en el primer control del cuerpo (dialog-5); sin
            // velo, el foco se queda en la lista de detrás.
            if (actions()) dialog.value.querySelector<HTMLElement>('.k5-dialog__footer > .k5-btn')?.focus()
            else if (modal() && kind !== 'alert') dialogInitialFocus(dialog.value)
          } else {
            close()
            rendered.value = false
          }
        },
        { immediate: true, flush: 'post' },
      ),
    )
    onBeforeUnmount(close)
    // Sin cabecera, el título y la descripción siguen nombrando el diálogo para lectores de pantalla.
    const headless = () => [
      h('h2', { class: 'k5-sr-only', id: `${id}-title` }, slots.title?.() ?? props.title),
      props.description ? h('p', { class: 'k5-sr-only', id: `${id}-description` }, props.description) : null,
    ]
    const body = () => (slots.default ? h('div', { class: 'k5-dialog__body' }, slots.default()) : null)
    const footer = () =>
      actions()
        ? h('div', { class: 'k5-dialog__footer' }, [
            h(
              Button,
              { variant: 'secondary', disabled: busy(), onClick: () => setVisible(false) },
              () => alert.cancelLabel ?? t.value.messages.cancel,
            ),
            h(
              Button,
              {
                variant: tone() === 'danger' ? 'destructive' : 'primary',
                loading: busy(),
                disabled: alert.confirmDisabled,
                onClick: confirm,
              },
              () => alert.confirmLabel,
            ),
          ])
        : slots.footer
          ? h('div', { class: 'k5-dialog__footer' }, slots.footer())
          : null
    // Cuerpo y pie dentro de un <form> con display: contents (la maquetación no cambia). El envío se queda
    // en la página y sube al <dialog>, donde lo recoge @submit.
    const inForm = (parts: (VNode | null)[]) =>
      props.asForm ? [h('form', { class: 'k5-dialog__form', onSubmit: (event: Event) => event.preventDefault() }, parts)] : parts
    // Tipo explícito: el pintado usa AlertDialog (la pregunta de descartar), que sale de este mismo montaje.
    return (): VNode => {
      const content = visible.value || rendered.value || props.keepMounted
      return h(
        'dialog',
        mergeProps(attrs, {
          ref: dialog,
          role: kind === 'alert' ? 'alertdialog' : undefined,
          'aria-modal': modal() ? 'true' : undefined,
          'aria-labelledby': `${id}-title`,
          'aria-describedby': props.description ? `${id}-description` : undefined,
          'aria-busy': busy() || undefined,
          class: cx(
            'k5-dialog',
            kind === 'alert' && 'k5-dialog--alert',
            props.fullscreen && 'k5-dialog--fullscreen',
            !props.header && 'k5-dialog--headless',
            props.size && `k5-dialog--${props.size}`,
            kind === 'drawer' && 'k5-drawer',
            kind === 'drawer' && props.side === 'left' && 'k5-drawer--left',
            !modal() && 'k5-drawer--modeless',
          ),
          onKeydown: (event: KeyboardEvent) => {
            // Un <dialog> abierto con show() no recibe cancel: Escape se atiende aquí. El de la pregunta
            // de descartar, que va dentro, se atiende solo.
            const own = (event.target as Element).closest('dialog') === event.currentTarget
            if (own && !modal() && event.key === 'Escape' && !event.defaultPrevented && props.closeOnEscape) {
              event.preventDefault()
              requestClose()
            }
          },
          onCancel: (event: Event) => {
            if (event.target !== event.currentTarget) return
            event.preventDefault()
            if (props.closeOnEscape && !busy()) requestClose()
          },
          onClose: (event: Event) => {
            // Cerrado por la vía nativa (<form method="dialog">, close()): el estado también se cierra,
            // y con él vuelven el scroll y el foco (dialog-6). El cierre de Grado ya ha cambiado el estado.
            if (event.target === event.currentTarget && visible.value) setVisible(false)
          },
          onPointerdown: (event: PointerEvent) => backdrop.down(event),
          onClick: (event: MouseEvent) => {
            if (modal() && backdrop.click(event) && props.closeOnOutside && kind !== 'alert') requestClose()
          },
        }),
        [
          ...(props.header ? [] : headless()),
          props.header
            ? h('div', { class: 'k5-dialog__header' }, [
                h('div', { class: 'k5-dialog__heading' }, [
                  tone() === 'danger' || tone() === 'warning'
                    ? h('span', { class: `k5-dialog__icon k5-dialog__icon--${tone()}`, 'aria-hidden': 'true' }, [
                        pathIcon(toneIcon[tone() as 'danger' | 'warning']),
                      ])
                    : null,
                  h('h2', { class: 'k5-dialog__title', id: `${id}-title` }, slots.title?.() ?? props.title),
                  props.description ? h('p', { class: 'k5-dialog__description', id: `${id}-description` }, props.description) : null,
                ]),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'k5-close',
                    'aria-label': props.closeLabel ?? t.value.messages.close,
                    disabled: busy(),
                    onClick: requestClose,
                  },
                  [closeIcon()],
                ),
              ])
            : null,
          ...(content ? inForm([body(), footer()]) : []),
          // Dentro del <dialog>: se abre encima, en la capa superior, y al seguir editando el foco vuelve
          // adonde estaba. Descartar cierra los dos.
          asking.value && visible.value
            ? h(AlertDialog, {
                open: true,
                'onUpdate:open': (next: boolean) => {
                  if (!next) asking.value = false
                },
                title: t.value.messages.discardTitle,
                description: t.value.messages.discardDescription,
                confirmLabel: t.value.messages.discard,
                cancelLabel: t.value.messages.keepEditing,
                onConfirm: () => setVisible(false),
              })
            : null,
        ],
      )
    }
  }
}
const EMITS = ['update:open']
export const Dialog = /* @__PURE__ */ defineComponent({
  name: 'K5Dialog',
  inheritAttrs: false,
  props: MODAL_PROPS,
  emits: EMITS,
  setup: modalSetup('dialog'),
})
export const AlertDialog = /* @__PURE__ */ defineComponent({
  name: 'K5AlertDialog',
  inheritAttrs: false,
  props: { ...MODAL_PROPS, ...ALERT_PROPS },
  emits: EMITS,
  setup: modalSetup('alert'),
})
export const Drawer = /* @__PURE__ */ defineComponent({
  name: 'K5Drawer',
  inheritAttrs: false,
  props: MODAL_PROPS,
  emits: EMITS,
  setup: modalSetup('drawer'),
})
export const Sheet = Drawer
