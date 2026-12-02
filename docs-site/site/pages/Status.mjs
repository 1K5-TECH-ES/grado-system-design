import { createElement as h } from 'react'
import * as G from '@1k5-tech-es/grado-react'
import { Page, Section, TextLink, useSite, version } from '../ui.mjs'

const columns = [
  ['react', 'React'],
  ['vue', 'Vue'],
  ['parity', 'Mismo HTML'],
  ['browser', 'Navegador'],
  ['visual', 'Captura'],
  ['guide', 'Guía'],
]
const adoptionTone = { migrando: 'info', adoptada: 'success', pendiente: 'neutral' }
const adoptionLabel = { migrando: 'Migrando', adoptada: 'Adoptada', pendiente: 'Pendiente' }

// «6 · Button, AppShell, Nav…» con la fecha del inventario. Sin inventario, «—».
function componentList(app) {
  const names = Object.keys(app.componentes ?? {})
  if (!names.length) return '—'
  const shown = names.slice(0, 4).join(', ') + (names.length > 4 ? '…' : '')
  return h(
    G.Stack,
    { gap: '1' },
    h('span', null, `${names.length} · ${shown}`),
    app.inventario ? h(G.Text, { size: 'caption', tone: 'muted' }, `Inventario del ${app.inventario}`) : null,
  )
}

const Yes = ({ ok }) => (ok ? h(G.Status, { tone: 'success' }, 'Sí') : h(G.Status, { tone: 'neutral' }, 'No'))

/** Cuántas versiones menores va por detrás una app (0.5.0 frente a 0.9.0: 4). */
function behind(appVersion) {
  if (!appVersion) return null
  const minor = (v) => {
    const [major, min] = String(v).split('.').map(Number)
    return major * 100 + min
  }
  return Math.max(0, minor(version) - minor(appVersion))
}
const behindBadge = (app) => {
  const n = behind(app.version)
  if (n === null) return h(G.Badge, { tone: 'neutral' }, 'Sin Grado')
  if (n === 0) return h(G.Badge, { tone: 'success' }, 'Al día')
  return h(G.Badge, { tone: n === 1 ? 'warning' : 'danger' }, `${n} ${n === 1 ? 'versión' : 'versiones'} por detrás`)
}

export default function Status() {
  const { coverage, apps } = useSite().data
  const countOf = (key) => coverage.filter((row) => row[key]).length
  const gaps = coverage.map((row) => ({ row, missing: columns.filter(([key]) => !row[key]) })).filter((item) => item.missing.length)
  return h(
    Page,
    {
      eyebrow: 'Proyecto',
      title: 'Estado',
      subtitle:
        'Qué está probado de cada componente y qué versión usa cada aplicación. Se genera con la web a partir de los tests del repositorio.',
    },
    h(
      'section',
      { className: 'docs-coverage-bars', 'aria-label': 'Cobertura por tipo de prueba' },
      columns.map(([key, label]) =>
        h(G.Progress, {
          key,
          label,
          value: countOf(key),
          max: coverage.length,
          showLabel: true,
          showValue: true,
          tone: countOf(key) === coverage.length ? 'success' : 'brand',
        }),
      ),
    ),
    h(
      Section,
      {
        id: 'falta',
        title: gaps.length ? `Lo que falta · ${gaps.length}` : 'No falta nada',
        description: gaps.length
          ? 'Componentes a los que les falta alguna prueba o la guía. Es la lista de trabajo para la próxima versión.'
          : `Los ${coverage.length} componentes tienen React, Vue, mismo HTML, navegador, captura y guía.`,
      },
      gaps.length
        ? h(
            'ul',
            { className: 'docs-gaps' },
            gaps.map(({ row, missing }) =>
              h(
                'li',
                { key: row.id },
                h(TextLink, { to: `/componentes#${row.id}` }, row.name),
                h(
                  'span',
                  { className: 'docs-gaps__missing' },
                  missing.map(([key, label]) => h(G.Badge, { key, tone: 'warning' }, `Sin ${label.toLowerCase()}`)),
                ),
              ),
            ),
          )
        : null,
    ),
    h(
      Section,
      {
        id: 'cobertura',
        title: 'Todos los componentes',
        description:
          '**Mismo HTML**: React y Vue generan el mismo marcado (tests de paridad). **Navegador**: teclado, foco y axe-core en claro y en oscuro. **Captura**: tiene su propia captura de referencia en claro y en oscuro (regresión visual). **Figma**: enlace al componente en la librería de diseño, cuando exista.',
      },
      h(
        'details',
        { className: 'docs-status-details' },
        h('summary', null, `Ver la tabla de los ${coverage.length} componentes`),
        h(
          G.Table,
          { caption: 'Cobertura de cada componente', compact: true, className: 'docs-status-table' },
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              h('th', { scope: 'col' }, 'Componente'),
              columns.map(([key, label]) => h('th', { key, scope: 'col' }, label)),
              h('th', { scope: 'col' }, 'Figma'),
            ),
          ),
          h(
            'tbody',
            null,
            coverage.map((row) =>
              h(
                'tr',
                { key: row.id },
                h('th', { scope: 'row' }, h(TextLink, { to: `/componentes#${row.id}` }, row.name)),
                columns.map(([key]) => h('td', { key }, h(Yes, { ok: row[key] }))),
                h('td', null, row.figma ? h(G.Link, { href: row.figma, external: true }, 'Abrir') : '—'),
              ),
            ),
          ),
        ),
      ),
    ),
    h(
      Section,
      {
        id: 'adopcion',
        title: 'Adopción por aplicación',
        description: `Sale de \`docs-site/adoption.json\`. \`npx @1k5-tech-es/grado usage --adoption …\` cuenta los componentes de cada app; el estado se mantiene a mano. Versión actual de Grado: ${version}.`,
      },
      h(
        G.Table,
        { caption: 'Aplicaciones que usan Grado' },
        h(
          'thead',
          null,
          h(
            'tr',
            null,
            h('th', { scope: 'col' }, 'Aplicación'),
            h('th', { scope: 'col' }, 'Estado'),
            h('th', { scope: 'col' }, 'Versión'),
            h('th', { scope: 'col' }, 'Al día'),
            h('th', { scope: 'col' }, 'Componentes'),
            h('th', { scope: 'col' }, 'Detalle'),
          ),
        ),
        h(
          'tbody',
          null,
          apps.map((app) =>
            h(
              'tr',
              { key: app.app },
              h('th', { scope: 'row' }, app.app),
              h('td', null, h(G.Badge, { tone: adoptionTone[app.estado] ?? 'neutral' }, adoptionLabel[app.estado] ?? app.estado)),
              h('td', null, app.version ? h('code', null, app.version) : '—'),
              h('td', null, behindBadge(app)),
              h('td', null, componentList(app)),
              h('td', null, app.detalle || '—'),
            ),
          ),
        ),
      ),
    ),
  )
}
