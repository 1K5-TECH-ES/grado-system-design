'use client'
import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type DialogHTMLAttributes, type ReactNode } from 'react'
import { cx, ICON_PATHS } from '@1k5-tech-es/grado/classes'
import { backdropGesture, dialogInitialFocus, lockScroll } from '@1k5-tech-es/grado/patterns'
import { PathIcon } from './PathIcon.js'
import { Button } from './Button.js'
import { useGrado } from './Locale.js'
import { useAutoId, useValue } from './hooks.js'

const closeIcon = <PathIcon paths={ICON_PATHS.x} />

export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'title' | 'open' | 'children'> {
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  closeLabel?: string
  closeOnOutside?: boolean
  /** false: Escape no cierra; la app lo usa para lo suyo (cancelar una acción en curso). */
  closeOnEscape?: boolean
  /** Ocupa la ventana menos un margen de 1 rem: editores, visores de planos. */
  fullscreen?: boolean
  /** false: sin cabecera ni botón de cierre. El título sigue nombrando el diálogo para lectores de pantalla y el cuerpo va sin márgenes. */
  header?: boolean
  /**
   * El cuerpo y el pie se montan al abrir y se desmontan al cerrar (0.11): lo de dentro empieza de cero
   * cada vez. true: se quedan montados con el diálogo cerrado y conservan su estado (un formulario a medias).
   */
  keepMounted?: boolean
  /**
   * Hay cambios sin guardar (0.11). Cerrar con Escape, el aspa o el fondo pregunta antes si se
   * descartan; cerrar desde la app (open a false, el botón «Guardar») no pregunta.
   */
  dirty?: boolean
  /**
   * Ancho (0.11). Dialog: sm 28 rem, md 32 rem, lg 42 rem, xl 58 rem. Drawer: sm 26,25 rem, md 32 rem,
   * lg 42 rem, xl 56 rem. Sin size, el de antes (md en Dialog, sm en Drawer). Siempre cabe en la ventana.
   */
  size?: DialogSize
  /**
   * El cuerpo y el pie van en un mismo <form> (0.11): un botón type="submit" del pie envía sin form="id",
   * Intro en un campo también y la validación del navegador funciona. El envío llega a onSubmit del
   * diálogo (event.target es el formulario) y la página no se recarga.
   */
  asForm?: boolean
}
export type DialogSize = 'sm' | 'md' | 'lg' | 'xl'

export interface AlertDialogProps extends DialogProps {
  /**
   * Texto del botón que confirma (0.11). Con él, AlertDialog pinta su pie: «Cancelar» y la acción, en
   * ese orden, y footer no se usa. Al abrir, el foco va a «Cancelar», la opción menos destructiva.
   */
  confirmLabel?: string
  /** Texto del botón que cancela. Por defecto, «Cancelar» en el idioma de GradoProvider. */
  cancelLabel?: string
  /**
   * Al confirmar. El diálogo se cierra al volver; si devuelve una promesa, muestra la espera (sin
   * dejar cerrar) y se cierra cuando se cumple. Si falla, se queda abierto y el error sigue su camino.
   */
  onConfirm?: () => unknown
  /** danger (por defecto con confirmLabel): icono y botón destructive. warning: triángulo y botón primary. primary: sin icono. */
  tone?: AlertTone
  /** Espera de la app: spinner en la acción y ni «Cancelar», ni el aspa, ni Escape cierran. */
  loading?: boolean
  /** Desactiva la acción, por ejemplo hasta escribir el nombre de lo que se borra. */
  confirmDisabled?: boolean
}
export type AlertTone = 'danger' | 'warning' | 'primary'
type ModalProps = AlertDialogProps & { alert?: boolean; side?: 'left' | 'right'; modal?: boolean }
const toneIcon = { danger: ICON_PATHS.circleAlert, warning: ICON_PATHS.triangleAlert }

// Cuerpo y pie dentro de un <form> con display: contents (la maquetación no cambia). El envío se queda
// en la página y sube al <dialog>, donde lo recoge onSubmit.
function Form({ asForm, children }: { asForm: boolean; children: ReactNode }) {
  if (!asForm) return <>{children}</>
  return (
    <form className="k5-dialog__form" onSubmit={(event) => event.preventDefault()}>
      {children}
    </form>
  )
}

const Modal = forwardRef<HTMLDialogElement, ModalProps>(function Modal(
  {
    title,
    description,
    children,
    footer,
    open,
    defaultOpen = false,
    onOpenChange,
    closeLabel,
    closeOnOutside = true,
    closeOnEscape = true,
    fullscreen = false,
    header = true,
    keepMounted = false,
    dirty = false,
    size,
    asForm = false,
    className,
    alert = false,
    side,
    modal = true,
    confirmLabel,
    cancelLabel,
    onConfirm,
    tone: toneProp,
    loading = false,
    confirmDisabled = false,
    ...rest
  },
  forwarded,
) {
  const { messages: m } = useGrado()
  const [visible, setVisible] = useValue(open, defaultOpen, onOpenChange)
  const ref = useRef<HTMLDialogElement>(null)
  useImperativeHandle(forwarded, () => ref.current as HTMLDialogElement, [])
  const id = useAutoId('k5-dialog')
  const [backdrop] = useState(backdropGesture)
  // El contenido se monta al abrir y se desmonta después de cerrar, no en el mismo pintado: así, al
  // cerrar, el foco todavía está dentro y puede volver adonde estaba (también sin velo).
  const [rendered, setRendered] = useState(visible)
  if (visible && !rendered) setRendered(true)
  const latest = useRef(visible)
  latest.current = visible
  // AlertDialog con acciones: la espera es la de la app (loading) o la de la promesa de onConfirm.
  const actions = alert && confirmLabel != null
  const tone = toneProp ?? (actions ? 'danger' : undefined)
  const [pending, setPending] = useState(false)
  const busy = loading || pending
  const cancel = useRef<HTMLButtonElement>(null)
  // Cerrar desde el propio diálogo (Escape, aspa, fondo). Con cambios sin guardar, antes pregunta.
  const [asking, setAsking] = useState(false)
  // Si la app cierra el diálogo mientras pregunta, la pregunta se va con él.
  if (asking && !visible) setAsking(false)
  const requestClose = () => (dirty ? setAsking(true) : setVisible(false))
  const confirm = () => {
    const result = onConfirm?.()
    if (typeof (result as PromiseLike<unknown> | undefined)?.then === 'function') {
      setPending(true)
      ;(result as PromiseLike<unknown>).then(
        () => {
          setPending(false)
          if (latest.current) setVisible(false)
        },
        (error) => {
          setPending(false)
          throw error
        },
      )
    } else setVisible(false)
  }
  useEffect(() => {
    const dialog = ref.current
    if (!dialog || !visible) return
    const doc = dialog.ownerDocument
    let previous = doc.activeElement as HTMLElement | null
    // Sin velo (modal false) la página sigue viva: ni bloqueo de scroll ni foco atrapado. Al cerrar,
    // el foco vuelve al último control usado fuera del panel (la fila elegida), y solo si estaba dentro.
    const track = (event: FocusEvent) => {
      if (!dialog.contains(event.target as Node)) previous = event.target as HTMLElement
    }
    if (!modal) {
      dialog.show()
      doc.addEventListener('focusin', track)
    } else dialog.showModal()
    // Una confirmación abre con el foco en «Cancelar», la opción menos destructiva (APG). Un diálogo
    // modal, en lo marcado con data-autofocus o en el primer control del cuerpo (dialog-5); sin velo,
    // el foco se queda en la lista de detrás.
    if (cancel.current) cancel.current.focus()
    else if (modal && !alert) dialogInitialFocus(dialog)
    const unlock = modal ? lockScroll(doc) : undefined
    return () => {
      doc.removeEventListener('focusin', track)
      const inside = dialog.contains(doc.activeElement)
      dialog.close()
      unlock?.()
      if ((modal || inside) && previous?.isConnected) previous.focus()
      if (!latest.current) setRendered(false)
    }
  }, [visible, modal, alert])
  const content = visible || rendered || keepMounted
  return (
    <dialog
      {...rest}
      ref={ref}
      role={alert ? 'alertdialog' : undefined}
      aria-modal={modal ? 'true' : undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      aria-busy={busy || undefined}
      className={cx(
        'k5-dialog',
        alert && 'k5-dialog--alert',
        fullscreen && 'k5-dialog--fullscreen',
        !header && 'k5-dialog--headless',
        size && `k5-dialog--${size}`,
        side && 'k5-drawer',
        side === 'left' && 'k5-drawer--left',
        !modal && 'k5-drawer--modeless',
        className,
      )}
      onKeyDown={(event) => {
        rest.onKeyDown?.(event)
        // Un <dialog> abierto con show() no recibe cancel: Escape se atiende aquí. El de la pregunta
        // de descartar, que va dentro, se atiende solo.
        const own = (event.target as Element).closest('dialog') === event.currentTarget
        if (own && !modal && event.key === 'Escape' && !event.defaultPrevented && closeOnEscape) {
          event.preventDefault()
          requestClose()
        }
      }}
      onCancel={(event) => {
        rest.onCancel?.(event)
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        if (closeOnEscape && !busy) requestClose()
      }}
      onClose={(event) => {
        rest.onClose?.(event)
        // Cerrado por la vía nativa (<form method="dialog">, ref.close()): el estado también se cierra,
        // y con él vuelven el scroll y el foco (dialog-6). El cierre de Grado ya ha cambiado el estado.
        if (event.target === event.currentTarget && latest.current) setVisible(false)
      }}
      onPointerDown={(event) => {
        rest.onPointerDown?.(event)
        backdrop.down(event)
      }}
      onClick={(event) => {
        rest.onClick?.(event)
        if (modal && backdrop.click(event) && closeOnOutside && !alert) requestClose()
      }}
    >
      {header ? (
        <div className="k5-dialog__header">
          <div className="k5-dialog__heading">
            {tone === 'danger' || tone === 'warning' ? (
              <span className={`k5-dialog__icon k5-dialog__icon--${tone}`} aria-hidden="true">
                <PathIcon paths={toneIcon[tone]} />
              </span>
            ) : null}
            <h2 className="k5-dialog__title" id={`${id}-title`}>
              {title}
            </h2>
            {description && (
              <p className="k5-dialog__description" id={`${id}-description`}>
                {description}
              </p>
            )}
          </div>
          <button type="button" className="k5-close" aria-label={closeLabel ?? m.close} disabled={busy} onClick={requestClose}>
            {closeIcon}
          </button>
        </div>
      ) : (
        <>
          <h2 className="k5-sr-only" id={`${id}-title`}>
            {title}
          </h2>
          {description && (
            <p className="k5-sr-only" id={`${id}-description`}>
              {description}
            </p>
          )}
        </>
      )}
      {content && (
        <Form asForm={asForm}>
          {children != null && children !== false && <div className="k5-dialog__body">{children}</div>}
          {actions ? (
            <div className="k5-dialog__footer">
              <Button ref={cancel} variant="secondary" disabled={busy} onClick={() => setVisible(false)}>
                {cancelLabel ?? m.cancel}
              </Button>
              <Button variant={tone === 'danger' ? 'destructive' : 'primary'} loading={busy} disabled={confirmDisabled} onClick={confirm}>
                {confirmLabel}
              </Button>
            </div>
          ) : (
            footer && <div className="k5-dialog__footer">{footer}</div>
          )}
        </Form>
      )}
      {asking && (
        // Dentro del <dialog>: se abre encima, en la capa superior, y al seguir editando el foco vuelve
        // adonde estaba. Descartar cierra los dos.
        <AlertDialog
          open
          onOpenChange={(next) => {
            if (!next) setAsking(false)
          }}
          title={m.discardTitle}
          description={m.discardDescription}
          confirmLabel={m.discard}
          cancelLabel={m.keepEditing}
          onConfirm={() => setVisible(false)}
        />
      )}
    </dialog>
  )
})
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(props, ref) {
  return <Modal {...props} ref={ref} />
})
export const AlertDialog = forwardRef<HTMLDialogElement, AlertDialogProps>(function AlertDialog(props, ref) {
  return <Modal {...props} ref={ref} alert />
})
export interface DrawerProps extends DialogProps {
  side?: 'left' | 'right'
  /**
   * false: vista previa sin velo. La página sigue usable detrás (por ejemplo, pasar de una fila a otra
   * de la lista) y Escape o el botón de cierre lo cierran. Por defecto, modal como Dialog.
   */
  modal?: boolean
}
export const Drawer = forwardRef<HTMLDialogElement, DrawerProps>(function Drawer({ side = 'right', modal = true, ...props }, ref) {
  return <Modal {...props} ref={ref} side={side} modal={modal} />
})
export const Sheet = Drawer
