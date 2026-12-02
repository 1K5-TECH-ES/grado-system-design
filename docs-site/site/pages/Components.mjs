import { createElement as h, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Link, useLocation } from 'react-router-dom'
import * as G from '@1k5-tech-es/grado-react'
import { byCategory, components } from '../../catalog.mjs'
import { guidelines } from '../../guidelines.mjs'
import { loadFonts, savedThemeVariables } from '../../configurator.mjs'
import { icons } from '../icons.mjs'
import { useAppearance } from '../Layout.mjs'
import { rich, slug } from '../text.mjs'
import { CodeBlock, FrameworkCode, FrameworkSwitch, Page, TextLink, useSite } from '../ui.mjs'
import { defaultsOf, playgrounds } from '../../playgrounds.mjs'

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

/** Demo del componente: un lienzo enmarcado con pestañas de vista previa y código. */
function Demo({ c, theme }) {
  const preview = h(
    'div',
    { className: 'demo-preview demo-preview--live', ...theme },
    staticPreviews.has(c.id) ? h(StaticPreview, { node: c.preview }) : c.preview,
  )
  return h(
    'div',
    { className: 'docs-demo' },
    h(G.Tabs, {
      label: `Ejemplo de ${c.name}`,
      items: [
        { value: 'preview', label: 'Vista previa', content: preview },
        { value: 'code', label: 'Código', content: h(FrameworkCode, { react: c.react, vue: c.vue }) },
      ],
    }),
  )
}

/** Un control del banco de pruebas: lista, interruptor o texto, según el tipo de la prop. */
function PlaygroundControl({ control, value, onChange }) {
  const label = control.label ?? control.name
  if (control.type === 'boolean') return h(G.Switch, { label, checked: Boolean(value), onCheckedChange: onChange })
  if (control.type === 'select')
    return h(
      G.Field,
      { label },
      h(
        G.Select,
        { value: String(value), size: 'sm', onChange: (event) => onChange(event.target.value) },
        control.options.map((option) =>
          h('option', { key: String(option), value: String(option) }, option === '' ? '(ninguno)' : String(option)),
        ),
      ),
    )
  return h(G.Field, { label }, h(G.Input, { value, size: 'sm', onChange: (event) => onChange(event.target.value) }))
}

/** Banco de pruebas: controles a la izquierda; el componente real y su código, a la derecha. */
function Playground({ id, theme }) {
  const { framework } = useSite()
  const playground = playgrounds[id]
  const [props, setProps] = useState(() => (playground ? defaultsOf(playground) : {}))
  if (!playground) return null
  const set = (name) => (value) => setProps((current) => ({ ...current, [name]: value }))
  return h(
    'section',
    { className: 'docs-playground', 'aria-labelledby': 'banco-titulo' },
    h(
      'div',
      { className: 'docs-component__subhead' },
      h(G.Heading, { level: 2, size: 'heading', id: 'banco-titulo' }, 'Banco de pruebas'),
      h(G.Button, { variant: 'ghost', size: 'sm', onClick: () => setProps(defaultsOf(playground)) }, 'Restablecer'),
    ),
    h(
      'div',
      { className: 'docs-playground__grid' },
      h(
        'div',
        { className: 'docs-playground__controls' },
        playground.controls.map((control) =>
          h(PlaygroundControl, { key: control.name, control, value: props[control.name], onChange: set(control.name) }),
        ),
      ),
      h(
        'div',
        { className: 'docs-playground__result' },
        h('div', { className: 'demo-preview docs-playground__preview', ...theme }, playground.render(props)),
        h(CodeBlock, { label: framework === 'vue' ? 'Vue · SFC' : 'React · TSX', code: playground.code(props, framework) }),
      ),
    ),
  )
}

const coverageLabels = [
  ['react', 'React'],
  ['vue', 'Vue'],
  ['parity', 'Mismo HTML'],
  ['browser', 'Teclado y axe'],
  ['visual', 'Captura'],
]

/** Página de un componente: cobertura, demo, banco de pruebas, guía, propiedades y vecinos. */
function ComponentPage({ c, theme, actions }) {
  const { coverage } = useSite().data
  const cov = coverage.find((item) => item.id === c.id)
  const group = byCategory.find((family) => family.items.some((item) => item.id === c.id))
  const index = components.findIndex((item) => item.id === c.id)
  const prev = components[index - 1],
    next = components[index + 1]
  useEffect(() => {
    document.title = `${c.name} · Componentes · Grado`
  }, [c.name])
  return h(
    Page,
    { eyebrow: group?.name, title: c.name, subtitle: c.description, actions, anchor: c.id },
    h(
      'section',
      { className: 'docs-component', 'aria-label': `Ficha de ${c.name}` },
      h(
        'div',
        { className: 'docs-component__meta' },
        h(TextLink, { to: '/componentes' }, '← Todos los componentes'),
        cov &&
          h(
            'ul',
            { className: 'docs-coverage', 'aria-label': 'Cobertura' },
            coverageLabels.map(([key, label]) =>
              h('li', { key }, h(G.Badge, { tone: cov[key] ? 'success' : 'neutral' }, cov[key] ? label : `${label}: falta`)),
            ),
          ),
      ),
      h(Demo, { c, theme }),
      h(Playground, { key: c.id, id: c.id, theme }),
      guidelines[c.id] &&
        h(
          'section',
          { 'aria-labelledby': 'guia-titulo' },
          h('div', { className: 'docs-component__subhead' }, h(G.Heading, { level: 2, size: 'heading', id: 'guia-titulo' }, 'Guía de uso')),
          h(Guide, { id: c.id }),
        ),
      h(
        'section',
        { className: 'docs-component__props', 'aria-labelledby': 'props-titulo' },
        h('div', { className: 'docs-component__subhead' }, h(G.Heading, { level: 2, size: 'heading', id: 'props-titulo' }, 'Propiedades')),
        h(PropsTable, { name: c.name, rows: c.props }),
        c.note ? h(G.Text, { size: 'small', tone: 'muted', className: 'docs-note' }, rich(c.note)) : null,
      ),
      h(
        'nav',
        { className: 'docs-pager', 'aria-label': 'Componente anterior y siguiente' },
        prev
          ? h(Link, { to: `/componentes#${prev.id}`, className: 'docs-pager__link' }, h('span', null, 'Anterior'), prev.name)
          : h('span'),
        next
          ? h(
              Link,
              { to: `/componentes#${next.id}`, className: 'docs-pager__link docs-pager__link--next' },
              h('span', null, 'Siguiente'),
              next.name,
            )
          : h('span'),
      ),
    ),
  )
}

/** Índice: un filtro y las familias con una tarjeta por componente, con su vista previa en pequeño. */
function ComponentIndex({ theme, actions, missing }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const groups = useMemo(
    () =>
      byCategory
        .map((group) => ({
          ...group,
          items: group.items.filter((c) => !q || `${c.name} ${c.description} ${group.name}`.toLowerCase().includes(q)),
        }))
        .filter((group) => group.items.length),
    [q],
  )
  const shown = groups.reduce((sum, group) => sum + group.items.length, 0)
  return h(
    Page,
    {
      eyebrow: 'Biblioteca',
      title: 'Componentes',
      subtitle: `${components.length} piezas en ${byCategory.length} familias, con la misma API en React y Vue. Elige una para ver sus estados, probar sus props y copiar el código.`,
      actions,
      wide: true,
    },
    missing,
    h(
      'div',
      { className: 'docs-index-bar' },
      h(G.SearchInput, {
        label: 'Filtrar componentes',
        placeholder: 'Filtrar por nombre, uso o familia…',
        value: query,
        onValueChange: setQuery,
        onClear: () => setQuery(''),
      }),
      h(
        G.Text,
        { as: 'span', size: 'small', tone: 'muted', role: 'status' },
        q ? `${shown} de ${components.length}` : `${components.length} componentes`,
      ),
    ),
    shown === 0 &&
      h(G.EmptyState, {
        title: 'Ningún componente coincide',
        description: 'Prueba con otra palabra, como «tabla», «fecha» o «aviso».',
        action: h(G.Button, { variant: 'secondary', size: 'sm', onClick: () => setQuery('') }, 'Ver todos'),
      }),
    groups.map((group) => {
      const Icon = icons[group.name]
      const id = `familia-${slug(group.name)}`
      return h(
        'section',
        { key: group.name, className: 'docs-family', id, 'aria-labelledby': `${id}-titulo` },
        h(
          'header',
          { className: 'docs-family__head' },
          h('span', { className: 'docs-icon', 'aria-hidden': 'true' }, h(Icon)),
          h(G.Heading, { level: 2, size: 'heading', id: `${id}-titulo`, className: 'docs-family__title' }, group.name),
          h(
            G.Text,
            { as: 'span', tone: 'muted', className: 'docs-family__count' },
            `${group.items.length} ${group.items.length === 1 ? 'componente' : 'componentes'}`,
          ),
        ),
        h(
          'ul',
          { className: 'docs-cards' },
          group.items.map((c) =>
            h(
              'li',
              { key: c.id, id: c.id },
              h(
                Link,
                { to: `/componentes#${c.id}`, className: 'docs-card' },
                h(
                  'span',
                  { className: 'docs-card__preview', inert: true, 'aria-hidden': 'true', ...theme },
                  h('span', { className: 'docs-card__scale' }, staticPreviews.has(c.id) ? null : c.preview),
                ),
                h('span', { className: 'docs-card__name' }, c.name),
                h('span', { className: 'docs-card__text' }, c.description),
              ),
            ),
          ),
        ),
      )
    }),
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

/** /componentes: el índice; /componentes#button, la página de ese componente. */
export default function Components() {
  const { hash } = useLocation()
  const preview = usePreviewTheme()
  const current = components.find((c) => c.id === decodeURIComponent(hash.slice(1)))
  const actions = h(
    G.Stack,
    { direction: 'row', gap: '2', wrap: true },
    h(G.SegmentedControl, {
      label: 'Tema de las vistas previas',
      size: 'sm',
      value: preview.value,
      onValueChange: preview.choose,
      options: [
        { value: 'site', label: 'Grado' },
        { value: 'custom', label: 'Mi tema' },
      ],
    }),
    h(FrameworkSwitch),
  )
  const missing = preview.missing
    ? h(
        G.Alert,
        {
          tone: 'warning',
          title: 'Todavía no has creado un tema',
          action: h(TextLink, { to: '/personalizar' }, 'Créalo en Personalizar'),
        },
        'Vuelve después para ver aquí los componentes con tus colores.',
      )
    : null
  if (current) return h(ComponentPage, { key: current.id, c: current, theme: preview.props, actions })
  return h(ComponentIndex, { theme: preview.props, actions, missing })
}
