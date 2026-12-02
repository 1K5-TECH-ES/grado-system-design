import { createElement as h, useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useLocation } from 'react-router-dom'
import * as G from '@1k5-tech-es/grado-react'
import { byCategory, components } from '../../catalog.mjs'
import { guidelines } from '../../guidelines.mjs'
import { loadFonts, savedThemeVariables } from '../../configurator.mjs'
import { icons } from '../icons.mjs'
import { useAppearance } from '../Layout.mjs'
import { rich, slug } from '../text.mjs'
import { FrameworkCode, FrameworkSwitch, Page, TextLink } from '../ui.mjs'

// AppShell dentro de una vista previa: su <main> y el id de su barra lateral chocarían con los
// de la web. Se pinta como HTML estático, con el <main> convertido en <div>.
// Avisa cuando React ya ha escrito su contenido en el DOM.
function Committed({ onCommit, children }) {
  useLayoutEffect(onCommit)
  return children
}

function StaticPreview({ node }) {
  const [html, setHtml] = useState('')
  useEffect(() => {
    // Se pinta en un nodo suelto con el React DOM que ya usa la web y se copia el resultado
    // cuando React lo ha escrito. flushSync dentro de un efecto no pinta nada en React 19: la
    // vista previa se quedaba en el esqueleto.
    const element = document.createElement('div')
    const root = createRoot(element, { identifierPrefix: 'preview-' })
    let done = false
    const copy = () => {
      if (done) return
      done = true
      setHtml(
        element.innerHTML
          .replace(/<main\b/g, '<div')
          .replace(/<\/main>/g, '</div>')
          .replace(/"k5-app-sidebar"/g, '"demo-app-sidebar"'),
      )
      // No se puede desmontar mientras React confirma este mismo árbol.
      setTimeout(() => root.unmount())
    }
    root.render(h(Committed, { onCommit: copy }, node))
    return () => {
      if (!done) {
        done = true
        setTimeout(() => root.unmount())
      }
    }
  }, [node])
  return html ? h('div', { className: 'demo-static', dangerouslySetInnerHTML: { __html: html } }) : h(G.Skeleton, { height: '18rem' })
}

const staticPreviews = new Set(['app-shell'])

const GuideList = ({ title, items, tone, icon: Icon, itemIcon: ItemIcon }) =>
  h(
    'div',
    { className: `docs-guide docs-guide--${tone}` },
    h('h4', null, h(Icon, { 'aria-hidden': 'true' }), title),
    h(
      'ul',
      null,
      items.map((item) => h('li', { key: item }, ItemIcon ? h(ItemIcon, { 'aria-hidden': 'true' }) : null, h('span', null, rich(item)))),
    ),
  )

function Guide({ id }) {
  const g = guidelines[id]
  if (!g) return null
  return h(
    'div',
    { className: 'docs-guide-grid', role: 'group', 'aria-label': 'Guía de uso' },
    h(GuideList, { title: 'Cuándo usarlo', items: g.use, tone: 'use', icon: icons.circleCheck, itemIcon: icons.check }),
    h(GuideList, { title: 'Qué evitar', items: g.avoid, tone: 'avoid', icon: icons.circleX, itemIcon: icons.x }),
    g.a11y?.length ? h(GuideList, { title: 'Accesibilidad', items: g.a11y, tone: 'a11y', icon: icons.a11y }) : null,
  )
}

const PropsTable = ({ name, rows }) =>
  h(
    G.Table,
    { caption: `Propiedades de ${name}`, compact: true, className: 'docs-props' },
    h(
      'thead',
      null,
      h(
        'tr',
        null,
        h('th', { scope: 'col' }, 'Propiedad'),
        h('th', { scope: 'col' }, 'Valores y uso'),
        h('th', { scope: 'col' }, 'Por defecto'),
      ),
    ),
    h(
      'tbody',
      null,
      rows.map(([prop, type, def]) =>
        h('tr', { key: prop }, h('td', null, h('code', null, prop)), h('td', null, type), h('td', null, h('code', null, def))),
      ),
    ),
  )

/**
 * Ficha de un componente: título con ancla, entradilla, la demo en un lienzo enmarcado (vista
 * previa y código), la guía de uso en dos columnas y las propiedades a la vista. Sin tarjeta:
 * las fichas se separan con un filete y aire.
 */
function ComponentSection({ c, theme }) {
  const preview = h(
    'div',
    { className: 'demo-preview demo-preview--live', ...theme },
    staticPreviews.has(c.id) ? h(StaticPreview, { node: c.preview }) : c.preview,
  )
  return h(
    'section',
    { id: c.id, className: 'docs-component', 'aria-labelledby': `${c.id}-titulo` },
    h(
      'header',
      { className: 'docs-component__head' },
      h(G.Heading, { level: 3, size: 'heading', id: `${c.id}-titulo` }, h('a', { href: `#${c.id}`, className: 'docs-anchor' }, c.name)),
      h(G.Text, { tone: 'muted', className: 'docs-component__lede' }, rich(c.description)),
    ),
    h(
      'div',
      { className: 'docs-demo' },
      h(G.Tabs, {
        label: `Ejemplo de ${c.name}`,
        items: [
          { value: 'preview', label: 'Vista previa', content: preview },
          { value: 'code', label: 'Código', content: h(FrameworkCode, { react: c.react, vue: c.vue }) },
        ],
      }),
    ),
    h(Guide, { id: c.id }),
    h(
      'div',
      { className: 'docs-component__props' },
      h(PropsTable, { name: c.name, rows: c.props }),
      c.note ? h(G.Text, { size: 'small', tone: 'muted', className: 'docs-note' }, rich(c.note)) : null,
    ),
  )
}

/** Vistas previas con el tema creado en Personalizar («Mi tema») o con los colores de Grado. */
function usePreviewTheme() {
  const { search } = useLocation()
  const { mode } = useAppearance()
  const [custom, setCustom] = useState(() => new URLSearchParams(search).get('vista') === 'mi-tema')
  const [asked, setAsked] = useState(false)
  const [saved, setSaved] = useState(null)
  useEffect(() => {
    const next = custom ? savedThemeVariables(mode) : null
    if (next) loadFonts([next.font])
    setSaved(next)
  }, [custom, mode])
  const choose = (value) => {
    setAsked(value === 'custom')
    setCustom(value === 'custom')
  }
  const props = saved ? { style: saved.vars } : {}
  return { value: saved ? 'custom' : 'site', choose, missing: asked && custom && !saved, code: saved?.code ?? '', props }
}

export default function Components() {
  const preview = usePreviewTheme()
  return h(
    Page,
    {
      eyebrow: 'Biblioteca',
      title: 'Componentes',
      subtitle:
        'Piezas pequeñas para construir algo consistente. Explora sus estados, pruébalas con tu tema y lleva el código a tu aplicación.',
      actions: h(
        G.Stack,
        { direction: 'row', gap: '2', wrap: true },
        h(G.SegmentedControl, {
          label: 'Tema de las vistas previas',
          size: 'sm',
          value: preview.value,
          onValueChange: preview.choose,
          options: [
            { value: 'site', label: 'Grado' },
            { value: 'custom', label: preview.code ? `Mi tema · ${preview.code}` : 'Mi tema' },
          ],
        }),
        h(FrameworkSwitch),
      ),
    },
    h(
      G.Stack,
      { gap: '4' },
      preview.missing
        ? h(
            G.Alert,
            {
              tone: 'warning',
              title: 'Todavía no has creado un tema',
              action: h(TextLink, { to: '/personalizar' }, 'Créalo en Personalizar'),
            },
            'Vuelve después para ver aquí los componentes con tus colores.',
          )
        : null,
      h(
        G.Text,
        { size: 'small', tone: 'muted' },
        `${components.length} componentes en ${byCategory.length} familias. Las vistas previas usan los componentes reales; los datos y las acciones de negocio son demostrativos.`,
      ),
    ),
    byCategory.map((group) => {
      const Icon = icons[group.name]
      const id = `familia-${slug(group.name)}`
      return h(
        'section',
        { key: group.name, className: 'docs-family', id, 'aria-labelledby': `${id}-titulo` },
        h(
          'header',
          { className: 'docs-family__head' },
          h('span', { className: 'docs-icon', 'aria-hidden': 'true' }, h(Icon)),
          h(G.Heading, { level: 2, size: 'title', id: `${id}-titulo`, className: 'docs-family__title' }, group.name),
          h(
            G.Text,
            { as: 'span', tone: 'muted', className: 'docs-family__count' },
            `${group.items.length} ${group.items.length === 1 ? 'componente' : 'componentes'}`,
          ),
        ),
        group.items.map((c) => h(ComponentSection, { key: c.id, c, theme: preview.props })),
      )
    }),
  )
}
