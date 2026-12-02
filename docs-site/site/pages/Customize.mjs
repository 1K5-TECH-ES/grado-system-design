import { createElement as h } from 'react'
import * as G from '@1k5-tech-es/grado-react'
import { Configurator } from '../../configurator.mjs'
import { footer, NoteCard, Section } from '../ui.mjs'

const notes = [
  [
    'Un solo diseño',
    'Tu tema cambia el color de marca, el acento y la fuente. El lienzo gris claro, el botón principal en tinta, los filetes y los estados son siempre los de Grado.',
  ],
  [
    'Integración reversible',
    '`grado-tema.css` redefine las variables semánticas. Se importa después de Grado y puede retirarse sin modificar la librería.',
  ],
  [
    'Escala tonal recalculada',
    'Los tintes, bordes y textos de color (`--k5-brand-subtle`, `-border`, `-text`) salen de tu color de marca: los badges, enlaces y avisos de marca siguen llegando al contraste.',
  ],
  [
    'Contraste comprobado',
    'El panel revisa las combinaciones que más se ven, en claro y en oscuro: todo el texto a 4,5 : 1. «Alto contraste» lleva el color de marca a 7 : 1 sobre blanco. Revisa también estados y gráficos dentro de tu producto.',
  ],
  [
    'Densidad',
    'La altura de los controles: 28, 36 o 44 px por defecto, más bajos en «Compacta» y 44 px siempre en «Cómoda». Va como atributo `data-k5-density` en `<html>`, y la instalación te dice cuál.',
  ],
]

export default function Customize() {
  return h(
    'div',
    { className: 'docs-page docs-page--wide' },
    h(Configurator),
    h(
      Section,
      { id: 'como-funciona', title: 'Criterio del sistema', description: 'Cómo construye Grado tu tema.' },
      h(
        G.Grid,
        { columns: 'auto', minItemWidth: 'lg' },
        notes.map(([title, text]) => h(NoteCard, { key: title, title }, text)),
      ),
    ),
    footer,
  )
}
