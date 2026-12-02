// Armazón de la web: el AppShell de Grado, como el de cualquier aplicación. La búsqueda es
// CommandPalette, el modo claro u oscuro es un SegmentedControl y la navegación usa NavLink.
import { createElement as h, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import * as G from '@1k5-tech-es/grado-react'
import { GradoMark } from '../brand.mjs'
import { icons } from './icons.mjs'
import { routes, searchGroups } from './routes.mjs'
import { storage, useSite } from './ui.mjs'

const root = () => (typeof document === 'undefined' ? null : document.documentElement)

/**
 * Modo claro u oscuro de toda la web: Grado tiene un solo diseño desde 0.10. theme.js lo aplica
 * antes de pintar; aquí se cambia.
 */
export function useAppearance() {
  const [mode, setModeState] = useState(() => (root()?.classList.contains('dark') ? 'dark' : 'light'))
  // Los dos controles (cabecera y pie de la barra lateral) se enteran del cambio del otro.
  useEffect(() => {
    const observer = new MutationObserver(() => setModeState(root().classList.contains('dark') ? 'dark' : 'light'))
    observer.observe(root(), { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])
  const setMode = (value) => {
    root().classList.toggle('dark', value === 'dark')
    storage.save('grado-docs-mode', value)
  }
  return { mode, setMode }
}

function AppearanceSwitches() {
  const { mode, setMode } = useAppearance()
  return h(
    'div',
    { className: 'docs-switches' },
    h(G.SegmentedControl, {
      label: 'Modo de color',
      size: 'sm',
      value: mode,
      onValueChange: setMode,
      options: [
        { value: 'light', label: 'Claro' },
        { value: 'dark', label: 'Oscuro' },
      ],
    }),
  )
}

const brand = h(
  Link,
  { to: '/', className: 'docs-brand', 'aria-label': 'Grado, sistema de diseño. Inicio' },
  h(GradoMark, { className: 'docs-brand__mark', 'aria-hidden': 'true' }),
  h(
    'span',
    { className: 'docs-brand__text' },
    h('span', { className: 'docs-brand__name' }, 'Grado'),
    h('span', { className: 'docs-brand__tag' }, 'Sistema de diseño'),
  ),
)

function Sidebar() {
  const { families } = useSite().data
  const total = families.reduce((sum, group) => sum + group.items.length, 0)
  const location = useLocation()
  const current = location.pathname === '/componentes' ? decodeURIComponent(location.hash.slice(1)) : ''
  const groupOf = (id) => families.find((group) => group.items.some((c) => c.id === id))?.name
  const currentGroup = groupOf(current)
  const [open, setOpen] = useState(() => new Set())
  // Al llegar al ancla de un componente se abre su grupo.
  useEffect(() => {
    if (currentGroup) setOpen((set) => (set.has(currentGroup) ? set : new Set(set).add(currentGroup)))
  }, [currentGroup])
  const toggle = (name, value) =>
    setOpen((set) => {
      const next = new Set(set)
      if (value) next.add(name)
      else next.delete(name)
      return next
    })
  const item = (key) => {
    const route = routes.find((r) => r.key === key)
    return h(G.NavItem, {
      key: route.key,
      as: NavLink,
      to: route.path,
      end: true,
      label: route.label,
      icon: route.icon,
      badge: route.key === 'components' ? total : route.badge,
    })
  }
  // Tres grupos por tarea: empezar y entender (Guía), elegir piezas (Biblioteca), seguir el proyecto.
  return h(
    G.Nav,
    { label: 'Documentación' },
    h(G.NavSection, { title: 'Guía' }, ['home', 'installation', 'foundations', 'customize'].map(item)),
    h(
      G.NavSection,
      { title: 'Biblioteca' },
      item('components'),
      families.map((group) =>
        h(
          G.NavGroup,
          {
            key: group.name,
            label: group.name,
            icon: icons[group.name],
            active: currentGroup === group.name,
            open: open.has(group.name),
            onOpenChange: (value) => toggle(group.name, value),
          },
          group.items.map((c) =>
            h(G.NavItem, {
              key: c.id,
              as: Link,
              to: `/componentes#${c.id}`,
              label: c.name,
              'aria-current': current === c.id ? 'location' : undefined,
            }),
          ),
        ),
      ),
    ),
    h(G.NavSection, { title: 'Proyecto' }, ['status', 'changelog'].map(item)),
  )
}

/** Versión en la cabecera: la última del registro de cambios, con su estado, y enlace a Cambios. */
function VersionChip() {
  const latest = useSite().data.changelog.versions[0]
  if (!latest) return null
  return h(
    Link,
    { to: '/cambios', className: 'docs-version-chip', title: 'Ver los cambios de esta versión' },
    h('span', null, latest.number),
    latest.note ? h('span', { className: 'docs-version-chip__note' }, latest.note) : null,
  )
}

export function Layout({ children }) {
  const { families } = useSite().data
  const groups = useMemo(() => searchGroups(families), [families])
  const navigate = useNavigate()
  const [searching, setSearching] = useState(false)
  // «/» abre la búsqueda fuera de los campos; Ctrl/⌘ + K lo gestiona CommandPalette.
  useEffect(() => {
    const onKey = (event) => {
      const typing = event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable]')
      if (event.key !== '/' || typing || event.ctrlKey || event.metaKey || event.altKey) return
      event.preventDefault()
      setSearching(true)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
  const switches = h(AppearanceSwitches)
  return h(
    G.AppShell,
    {
      className: 'docs-shell',
      brand,
      search: h(G.AppSearch, {
        label: 'Buscar componentes y guías',
        shortcut: '/',
        'aria-haspopup': 'dialog',
        onClick: () => setSearching(true),
      }),
      actions: h('div', { className: 'docs-header-actions' }, h(VersionChip), switches),
      sidebar: h(Sidebar),
      sidebarFooter: h('div', { className: 'docs-sidebar-footer' }, switches),
    },
    children,
    h(G.CommandPalette, {
      groups,
      open: searching,
      onOpenChange: setSearching,
      label: 'Buscar en la documentación',
      placeholder: 'Buscar componentes y guías…',
      emptyLabel: 'No hay resultados.',
      onSelect: (to) => navigate(to),
    }),
    // Un solo Toaster para toda la web: lo usan las demos de toast().
    h(G.Toaster),
  )
}
