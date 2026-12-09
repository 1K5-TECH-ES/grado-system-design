import { forwardRef, type ReactNode, type TableHTMLAttributes } from 'react'
import { cx, tableClass, tableWrapClass } from '@1k5-tech-es/grado/classes'

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  caption?: ReactNode
  compact?: boolean
  /** Sin caja: para una tabla que ya está dentro de una tarjeta o panel. */
  plain?: boolean
  /** Las cabeceras se parten en varias líneas para que la tabla quepa en su caja (0.11). */
  wrapHeader?: boolean
}

/** Envuelve una <table> normal. Para columnas numéricas usa className="k5-num" en th y td. */
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  { caption, compact, plain, wrapHeader, className, children, ...rest },
  ref,
) {
  return (
    <div className={tableWrapClass({ plain })}>
      <table ref={ref} {...rest} className={cx(tableClass({ compact, wrapHeader }), className)}>
        {caption != null ? <caption>{caption}</caption> : null}
        {children}
      </table>
    </div>
  )
})
