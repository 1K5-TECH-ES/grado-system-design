// Banco de pruebas de la página de cada componente: controles para cambiar sus props y ver, a la
// vez, el componente real de @1k5-tech-es/grado-react y su código en React y en Vue. Cada entrada
// dice qué controles tiene (select, boolean o text), cómo se pinta y cómo se escribe.
import { createElement as h } from 'react'
import * as G from '@1k5-tech-es/grado-react'
import { BADGE_TONES, BUTTON_VARIANTS, PROGRESS_TONES, STATUS_TONES } from '@1k5-tech-es/grado/classes'

const plus = (props) =>
  h(
    'svg',
    { ...props, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' },
    h('path', { d: 'M12 5v14M5 12h14' }),
  )

const SIZES = ['sm', 'md', 'lg']
const ALERT_TONES = ['info', 'success', 'warning', 'danger']
const BANNER_TONES = ['info', 'success', 'warning', 'danger', 'brand']

/** Atributos de JSX o de plantilla Vue para las props que se separan del valor por defecto. */
function attrs(props, defaults, framework, { skip = [] } = {}) {
  const out = []
  for (const [name, value] of Object.entries(props)) {
    if (skip.includes(name) || value === defaults[name] || value === '' || value === false) continue
    if (value === true) out.push(name)
    else if (typeof value === 'number') out.push(framework === 'vue' ? `:${name}="${value}"` : `${name}={${value}}`)
    else out.push(`${name}="${value}"`)
  }
  return out.length ? ` ${out.join(' ')}` : ''
}

const wrap = (component, body, framework) =>
  framework === 'vue'
    ? `<script setup>\nimport { ${component} } from '@1k5-tech-es/grado-vue';\n</script>\n\n<template>\n  ${body}\n</template>`
    : `import { ${component} } from '@1k5-tech-es/grado-react';\n\n${body}`

export const playgrounds = {
  button: {
    controls: [
      { name: 'variant', type: 'select', options: BUTTON_VARIANTS, default: 'primary' },
      { name: 'size', type: 'select', options: SIZES, default: 'md' },
      { name: 'children', label: 'Texto', type: 'text', default: 'Nueva instalación' },
      { name: 'icon', label: 'Con icono', type: 'boolean', default: true },
      { name: 'loading', type: 'boolean', default: false },
      { name: 'disabled', type: 'boolean', default: false },
    ],
    render: ({ icon, children, ...props }) => h(G.Button, { ...props, icon: icon ? plus : undefined }, children),
    code: (p, framework) => {
      const icon = p.icon ? (framework === 'vue' ? ' :icon="Plus"' : ' icon={Plus}') : ''
      return wrap(
        'Button',
        `<Button${attrs(p, { variant: 'primary', size: 'md' }, framework, { skip: ['children', 'icon'] })}${icon}>${p.children}</Button>`,
        framework,
      )
    },
  },
  badge: {
    controls: [
      { name: 'tone', type: 'select', options: BADGE_TONES, default: 'success' },
      { name: 'children', label: 'Texto', type: 'text', default: 'Conectada' },
    ],
    render: ({ children, ...props }) => h(G.Badge, props, children),
    code: (p, framework) =>
      wrap('Badge', `<Badge${attrs(p, { tone: 'neutral' }, framework, { skip: ['children'] })}>${p.children}</Badge>`, framework),
  },
  alert: {
    controls: [
      { name: 'tone', type: 'select', options: ALERT_TONES, default: 'warning' },
      { name: 'title', label: 'Título', type: 'text', default: 'Falta el certificado de instalación' },
      { name: 'children', label: 'Texto', type: 'text', default: 'Sin él no podemos pedir la legalización.' },
    ],
    render: ({ children, ...props }) => h(G.Alert, { ...props, role: 'none' }, children),
    code: (p, framework) =>
      wrap('Alert', `<Alert${attrs(p, { tone: 'info' }, framework, { skip: ['children'] })}>\n  ${p.children}\n</Alert>`, framework),
  },
  banner: {
    controls: [
      { name: 'tone', type: 'select', options: BANNER_TONES, default: 'brand' },
      { name: 'title', label: 'Título', type: 'text', default: 'Nueva tarifa' },
      { name: 'children', label: 'Texto', type: 'text', default: 'Desde el 1 de enero, la compensación sube a 0,07 €/kWh.' },
    ],
    render: ({ children, ...props }) => h(G.Banner, { ...props, role: 'none' }, children),
    code: (p, framework) =>
      wrap('Banner', `<Banner${attrs(p, { tone: 'info' }, framework, { skip: ['children'] })}>\n  ${p.children}\n</Banner>`, framework),
  },
  switch: {
    controls: [
      { name: 'label', label: 'Etiqueta', type: 'text', default: 'Avisos por correo' },
      { name: 'description', label: 'Descripción', type: 'text', default: 'Te escribimos cuando cambie el estado.' },
      { name: 'defaultChecked', label: 'Encendido', type: 'boolean', default: true },
      { name: 'disabled', type: 'boolean', default: false },
    ],
    render: (props) => h(G.Switch, { key: String(props.defaultChecked), ...props }),
    code: (p, framework) =>
      wrap('Switch', `<Switch${attrs(p, {}, framework)} />`, framework).replace(
        'defaultChecked',
        framework === 'vue' ? 'default-checked' : 'defaultChecked',
      ),
  },
  progress: {
    controls: [
      { name: 'label', label: 'Etiqueta', type: 'text', default: 'Obra completada' },
      { name: 'value', label: 'Valor', type: 'select', options: [0, 25, 50, 68, 100], default: 68 },
      { name: 'tone', type: 'select', options: PROGRESS_TONES, default: 'brand' },
      { name: 'showLabel', type: 'boolean', default: true },
      { name: 'showValue', type: 'boolean', default: true },
    ],
    render: (props) => h(G.Progress, { ...props, value: Number(props.value) }),
    code: (p, framework) => {
      const props = { ...p, value: Number(p.value) }
      const code = `<Progress${attrs(props, { tone: 'brand' }, framework)} />`
      return wrap(
        'Progress',
        framework === 'vue' ? code.replace('showLabel', 'show-label').replace('showValue', 'show-value') : code,
        framework,
      )
    },
  },
  avatar: {
    controls: [
      { name: 'name', label: 'Nombre', type: 'text', default: 'Lucía Fernández' },
      { name: 'size', type: 'select', options: SIZES, default: 'md' },
      { name: 'status', type: 'select', options: ['', 'online', 'away', 'busy'], default: 'online' },
      { name: 'tone', type: 'select', options: ['', 'auto', 'mint', 'teal', 'blue', 'cyan', 'green', 'ochre', 'fuchsia'], default: '' },
    ],
    render: ({ status, tone, ...props }) => h(G.Avatar, { ...props, status: status || undefined, tone: tone || undefined }),
    code: (p, framework) => wrap('Avatar', `<Avatar${attrs(p, { size: 'md', tone: '' }, framework)} />`, framework),
  },
  tabs: {
    controls: [{ name: 'variant', type: 'select', options: ['line', 'pill', 'view'], default: 'line' }],
    render: (props) =>
      h(G.Tabs, {
        key: props.variant,
        label: 'Ficha de la instalación',
        variant: props.variant,
        items: [
          { value: 'resumen', label: 'Resumen', content: h(G.Text, { tone: 'muted' }, '6,2 kWp · batería de 10 kWh.') },
          { value: 'documentos', label: 'Documentos', content: h(G.Text, { tone: 'muted' }, 'Tres documentos.') },
          { value: 'historial', label: 'Historial', content: h(G.Text, { tone: 'muted' }, 'Sin cambios.') },
        ],
      }),
    code: (p, framework) =>
      framework === 'vue'
        ? wrap('Tabs', `<Tabs label="Ficha de la instalación"${attrs(p, { variant: 'line' }, framework)} :items="items" />`, framework)
        : wrap('Tabs', `<Tabs label="Ficha de la instalación"${attrs(p, { variant: 'line' }, framework)} items={items} />`, framework),
  },
  status: {
    controls: [
      { name: 'tone', type: 'select', options: STATUS_TONES, default: 'success' },
      { name: 'children', label: 'Texto', type: 'text', default: 'Produciendo' },
      { name: 'pulse', label: 'Pulso', type: 'boolean', default: false },
    ],
    render: ({ children, ...props }) => h(G.Status, props, children),
    code: (p, framework) =>
      wrap('Status', `<Status${attrs(p, { tone: 'neutral' }, framework, { skip: ['children'] })}>${p.children}</Status>`, framework),
  },
}

export const defaultsOf = (playground) => Object.fromEntries(playground.controls.map((control) => [control.name, control.default]))
