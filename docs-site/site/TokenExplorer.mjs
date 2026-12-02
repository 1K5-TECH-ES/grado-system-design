// Explorador de tokens de Fundamentos: buscador, grupos y copiar al hacer clic. Cada color con su
// valor en claro y en oscuro; el resto, con su valor. Todo sale de @1k5-tech-es/grado/tokens.
import { createElement as h, useMemo, useState } from 'react'
import * as G from '@1k5-tech-es/grado-react'
import * as T from '@1k5-tech-es/grado/tokens'
import raw from '@1k5-tech-es/grado/tokens.json' with { type: 'json' }

const { light, dark } = T.themes.grado
const entries = (object, prefix) => Object.entries(object ?? {}).map(([name, value]) => [`--k5-${prefix}${name}`, value])

/** Todos los tokens con su grupo: [grupo, nombre, claro, oscuro]. */
const ALL = [
  ...Object.keys(light.color).map((name) => ['Color', `--k5-${name}`, light.color[name], dark.color[name]]),
  ...Object.keys(light.shadow).map((name) => ['Sombra', `--k5-shadow-${name}`, light.shadow[name], dark.shadow?.[name]]),
  ...entries(raw.state?.values, 'state-').map(([name, value]) => ['Estado', name, value]),
  ...Object.entries(light.size).map(([name, value]) => [name.startsWith('radius') ? 'Radio' : 'Tamaño', `--k5-${name}`, value]),
  ...entries(T.typography, '').map(([name, value]) => ['Texto', name, value]),
  ...entries(T.space, 'space-').map(([name, value]) => ['Espacio', name, value]),
  ...entries(T.motion, '').map(([name, value]) => ['Movimiento', name, value]),
].map(([group, name, value, darkValue]) => ({ group, name, value: String(value), dark: darkValue ? String(darkValue) : null }))

const GROUPS = ['Todos', ...new Set(ALL.map((token) => token.group))]
const isColor = (value) => /^#[0-9a-f]{3,8}$/i.test(value)

export function TokenExplorer() {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('Todos')
  const q = query
    .trim()
    .toLowerCase()
    .replace(/^--k5-/, '')
  const shown = useMemo(
    () =>
      ALL.filter(
        (t) => (group === 'Todos' || t.group === group) && (!q || `${t.name} ${t.value} ${t.dark ?? ''}`.toLowerCase().includes(q)),
      ),
    [q, group],
  )
  return h(
    'div',
    { className: 'docs-tokens' },
    h(
      'div',
      { className: 'docs-tokens__bar' },
      h(G.SearchInput, {
        label: 'Buscar un token',
        placeholder: 'Buscar por nombre o valor: brand, radius, #F7F7F5…',
        value: query,
        onValueChange: setQuery,
        onClear: () => setQuery(''),
      }),
      h(
        'div',
        { className: 'docs-env__options', role: 'group', 'aria-label': 'Grupo de tokens' },
        GROUPS.map((name) =>
          h(
            'button',
            { key: name, type: 'button', className: 'docs-env__option', 'aria-pressed': name === group, onClick: () => setGroup(name) },
            name,
          ),
        ),
      ),
    ),
    h(G.Text, { size: 'small', tone: 'muted', role: 'status' }, `${shown.length} de ${ALL.length} tokens · pulsa el nombre para copiarlo`),
    h(
      'div',
      { className: 'docs-tokens__list' },
      h(
        G.Table,
        { caption: 'Tokens de Grado', compact: true },
        h(
          'thead',
          null,
          h('tr', null, h('th', { scope: 'col' }, 'Token'), h('th', { scope: 'col' }, 'Claro'), h('th', { scope: 'col' }, 'Oscuro')),
        ),
        h(
          'tbody',
          null,
          shown.slice(0, 120).map((t) =>
            h(
              'tr',
              { key: t.name },
              h(
                'td',
                null,
                h(G.CopyButton, {
                  value: `var(${t.name})`,
                  size: 'sm',
                  label: t.name,
                  copiedLabel: 'Copiado',
                  className: 'docs-tokens__copy',
                }),
              ),
              h('td', null, h(TokenValue, { value: t.value })),
              h('td', null, t.dark ? h(TokenValue, { value: t.dark }) : h('span', { className: 'tp-muted' }, 'igual')),
            ),
          ),
        ),
      ),
    ),
    shown.length > 120 ? h(G.Text, { size: 'small', tone: 'muted' }, 'Hay más: afina la búsqueda o elige un grupo.') : null,
    shown.length === 0
      ? h(G.EmptyState, { compact: true, title: 'Ningún token coincide', description: 'Prueba con otra palabra, como «muted» o «radius».' })
      : null,
  )
}

const TokenValue = ({ value }) =>
  h(
    'span',
    { className: 'docs-tokens__value' },
    isColor(value) ? h('i', { style: { background: value }, 'aria-hidden': 'true' }) : null,
    h('code', null, value.length > 60 ? `${value.slice(0, 57)}…` : value),
  )
