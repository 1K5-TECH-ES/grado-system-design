import { createElement as h, useMemo, useState } from 'react'
import * as G from '@1k5-tech-es/grado-react'
import { rich } from '../text.mjs'
import { CodeBlock, Page, useSite } from '../ui.mjs'

const Block = ({ block }) =>
  block.type === 'heading'
    ? h(G.Heading, { level: 3, size: 'lead' }, rich(block.text))
    : block.type === 'list'
      ? h(
          'ul',
          { className: 'docs-list' },
          block.items.map((item, i) => h('li', { key: i }, rich(item))),
        )
      : h(G.Text, null, rich(block.text))

/** Las tareas de «Al actualizar» de una versión: los puntos de la lista que sigue a ese título. */
function upgradeTasks(version) {
  const tasks = []
  let inside = false
  for (const block of version.blocks) {
    if (block.type === 'heading') inside = block.text.startsWith('Al actualizar')
    else if (inside && block.type === 'list') tasks.push(...block.items)
  }
  return tasks
}

/** La primera frase del primer párrafo: el resumen de la versión. */
const summaryOf = (version) => {
  const first = version.blocks.find((block) => block.type === 'paragraph')?.text ?? ''
  const end = first.search(/\.\s/)
  return end > 0 ? first.slice(0, end + 1) : first
}

/**
 * Asistente: «vengo de la versión X». Junta en una lista de tareas todo lo que hay que tocar
 * desde esa versión hasta la actual, de la más antigua a la más nueva, con el comando de migrate.
 */
function UpgradeAssistant({ versions }) {
  const older = versions.slice(1)
  const [from, setFrom] = useState(older[0]?.number ?? '')
  const [done, setDone] = useState(() => new Set())
  const index = versions.findIndex((v) => v.number === from)
  const steps = useMemo(
    () =>
      versions
        .slice(0, Math.max(index, 0))
        .reverse()
        .map((v) => ({ version: v, tasks: upgradeTasks(v) }))
        .filter((step) => step.tasks.length),
    [versions, index],
  )
  const total = steps.reduce((sum, step) => sum + step.tasks.length, 0)
  const toggle = (key, value) =>
    setDone((current) => {
      const next = new Set(current)
      if (value) next.add(key)
      else next.delete(key)
      return next
    })
  return h(
    'section',
    { className: 'docs-upgrade', 'aria-labelledby': 'actualizar-titulo' },
    h(
      'div',
      { className: 'docs-upgrade__head' },
      h(
        'div',
        null,
        h(G.Heading, { level: 2, size: 'heading', id: 'actualizar-titulo' }, 'Actualiza tu aplicación'),
        h(G.Text, { tone: 'muted', size: 'small' }, `Elige la versión que usas y te decimos qué tocar hasta la ${versions[0].number}.`),
      ),
      h(
        G.Field,
        { label: 'Vengo de la versión' },
        h(
          G.Select,
          { value: from, onChange: (event) => setFrom(event.target.value) },
          older.map((v) => h('option', { key: v.id, value: v.number }, v.number)),
        ),
      ),
    ),
    h(CodeBlock, {
      label: 'Primero, lo mecánico: imports, dependencias y clases retiradas',
      code: 'npx @1k5-tech-es/grado migrate --dry\nnpx @1k5-tech-es/grado migrate',
    }),
    total
      ? h(
          'div',
          { className: 'docs-upgrade__tasks' },
          h(G.Text, { size: 'small', tone: 'muted', role: 'status' }, `${done.size} de ${total} hechas`),
          steps.map(({ version, tasks }) =>
            h(
              'div',
              { key: version.id, className: 'docs-upgrade__group' },
              h('p', { className: 'docs-upgrade__version' }, `Al pasar a ${version.number}`),
              h(
                'ul',
                { className: 'docs-upgrade__list' },
                tasks.map((task, i) => {
                  const key = `${version.id}-${i}`
                  return h(
                    'li',
                    { key },
                    h(G.Checkbox, {
                      label: h('span', { className: 'docs-upgrade__task' }, rich(task)),
                      checked: done.has(key),
                      onCheckedChange: (value) => toggle(key, value),
                    }),
                  )
                }),
              ),
            ),
          ),
        )
      : h(G.Text, { tone: 'muted' }, 'Desde esa versión no hay nada que tocar a mano: basta con actualizar los paquetes.'),
  )
}

export default function Changelog() {
  const { intro, versions } = useSite().data.changelog
  return h(
    Page,
    { eyebrow: 'Proyecto', title: 'Cambios', subtitle: intro },
    h(UpgradeAssistant, { versions }),
    h(
      'div',
      { className: 'docs-changelog' },
      h(
        'nav',
        { className: 'docs-changelog__index', 'aria-label': 'Versiones' },
        h(
          G.Nav,
          { label: 'Versiones' },
          versions.map((v) => h(G.NavItem, { key: v.id, href: `#${v.id}`, label: v.number })),
        ),
      ),
      h(
        'div',
        { className: 'docs-changelog__list' },
        versions.map((v, i) => {
          const tasks = upgradeTasks(v)
          return h(
            'article',
            { key: v.id, className: 'docs-release', 'aria-labelledby': v.id },
            h(
              'header',
              { className: 'docs-release__head' },
              h('h2', { id: v.id, className: 'docs-version' }, v.number),
              v.note ? h(G.Badge, { tone: v.note.includes('sin publicar') ? 'warning' : 'neutral' }, v.note) : null,
              tasks.length
                ? h(G.Badge, { tone: 'danger' }, `${tasks.length} ${tasks.length === 1 ? 'cambio' : 'cambios'} al actualizar`)
                : h(G.Badge, { tone: 'success' }, 'Sin cambios que rompan'),
            ),
            h(G.Text, { className: 'docs-release__summary' }, rich(summaryOf(v))),
            h(
              'details',
              { className: 'docs-release__details', open: i === 0 },
              h('summary', null, `Todos los cambios de ${v.number}`),
              h(
                'div',
                { className: 'docs-prose' },
                v.blocks.map((block, n) => h(Block, { key: n, block })),
              ),
            ),
          )
        }),
      ),
    ),
  )
}
