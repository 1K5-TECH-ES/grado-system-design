// Configurador de temas de la web («Personalizar»).
// Controles y vista previa con los componentes de @1k5-tech-es/grado-react; solo el marco
// de la vista previa, las muestras de color y las miniaturas de estilo son de la web.
import { createElement as h, useEffect, useId, useMemo, useRef, useState } from 'react'
import * as G from '@1k5-tech-es/grado-react'
import { density as DENSITY_SIZES, themes } from '@1k5-tech-es/grado/tokens'
import { GradoLogo } from './brand.mjs'
import { CodeBlock, TextLink } from './site/ui.mjs'
import {
  DEFAULTS,
  DENSITIES,
  FONTS,
  PRESETS,
  PRIMARY_MODES,
  RADIUS_STEPS,
  VARIANTS,
  contrastChecks,
  cssVariables,
  decodeTheme,
  fixBrand,
  hexToHsl,
  hslToHex,
  installSteps,
  normalizeHex,
  radiusPx,
  resolveTheme,
  themeCss,
  withPrimary,
} from './palette.mjs'

export const STORAGE_KEY = 'grado-docs-custom-theme'
const icon =
  (paths, strokeWidth = 2) =>
  (props) =>
    h(
      'svg',
      {
        ...props,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      paths.map((d) => h('path', { key: d, d })),
    )
const plus = icon(['M12 5v14', 'M5 12h14'])
const downloadIcon = icon(['M12 4v12', 'm7 11 5 5 5-5', 'M5 20h14'])
const pasteIcon = icon(['M9 3h6v4H9z', 'M15 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2'])
const resetIcon = icon(['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5'])
const wandIcon = icon(['m15 4 5 5L9 20H4v-5z', 'M13 6l5 5'])

const store = {
  read() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    } catch {
      return null
    }
  },
  write(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      /* sin almacenamiento local: se sigue sin recordar */
    }
  },
  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* sin almacenamiento local: se sigue sin recordar */
    }
  },
}

/** Tema guardado para pintar las vistas previas de Componentes. */
export function savedThemeVariables(mode) {
  const saved = store.read()
  const config = saved && decodeTheme(saved.code)
  if (!config) return null
  const theme = resolveTheme(config)
  return { code: theme.code, font: theme.font, vars: cssVariables(theme.tokens, mode) }
}

/** Añade a la página la hoja de Google Fonts de cada fuente que aún no la tenga. */
export function loadFonts(fonts) {
  for (const font of fonts) {
    if (!font.href || document.querySelector(`link[href="${font.href}"]`)) continue
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: font.href }))
  }
}

/**
 * Variables de la vista previa: todos los colores y sombras de Grado para ese modo, las alturas
 * de control de la densidad y, encima, los colores del tema. Así la vista previa clara no hereda
 * tarjetas, textos ni sombras del modo oscuro de la página.
 */
function previewVariables(theme, mode) {
  const out = {}
  const grado = themes.grado[mode]
  for (const [name, value] of Object.entries(grado.color)) out[`--k5-${name}`] = value
  for (const [name, value] of Object.entries(grado.shadow ?? {})) out[`--k5-shadow-${name}`] = value
  for (const [name, value] of Object.entries(themes.grado.light.size)) if (name.startsWith('control-h')) out[`--k5-${name}`] = value
  for (const [name, value] of Object.entries(DENSITY_SIZES[theme.density.id] ?? {})) out[`--k5-${name}`] = value
  return { ...out, ...cssVariables(theme.tokens, mode) }
}

/** El lienzo de la vista previa toma la arena del modo que se ve, no la del modo de la página. */
const stageVariables = (mode) =>
  mode === 'both'
    ? undefined
    : Object.fromEntries(['muted', 'muted-foreground'].map((name) => [`--k5-${name}`, themes.grado[mode].color[name]]))

function downloadFile(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/css' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

/** Muestras de una paleta: marca, tinte, acento y destacado. */
function Swatches({ colors }) {
  const list = [colors.primary, colors.soft, colors.accent, colors.highlight]
  return h(
    'span',
    { className: 'swatches', 'aria-hidden': 'true' },
    list.map((color, i) => h('i', { key: i, style: { background: color } })),
  )
}

/** Grupo de controles del estudio: título pequeño, contenido y una nota opcional. */
function ControlGroup({ id, title, note, action, children }) {
  return h(
    'section',
    { className: 'studio-group', 'aria-labelledby': `${id}-titulo` },
    h('div', { className: 'studio-group__head' }, h('h2', { id: `${id}-titulo` }, title), action ?? null),
    children,
    note ? h('p', { className: 'field-note' }, note) : null,
  )
}

/**
 * Color de marca: muestra con el selector del sistema, HEX editable, tono, intensidad y luz con
 * deslizadores y colores sugeridos. Mover un deslizador cambia el HEX y al revés.
 */
function BrandControls({ value, draft, onDraft, onPick }) {
  const invalid = draft !== value && normalizeHex(draft) === null
  const { h: hue, s: sat, l: light } = hexToHsl(value)
  const slide = (patch) => {
    const next = { h: hue, s: sat, l: light, ...patch }
    onPick(hslToHex(next.h, next.s, next.l))
  }
  return h(
    'div',
    { className: 'brand-controls' },
    h(
      'div',
      { className: 'brand-controls__top' },
      h(
        'label',
        { className: 'color-swatch', style: { background: value }, title: 'Abrir el selector de color' },
        h('input', {
          type: 'color',
          value: value.toLowerCase(),
          'aria-label': 'Color de marca: selector del sistema',
          onChange: (event) => onPick(event.target.value),
        }),
      ),
      h(
        G.Field,
        { label: 'HEX', error: invalid ? 'Seis cifras, por ejemplo #5C068C.' : undefined },
        h(G.Input, {
          value: draft,
          spellCheck: false,
          autoComplete: 'off',
          maxLength: 7,
          invalid,
          className: 'color-field__hex',
          onChange: (event) => onDraft(event.target.value),
        }),
      ),
    ),
    h(
      'div',
      { className: 'brand-slider brand-slider--hue' },
      h('span', { className: 'brand-slider__label', 'aria-hidden': 'true' }, 'Tono'),
      h(G.Slider, {
        label: 'Tono',
        min: 0,
        max: 359,
        value: hue,
        showValue: true,
        formatValue: (n) => `${n}°`,
        onValueChange: (n) => slide({ h: n }),
      }),
    ),
    h(
      'div',
      {
        className: 'brand-slider',
        style: { '--brand-track': `linear-gradient(90deg, ${hslToHex(hue, 8, light)}, ${hslToHex(hue, 95, light)})` },
      },
      h('span', { className: 'brand-slider__label', 'aria-hidden': 'true' }, 'Intensidad'),
      h(G.Slider, {
        label: 'Intensidad',
        min: 8,
        max: 95,
        value: sat,
        showValue: true,
        unit: '%',
        onValueChange: (n) => slide({ s: n }),
      }),
    ),
    h(
      'div',
      {
        className: 'brand-slider',
        style: { '--brand-track': `linear-gradient(90deg, ${hslToHex(hue, sat, 12)}, ${hslToHex(hue, sat, 62)})` },
      },
      h('span', { className: 'brand-slider__label', 'aria-hidden': 'true' }, 'Luz'),
      h(G.Slider, {
        label: 'Luz',
        min: 12,
        max: 62,
        value: Math.min(62, Math.max(12, light)),
        showValue: true,
        unit: '%',
        onValueChange: (n) => slide({ l: n }),
      }),
    ),
    h(
      'div',
      { className: 'preset-row', role: 'group', 'aria-label': 'Colores sugeridos' },
      PRESETS.map((preset) =>
        h('button', {
          key: preset.hex,
          type: 'button',
          className: 'preset-dot',
          title: preset.name,
          'aria-label': preset.name,
          'aria-pressed': preset.hex === value,
          style: { background: preset.hex },
          onClick: () => onPick(preset.hex),
        }),
      ),
    ),
  )
}

/** Paletas de acento, compactas: muestras y nombre; la descripción va en el título. */
function PaletteChips({ palettes, current, onSelect }) {
  return h(
    'div',
    { className: 'palette-chips', role: 'group', 'aria-label': 'Paleta de acento' },
    palettes.map((item) =>
      h(
        'button',
        {
          key: item.id,
          type: 'button',
          className: 'palette-chip',
          'aria-pressed': item === current,
          title: `${item.description} Acento ${item.colors.accent} · destacado ${item.colors.highlight}`,
          onClick: () => onSelect(item),
        },
        h(Swatches, { colors: item.colors }),
        h('span', null, item.name),
      ),
    ),
  )
}

const installations = [
  ['Casa Martín', 'Valencia', '8,4', 'Conectada', 'success'],
  ['Nave Ruiz', 'Sevilla', '42,0', 'En obra', 'brand'],
  ['Ático Soler', 'Madrid', '5,2', 'Pendiente', 'neutral'],
]
const production = [
  { mes: 'Jun', auto: 610, bateria: 240, red: 180 },
  { mes: 'Jul', auto: 680, bateria: 260, red: 210 },
  { mes: 'Ago', auto: 650, bateria: 250, red: 190 },
  { mes: 'Sep', auto: 520, bateria: 210, red: 150 },
]

function PreviewPanel() {
  return h(
    'div',
    { className: 'tp-main' },
    h(G.PageHeader, {
      as: 'h3',
      title: 'Instalaciones',
      subtitle: 'Seguimiento de obras en curso',
      actions: h('div', { className: 'demo-row' }, h(G.Button, { variant: 'secondary' }, 'Exportar'), h(G.Button, { icon: plus }, 'Nueva')),
    }),
    h(
      G.KpiGroup,
      null,
      h(G.Kpi, { label: 'Activas', value: '128', change: 10, previous: '116', trend: [96, 104, 101, 110, 116, 128] }),
      h(G.Kpi, { label: 'Potencia', value: '1.042', hint: 'kWp instalados' }),
      h(G.Kpi, { label: 'Incidencias', value: '3', change: -25, better: 'lower', previous: '4', trend: [6, 5, 7, 4, 4, 3] }),
    ),
    h(
      'div',
      { className: 'tp-grid' },
      h(
        G.Card,
        null,
        h(G.CardHeader, null, h(G.CardTitle, { as: 'h4' }, 'Últimas instalaciones')),
        h(
          G.Table,
          { compact: true },
          h('thead', null, h('tr', null, h('th', null, 'Cliente'), h('th', { className: 'k5-num' }, 'kWp'), h('th', null, 'Estado'))),
          h(
            'tbody',
            null,
            installations.map(([name, city, kwp, status, tone]) =>
              h(
                'tr',
                { key: name },
                h('td', null, h('strong', null, name), h('br'), h('span', { className: 'tp-muted' }, city)),
                h('td', { className: 'k5-num' }, kwp),
                h('td', null, h(G.Status, { tone }, status)),
              ),
            ),
          ),
        ),
      ),
      h(
        G.Card,
        null,
        h(
          G.CardContent,
          { className: 'tp-form' },
          h(G.Field, { label: 'Potencia instalada' }, h(G.Input, { defaultValue: '8,4', suffix: 'kWp', inputMode: 'decimal' })),
          h(G.Switch, { label: 'Incluir batería', defaultChecked: true }),
          h(G.Progress, { label: 'Obra completada', value: 68, showLabel: true, showValue: true }),
          h(G.Button, { block: true }, 'Guardar cambios'),
        ),
      ),
    ),
    h(
      G.Card,
      null,
      h(
        G.CardContent,
        null,
        h(G.BarChart, {
          title: 'Energía por origen',
          description: 'kWh al mes · datos de ejemplo',
          categoryKey: 'mes',
          categoryLabel: 'Mes',
          unit: 'kWh',
          stacked: true,
          height: 150,
          data: production,
          series: [
            { key: 'auto', label: 'Autoconsumo' },
            { key: 'bateria', label: 'Batería' },
            { key: 'red', label: 'Excedentes' },
          ],
        }),
      ),
    ),
  )
}

function PreviewComponents() {
  return h(
    'div',
    { className: 'tp-main tp-components' },
    h(
      'div',
      { className: 'demo-row' },
      h(G.Button, null, 'Principal'),
      h(G.Button, { variant: 'secondary' }, 'Secundario'),
      h(G.Button, { variant: 'ghost' }, 'Fantasma'),
      h(G.Button, { variant: 'link' }, 'Enlace'),
    ),
    h(
      'div',
      { className: 'demo-row' },
      h(G.Badge, { tone: 'success' }, 'Conectada'),
      h(G.Badge, { tone: 'brand' }, 'En obra'),
      h(G.Badge, { tone: 'neutral' }, 'Pendiente'),
      h(G.Badge, { tone: 'warning' }, 'Revisar'),
      h(G.Badge, { tone: 'highlight' }, 'Nuevo'),
      h(G.Tag, { onRemove: () => {} }, 'Valencia'),
      h(G.Status, { tone: 'brand', pulse: true }, 'En curso'),
    ),
    h(
      G.Alert,
      { tone: 'info', title: 'Visita técnica el martes', role: 'none' },
      'El texto de color sobre su tinte usa la escala tonal del tema: llega al contraste mínimo.',
    ),
    h(
      'div',
      { className: 'tp-components__form' },
      h(G.Field, { label: 'Cliente' }, h(G.Input, { placeholder: 'Buscar cliente…' })),
      h(
        'div',
        { className: 'tp-components__checks' },
        h(G.Checkbox, { label: 'Notificar al cliente', defaultChecked: true }),
        h(G.Switch, { label: 'Incluir batería', defaultChecked: true }),
      ),
    ),
    h(G.Tabs, {
      label: 'Pestañas de ejemplo',
      defaultValue: 'resumen',
      items: [
        {
          value: 'resumen',
          label: 'Resumen',
          content: h(
            'p',
            { className: 'tp-muted' },
            'Los enlaces, los focos y los tintes de marca usan tu color; los botones principales van en tinta.',
          ),
        },
        { value: 'documentos', label: 'Documentos', content: h('p', { className: 'tp-muted' }, 'Sin documentos.') },
        { value: 'historial', label: 'Historial', content: h('p', { className: 'tp-muted' }, 'Sin cambios.') },
      ],
    }),
    h(
      'div',
      { className: 'tp-components__footer' },
      h(G.Progress, { label: 'Documentación', value: 3, max: 5, steps: 5, showLabel: true, showValue: true }),
      h(G.Pagination, { total: 48, pageSize: 10, defaultPage: 2, label: 'Paginación de ejemplo' }),
    ),
  )
}

const tickets = [
  ['K5-4821', 'El inversor no se conecta tras el corte de luz', 'Inversor', 'danger', 'Marta Ruiz'],
  ['K5-4819', 'Ampliación de 6,2 a 8,4 kWp: ¿nueva legalización?', 'Legalización', 'brand', 'Ana Pérez'],
  ['K5-4815', 'Cambio de titular del contrato de compensación', 'Facturación', 'neutral', 'Luis Fernández'],
  ['K5-4812', 'Presupuesto de cargador para garaje comunitario', 'Oferta', 'highlight', ''],
]

/** Bandeja de trabajo: cabecera, pestañas, tabla con etiquetas, fila elegida y enlaces. */
function PreviewInbox() {
  return h(
    'div',
    { className: 'tp-main' },
    h(G.PageHeader, {
      as: 'h3',
      title: 'Tickets',
      subtitle: '24 abiertos · 3 vencen hoy',
      actions: h(
        'div',
        { className: 'demo-row' },
        h(G.Button, { variant: 'secondary' }, 'Vista'),
        h(G.Button, { icon: plus }, 'Nuevo ticket'),
      ),
    }),
    h(G.Tabs, {
      label: 'Bandejas de ejemplo',
      defaultValue: 'abiertos',
      items: [
        { value: 'abiertos', label: 'Abiertos', content: null },
        { value: 'mios', label: 'Míos', content: null },
        { value: 'cerrados', label: 'Cerrados', content: null },
      ],
    }),
    h(
      G.Table,
      null,
      h('thead', null, h('tr', null, h('th', null, 'Ticket'), h('th', null, 'Asunto'), h('th', null, 'Etiqueta'), h('th', null, 'Agente'))),
      h(
        'tbody',
        null,
        tickets.map(([id, subject, tag, tone, agent], index) =>
          h(
            'tr',
            { key: id, 'data-selected': index === 0 ? 'true' : undefined },
            h('td', { className: 'tp-muted tp-nowrap' }, id),
            h('td', null, subject),
            h('td', null, h(G.Badge, { tone }, tag)),
            h('td', null, agent ? h(G.Avatar, { name: agent, size: 'sm' }) : h('span', { className: 'tp-muted' }, '—')),
          ),
        ),
      ),
    ),
    h(
      'p',
      { className: 'tp-muted' },
      'Ver el ',
      h(G.Link, { href: '#' }, 'historial completo'),
      ' o ',
      h(G.Link, { href: '#' }, 'exportar a CSV'),
      '.',
    ),
  )
}

/** Formulario: aviso de marca, campos (uno con el foco), opciones, interruptor y acciones. */
function PreviewForm() {
  return h(
    'div',
    { className: 'tp-main' },
    h(G.PageHeader, { as: 'h3', title: 'Alta de cliente', subtitle: 'Autoconsumo residencial' }),
    h(G.Banner, { tone: 'brand', role: 'none', title: 'Datos del catastro cargados' }, 'Revisa la dirección antes de guardar.'),
    h(
      'div',
      { className: 'tp-form-grid' },
      h(G.Field, { label: 'Nombre' }, h(G.Input, { defaultValue: 'Carmen Ruiz' })),
      h(
        G.Field,
        { label: 'Correo', hint: 'Le enviaremos la oferta.' },
        h(G.Input, { defaultValue: 'carmen.ruiz@ejemplo.es', className: 'tp-focus' }),
      ),
      h(G.Field, { label: 'Potencia' }, h(G.Input, { defaultValue: '6,2', suffix: 'kWp', inputMode: 'decimal' })),
      h(
        G.Field,
        { label: 'Cubierta' },
        h(G.Select, { defaultValue: 'teja' }, h('option', { value: 'teja' }, 'Teja cerámica'), h('option', { value: 'chapa' }, 'Chapa')),
      ),
    ),
    h(G.RadioGroup, {
      label: 'Pago',
      orientation: 'horizontal',
      defaultValue: 'unico',
      options: [
        { value: 'unico', label: 'Pago único' },
        { value: 'financiado', label: 'Financiado' },
      ],
    }),
    h(
      'div',
      { className: 'tp-components__checks' },
      h(G.Checkbox, { label: 'Incluir batería de 10 kWh', defaultChecked: true }),
      h(G.Switch, { label: 'Avisos por correo', defaultChecked: true }),
    ),
    h(
      'div',
      { className: 'demo-row tp-actions' },
      h(G.Button, { variant: 'secondary' }, 'Cancelar'),
      h(G.Button, { variant: 'soft' }, 'Guardar borrador'),
      h(G.Button, null, 'Dar de alta'),
    ),
  )
}

const SCENES = {
  inbox: { label: 'Bandeja', nav: 'Tickets', render: PreviewInbox },
  form: { label: 'Formulario', nav: 'Clientes', render: PreviewForm },
  panel: { label: 'Energía', nav: 'Energía', render: PreviewPanel },
  components: { label: 'Componentes', nav: 'Ajustes', render: PreviewComponents },
}

/** Aplicación de ejemplo con el tema: componentes reales de Grado con las variables del tema. */
function ThemePreview({ theme, mode, scene }) {
  const current = SCENES[scene] ?? SCENES.inbox
  const nav = h(
    G.Nav,
    { label: 'Navegación de ejemplo' },
    ['Tickets', 'Clientes', 'Energía', 'Ajustes'].map((label) =>
      h(G.NavItem, {
        key: label,
        as: 'button',
        type: 'button',
        label,
        active: label === current.nav,
        badge: label === 'Tickets' ? 24 : undefined,
      }),
    ),
  )
  return h(
    'div',
    {
      className: `theme-preview${mode === 'dark' ? ' dark' : ''}`,
      'data-k5-density': theme.density.id === 'default' ? undefined : theme.density.id,
      style: { ...previewVariables(theme, mode), fontFamily: theme.font.stack },
    },
    h(
      'div',
      { className: 'tp-header' },
      h(GradoLogo, { className: 'tp-logo' }),
      h('span', { className: 'tp-product' }, 'Mi aplicación'),
      h(G.Avatar, { name: 'Lucía Fernández', size: 'sm' }),
    ),
    h('div', { className: 'tp-sidebar' }, nav),
    h(current.render),
  )
}

/**
 * Contraste, compacto: una fila por combinación con muestra, ratio y resultado. Si el texto sobre
 * la marca no llega, «Arreglar» ajusta su luz sin cambiar el tono; si solo lo arregla la variante,
 * se ofrece «Alto contraste».
 */
function ContrastPanel({ theme, onFixBrand, onHighContrast }) {
  const checks = contrastChecks(theme)
  const count = (status) => checks.filter((item) => item.status === status).length
  const warnings = count('warning'),
    fails = count('fail')
  const brandFails = checks.some((item) => !item.pass && !item.ui && item.label.startsWith('Texto sobre el color de marca'))
  const summary = fails
    ? `${fails} por arreglar`
    : warnings
      ? `Todo el texto cumple · ${warnings} ${warnings === 1 ? 'aviso' : 'avisos'}`
      : 'Todo cumple'
  return h(
    'section',
    { className: 'contrast-panel', 'aria-labelledby': 'cfg-contraste' },
    h(
      'div',
      { className: 'contrast-panel__head' },
      h('h3', { id: 'cfg-contraste' }, 'Contraste'),
      h(G.Badge, { tone: fails ? 'danger' : warnings ? 'warning' : 'success' }, summary),
      h(
        'div',
        { className: 'contrast-panel__actions' },
        brandFails && h(G.Button, { size: 'sm', icon: wandIcon, onClick: onFixBrand }, 'Arreglar la marca'),
        onHighContrast && h(G.Button, { variant: 'secondary', size: 'sm', onClick: onHighContrast }, 'Probar «Alto contraste»'),
      ),
    ),
    h(
      'ul',
      { className: 'contrast-list' },
      checks.map((item) =>
        h(
          'li',
          { key: `${item.mode}-${item.label}` },
          h(
            'span',
            { className: 'contrast-sample', style: { background: item.background, color: item.foreground }, 'aria-hidden': 'true' },
            item.ui ? '●' : 'Aa',
          ),
          h('span', { className: 'contrast-label' }, item.label, h('span', null, item.mode === 'dark' ? 'Oscuro' : 'Claro')),
          h('span', { className: 'contrast-value' }, item.text),
          h(G.Badge, { tone: item.tone }, item.tag),
        ),
      ),
    ),
  )
}

function initialConfig() {
  const fromHash = decodeTheme(decodeURIComponent(location.hash.slice(1)))
  if (fromHash) return fromHash
  const saved = store.read()
  return (saved && decodeTheme(saved.code)) || DEFAULTS
}

/** Cuántos ajustes se separan de Grado: marca, acento, variante, radio, fuente, densidad y botón. */
const differences = (c) =>
  [
    c.primary !== DEFAULTS.primary,
    c.accent !== DEFAULTS.accent,
    c.variant !== DEFAULTS.variant,
    radiusPx(c.radius) !== radiusPx(DEFAULTS.radius),
    c.font !== DEFAULTS.font,
    c.density !== DEFAULTS.density,
    c.primaryMode !== DEFAULTS.primaryMode,
    c.dark !== DEFAULTS.dark,
  ].filter(Boolean).length

export function Configurator() {
  const [config, setConfig] = useState(DEFAULTS)
  const [draftHex, setDraftHex] = useState(DEFAULTS.primary)
  const [view, setView] = useState('light')
  const [scene, setScene] = useState('inbox')
  const [framework, setFramework] = useState('react')
  const [styles, setStyles] = useState('tailwind4')
  const [importOpen, setImportOpen] = useState(false)
  const [code, setCode] = useState(''),
    [codeError, setCodeError] = useState('')
  const importForm = useId()
  const loaded = useRef(false)

  const apply = (next) => {
    setConfig({ ...DEFAULTS, ...next })
    setDraftHex(next.primary)
  }
  // El tema guardado o el del enlace se aplican tras montar, para no desajustar el HTML generado.
  useEffect(() => {
    apply(initialConfig())
    loadFonts(FONTS)
    try {
      setFramework(localStorage.getItem('grado-docs-framework') === 'vue' ? 'vue' : 'react')
      if (document.documentElement.classList.contains('dark')) setView('dark')
    } catch {
      /* sin almacenamiento local: se sigue sin recordar */
    }
    loaded.current = true
  }, [])

  const theme = useMemo(() => resolveTheme(config), [config])
  useEffect(() => {
    if (!loaded.current) return
    store.write({ code: theme.code })
    history.replaceState(null, '', `#${theme.code}`)
  }, [theme.code])

  const update = (patch) => setConfig((current) => ({ ...current, ...patch }))
  // Al cambiar la marca se recalculan las paletas y se mantiene el tipo elegido.
  const draft = (value) => {
    setDraftHex(value)
    const hex = normalizeHex(value)
    if (hex) setConfig((current) => withPrimary(current, hex))
  }
  const pick = (value) => {
    const hex = normalizeHex(value)
    if (hex) {
      setConfig((current) => withPrimary(current, hex))
      setDraftHex(hex)
    }
  }
  const changed = differences(config)
  const closeImport = () => {
    setImportOpen(false)
    setCode('')
    setCodeError('')
  }
  const loadCode = (event) => {
    event.preventDefault()
    const next = decodeTheme(code)
    if (!next) {
      setCodeError('Ese código no es válido. Tiene la forma GRADO-5C068C-2ED8C3-F-R10.')
      return
    }
    apply(next)
    closeImport()
  }

  // «Alto contraste» solo se sugiere si arregla algo que «Arreglar la marca» no arregla.
  const problems = (value) => contrastChecks(value).filter((item) => !item.pass).length
  const fixable = config.variant !== 'C' && problems(resolveTheme({ ...config, variant: 'C' })) < problems(theme)
  const mode = config.dark ? view : 'light'
  const modes = mode === 'both' ? ['light', 'dark'] : [mode]
  const css = themeCss(theme, { styles: framework === 'html' ? 'css' : styles })
  const lines = css.trimEnd().split('\n').length
  const steps = installSteps(theme, { framework, styles })
  const [install, file, ...imports] = steps
  const link = typeof location === 'undefined' ? `#${theme.code}` : `${location.origin}${location.pathname}#${theme.code}`

  return h(
    'div',
    { className: 'configurator' },
    h(G.PageHeader, {
      className: 'docs-page-header cfg-head',
      eyebrow: 'Tema',
      title: 'Personalizar',
      subtitle: 'Prueba tu color de marca sobre pantallas reales de Grado, comprueba el contraste y llévate el CSS. Todo cambia a la vez.',
    }),

    h(
      'section',
      { className: 'studio', 'aria-label': 'Estudio de tema' },
      h(
        'div',
        { className: 'studio-bar' },
        h('strong', null, 'Estudio de tema'),
        h(
          'span',
          { className: 'theme-code' },
          h('code', null, theme.code),
          h(G.CopyButton, { value: theme.code, size: 'sm', iconOnly: true, label: 'Copiar código' }),
        ),
        h(
          'span',
          { className: 'studio-bar__diff', title: 'Ajustes que se separan de Grado' },
          changed ? `${changed} ${changed === 1 ? 'cambio' : 'cambios'}` : 'Igual que Grado',
        ),
        h(
          'div',
          { className: 'studio-bar__actions' },
          h(G.Button, { variant: 'ghost', size: 'sm', icon: pasteIcon, onClick: () => setImportOpen(true) }, 'Cargar código'),
          h(
            G.Button,
            { variant: 'ghost', size: 'sm', icon: resetIcon, disabled: !changed, onClick: () => apply(DEFAULTS) },
            'Volver a Grado',
          ),
          h(G.CopyButton, { value: link, size: 'sm', label: 'Copiar enlace', copiedLabel: 'Enlace copiado' }),
          h(G.Button, { size: 'sm', icon: downloadIcon, onClick: () => downloadFile('grado-tema.css', css) }, 'Descargar grado-tema.css'),
        ),
      ),
      h(
        'div',
        { className: 'studio-body' },
        h(
          'aside',
          { className: 'studio-controls', 'aria-label': 'Ajustes del tema' },
          h(
            ControlGroup,
            { id: 'cfg-marca', title: 'Color de marca' },
            h(BrandControls, { value: config.primary, draft: draftHex, onDraft: draft, onPick: pick }),
          ),
          h(
            ControlGroup,
            { id: 'cfg-principal', title: 'Botón principal', note: PRIMARY_MODES.find((m) => m.id === config.primaryMode)?.description },
            h(G.SegmentedControl, {
              label: 'Botón principal',
              size: 'sm',
              value: config.primaryMode,
              onValueChange: (primaryMode) => update({ primaryMode }),
              options: PRIMARY_MODES.map((item) => ({ value: item.id, label: item.name })),
            }),
          ),
          h(
            ControlGroup,
            { id: 'cfg-acento', title: 'Acento y gráficos', note: theme.variant.description },
            h(PaletteChips, { palettes: theme.palettes, current: theme.palette, onSelect: (item) => update({ accent: item.accent }) }),
            h(G.SegmentedControl, {
              label: 'Variante',
              size: 'sm',
              value: theme.variant.id,
              onValueChange: (variant) => update({ variant }),
              options: VARIANTS.map((item) => ({ value: item.id, label: item.name })),
            }),
          ),
          h(
            ControlGroup,
            {
              id: 'cfg-forma',
              title: 'Forma y densidad',
              note: `${theme.density.description} Botones, pestañas y etiquetas siguen en píldora.`,
            },
            h(G.Slider, {
              label: 'Radio de campos y tarjetas',
              min: RADIUS_STEPS[0],
              max: RADIUS_STEPS[RADIUS_STEPS.length - 1],
              step: 2,
              value: radiusPx(config.radius),
              showValue: true,
              unit: 'px',
              onValueChange: (n) => update({ radius: `r${n}` }),
            }),
            h(G.SegmentedControl, {
              label: 'Densidad',
              size: 'sm',
              value: theme.density.id,
              onValueChange: (density) => update({ density }),
              options: DENSITIES.map((item) => ({ value: item.id, label: item.name })),
            }),
          ),
          h(
            ControlGroup,
            { id: 'cfg-fuente', title: 'Fuente', note: theme.font.note },
            h(
              G.Select,
              {
                'aria-label': 'Fuente',
                value: theme.font.id,
                onChange: (event) => update({ font: event.target.value }),
                style: { fontFamily: theme.font.stack },
              },
              FONTS.map((font) => h('option', { key: font.id, value: font.id }, font.name)),
            ),
          ),
          h(
            ControlGroup,
            { id: 'cfg-oscuro', title: 'Modo oscuro' },
            h(G.Switch, {
              label: 'Incluir modo oscuro',
              description: 'Añade al CSS los colores para la clase dark.',
              checked: config.dark,
              onCheckedChange: (dark) => update({ dark }),
            }),
          ),
        ),
        h(
          'section',
          { className: 'studio-canvas', 'aria-labelledby': 'cfg-vista' },
          h(
            'div',
            { className: 'canvas-bar' },
            h('h2', { id: 'cfg-vista', className: 'sr-only' }, 'Vista previa'),
            h(G.SegmentedControl, {
              label: 'Pantalla de ejemplo',
              size: 'sm',
              value: scene,
              onValueChange: setScene,
              options: Object.entries(SCENES).map(([value, item]) => ({ value, label: item.label })),
            }),
            h(G.SegmentedControl, {
              label: 'Modo de la vista previa',
              size: 'sm',
              value: mode,
              onValueChange: setView,
              options: [
                { value: 'light', label: 'Claro' },
                { value: 'dark', label: 'Oscuro', disabled: !config.dark },
                { value: 'both', label: 'Los dos', disabled: !config.dark },
              ],
            }),
          ),
          h(
            'div',
            { className: `canvas-stage${mode === 'both' ? ' canvas-stage--both' : ''}`, style: stageVariables(mode) },
            modes.map((item) => h('div', { key: item, className: 'canvas-view' }, h(ThemePreview, { theme, mode: item, scene }))),
          ),
          h(
            'div',
            { className: 'studio-review' },
            h(ContrastPanel, {
              theme,
              onFixBrand: () => pick(fixBrand(config.primary)),
              onHighContrast: fixable ? () => update({ variant: 'C' }) : null,
            }),
            h(
              'section',
              { className: 'export-panel', 'aria-labelledby': 'cfg-css' },
              h(
                'div',
                { className: 'export-panel__head' },
                h('h3', { id: 'cfg-css' }, 'grado-tema.css'),
                h(G.SegmentedControl, {
                  label: 'Formato del CSS',
                  size: 'sm',
                  value: framework === 'html' ? 'css' : styles,
                  onValueChange: (value) => {
                    if (framework === 'html' && value !== 'css') setFramework('react')
                    setStyles(value)
                  },
                  options: [
                    { value: 'tailwind4', label: 'Tailwind 4' },
                    { value: 'tailwind3', label: 'Tailwind 3' },
                    { value: 'css', label: 'CSS' },
                  ],
                }),
              ),
              h(CodeBlock, { label: `${lines} líneas · ${config.dark ? 'claro y oscuro' : 'solo claro'}`, code: css, collapsible: true }),
            ),
          ),
        ),
      ),
    ),

    h(
      'section',
      { className: 'install-panel', id: 'cfg-instalar', 'aria-labelledby': 'cfg-instalar-titulo' },
      h(
        'div',
        { className: 'install-head' },
        h(
          'div',
          null,
          h('h2', { id: 'cfg-instalar-titulo' }, 'Lleva el tema a tu aplicación'),
          h('p', null, 'Un archivo CSS que se importa después de Grado y, si no usas Inter, la fuente. No hay que tocar la librería.'),
        ),
        h(G.SegmentedControl, {
          label: 'Framework',
          size: 'sm',
          value: framework,
          onValueChange: setFramework,
          options: [
            { value: 'react', label: 'React' },
            { value: 'vue', label: 'Vue' },
            { value: 'html', label: 'HTML' },
          ],
        }),
      ),
      h(
        'ol',
        { className: 'install-grid' },
        h('li', null, h('h3', null, 'Instala Grado'), h(CodeBlock, { label: install.label, code: install.code })),
        h(
          'li',
          null,
          h('h3', null, 'Guarda tu tema'),
          h('p', { className: 'field-note' }, 'Descárgalo arriba y guárdalo en ', h('code', null, file.label.split(' · ')[0]), '.'),
          h(
            G.Button,
            { size: 'sm', variant: 'secondary', icon: downloadIcon, onClick: () => downloadFile('grado-tema.css', css) },
            'Descargar grado-tema.css',
          ),
        ),
        h(
          'li',
          null,
          h('h3', null, 'Impórtalo'),
          imports.map((item) => h(CodeBlock, { key: item.label, label: item.label, code: item.code })),
        ),
      ),
      h(
        'p',
        { className: 'canvas-note' },
        'Las vistas previas son componentes reales de Grado con las variables de tu tema. ',
        h(TextLink, { to: '/componentes?vista=mi-tema' }, 'Ver todos los componentes con tu tema'),
      ),
    ),

    h(
      G.Dialog,
      {
        open: importOpen,
        onOpenChange: (open) => (open ? setImportOpen(true) : closeImport()),
        title: 'Cargar un tema',
        description: 'Pega un código de Grado para recuperar sus colores y ajustes.',
        footer: [
          h(G.Button, { key: 'cancel', variant: 'secondary', onClick: closeImport }, 'Cancelar'),
          h(G.Button, { key: 'load', type: 'submit', form: importForm }, 'Cargar'),
        ],
      },
      h(
        'form',
        { id: importForm, onSubmit: loadCode },
        h(
          G.Field,
          {
            label: 'Código de tema',
            hint: codeError ? undefined : 'Tiene la forma GRADO-5C068C-2ED8C3-F-R10.',
            error: codeError || undefined,
          },
          h(G.Input, {
            value: code,
            placeholder: 'GRADO-…',
            spellCheck: false,
            autoComplete: 'off',
            onChange: (event) => {
              setCode(event.target.value)
              setCodeError('')
            },
          }),
        ),
      ),
    ),
  )
}
