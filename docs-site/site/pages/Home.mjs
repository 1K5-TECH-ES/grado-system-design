import { createElement as h } from 'react'
import { Link } from 'react-router-dom'
import * as G from '@1k5-tech-es/grado-react'
import tokens from '@1k5-tech-es/grado/tokens.json' with { type: 'json' }
import { icons } from '../icons.mjs'
import { LinkButton, Page, Section, TextLink, useSite, version } from '../ui.mjs'
import { rich, slug } from '../text.mjs'
import { Showcase } from '../Showcase.mjs'

const brandColors = Object.entries(tokens.brand).map(([name, c]) => [name, c.hex])

const swatches = h(
  'span',
  { className: 'docs-swatches', 'aria-hidden': 'true' },
  ['aubergine', 'mint', 'fuchsia'].map((name) => h('i', { key: name, style: { background: `var(--k5-${name})` } })),
)

const paths = (total) => [
  {
    to: '/personalizar',
    icon: icons.customize,
    title: 'Personaliza',
    text: 'Elige tu color de marca y recibe paletas que combinan con él, con el contraste comprobado.',
    sample: swatches,
    cta: 'Abrir el configurador',
  },
  {
    to: '/instalacion',
    icon: icons.installation,
    title: 'Instala',
    text: 'Paquetes públicos en GitHub Packages, estilos para Tailwind 3, Tailwind 4 o CSS y ejemplos en React y Vue.',
    sample: h('code', { className: 'docs-command' }, 'npm install @1k5-tech-es/grado'),
    cta: 'Ver la guía',
  },
  {
    to: '/componentes',
    icon: icons.components,
    title: 'Explora',
    text: `${total} componentes con vista previa real, código y tabla de propiedades.`,
    sample: h(
      G.Stack,
      { direction: 'row', gap: '2', wrap: true },
      // Muestra, no control: la clase de Button sobre un <span>.
      h('span', { className: G.buttonClass({ size: 'sm' }), 'aria-hidden': 'true' }, 'Guardar'),
      h(G.Badge, { tone: 'success' }, 'Conectada'),
      h(G.Avatar, { name: 'Lucía Fernández', size: 'sm' }),
    ),
    cta: 'Ver componentes',
  },
]

function PathCard({ to, icon: Icon, title, text, sample, cta }) {
  return h(
    G.Card,
    { className: 'docs-path' },
    h(
      G.CardHeader,
      null,
      h('span', { className: 'docs-icon', 'aria-hidden': 'true' }, h(Icon)),
      h(G.CardTitle, null, title),
      h(G.CardDescription, null, text),
    ),
    h(G.CardContent, null, sample),
    h(G.CardFooter, null, h(TextLink, { to }, cta, h(icons.arrow, { 'aria-hidden': 'true', className: 'docs-arrow' }))),
  )
}

/**
 * Por qué cansa menos: cada principio de «Jornada» con su medida. Son los mismos números que la
 * propuesta de 0.10; si cambian los tokens, cambian aquí.
 */
const principles = [
  [
    'Menos líneas',
    'Tablas sin rejilla ni verticales: filetes continuos solo entre filas.',
    '14 → 10',
    'líneas dentro de una tabla de 10 × 5',
  ],
  [
    'Contraste calibrado',
    'Tinta casi negra, nunca negro puro; el gris secundario holgado para leer etiquetas todo el día.',
    '16 : 1',
    'tinta sobre blanco',
  ],
  [
    'Tamaños de herramienta',
    'Título de página a 22 px, cifras a 26 px y filas de 40 px: cabe más sin apretar.',
    '+3',
    'filas en 700 px; +5 en compacta',
  ],
  [
    'Un lenguaje de estados',
    'Pasar por encima, elegir y pulsar son el mismo velo gris en filas, menús, pestañas y navegación.',
    '3',
    'estados para todo',
  ],
  ['Oscuro sin halo', 'Texto marfil sobre carbón; las capas se separan con un paso de luz, no con sombras.', '0', 'blancos puros'],
  [
    'Movimiento quieto',
    'Transiciones de 120 ms sin rebote; nada se anima solo salvo la carga, con un pulso lento.',
    '120 ms',
    'por transición',
  ],
]

const appTone = { migrando: 'info', adoptada: 'success', pendiente: 'neutral' }
const appLabel = { migrando: 'Migrando', adoptada: 'Adoptada', pendiente: 'Pendiente' }

export default function Home() {
  const { families, apps, changelog } = useSite().data
  const total = families.reduce((sum, group) => sum + group.items.length, 0)
  const latest = changelog.versions[0]
  // Resumen: frases del primer párrafo hasta pasar de 120 caracteres («0.10, «Jornada».» sola no dice nada).
  const sentences = (latest?.blocks.find((block) => block.type === 'paragraph')?.text ?? '').split(/(?<=\.)\s+/)
  const latestSummary = sentences.reduce((text, sentence) => (text.length > 120 ? text : `${text} ${sentence}`.trim()), '')
  return h(
    Page,
    null,
    h(
      'section',
      { className: 'docs-hero', 'aria-labelledby': 'portada-titulo' },
      h(
        'p',
        { className: 'docs-hero__eyebrow' },
        h(G.Badge, { tone: 'brand' }, `${version} · Jornada`),
        h('span', null, `${total} componentes para React, Vue y HTML`),
      ),
      h('h1', { id: 'portada-titulo', className: 'docs-hero__title' }, 'El sistema de diseño de 1KOMMA5° España'),
      h(
        'p',
        { className: 'docs-hero__lede' },
        'Tokens, componentes y patrones para que todas nuestras aplicaciones se vean y funcionen igual. Sólido, limpio y suave: pensado para trabajar ocho horas sin cansarse.',
      ),
      h(
        'div',
        { className: 'docs-hero__actions' },
        h(LinkButton, { to: '/componentes', size: 'lg', icon: icons.components }, 'Explorar componentes'),
        h(LinkButton, { to: '/instalacion', size: 'lg', variant: 'secondary', icon: icons.installation }, 'Instalar'),
        h('code', { className: 'docs-command' }, 'npm install @1k5-tech-es/grado-react'),
      ),
    ),
    h('div', { className: 'docs-hero__showcase' }, h(Showcase)),
    h(
      Section,
      {
        id: 'jornada',
        title: 'Pensado para una jornada entera',
        description: 'Desde 0.10 hay un solo diseño, «Jornada». Cada decisión tiene una medida.',
      },
      h(
        'ul',
        { className: 'docs-measures' },
        principles.map(([title, text, value, unit]) =>
          h(
            'li',
            { key: title },
            h('p', { className: 'docs-measures__value' }, value, h('span', null, unit)),
            h('h3', null, title),
            h(G.Text, { tone: 'muted', size: 'small' }, text),
          ),
        ),
      ),
    ),
    latest &&
      h(
        Section,
        {
          id: 'novedades',
          title: `Novedades de ${latest.number}`,
          description: latest.note ? `${latest.note[0].toUpperCase()}${latest.note.slice(1)}.` : undefined,
          action: h(LinkButton, { to: `/cambios#${latest.id}`, variant: 'secondary', size: 'sm' }, 'Ver todos los cambios'),
        },
        h(
          'div',
          { className: 'docs-news' },
          h(G.Text, { className: 'docs-news__summary' }, rich(latestSummary)),
          h(TextLink, { to: '/cambios' }, 'Actualizar desde tu versión con el asistente'),
        ),
      ),
    h(
      Section,
      { id: 'introduccion', title: 'Empieza aquí', description: 'Tres pasos para llevar Grado a tu aplicación.' },
      h(
        G.Grid,
        { columns: 'auto', minItemWidth: 'lg' },
        paths(total).map((path) => h(PathCard, { key: path.to, ...path })),
      ),
    ),
    h(
      Section,
      {
        id: 'biblioteca',
        title: 'Biblioteca',
        description: `${total} componentes en ${families.length} familias, con la misma API en React y Vue y CSS para cualquier web.`,
        action: h(LinkButton, { to: '/componentes', variant: 'secondary', size: 'sm' }, 'Ver todos'),
      },
      h(
        'ul',
        { className: 'docs-families' },
        families.map((group) => {
          const Icon = icons[group.name]
          return h(
            'li',
            { key: group.name },
            h(
              Link,
              { to: `/componentes#familia-${slug(group.name)}`, className: 'docs-families__link' },
              h('span', { className: 'docs-icon', 'aria-hidden': 'true' }, h(Icon)),
              h('span', { className: 'docs-families__name' }, group.name, h('span', null, group.items.length)),
              h(
                'span',
                { className: 'docs-families__items' },
                group.items
                  .slice(0, 4)
                  .map((c) => c.name)
                  .join(', ') + (group.items.length > 4 ? '…' : ''),
              ),
            ),
          )
        }),
      ),
    ),
    apps?.length &&
      h(
        Section,
        {
          id: 'hecho-con-grado',
          title: 'Hecho con Grado',
          description: 'Las aplicaciones de 1KOMMA5° que ya usan Grado o están migrando, con la versión que tienen.',
          action: h(LinkButton, { to: '/estado#adopcion', variant: 'secondary', size: 'sm' }, 'Ver la adopción'),
        },
        h(
          'ul',
          { className: 'docs-apps' },
          apps.map((app) =>
            h(
              'li',
              { key: app.app },
              h('span', { className: 'docs-apps__name' }, app.app),
              h(
                'span',
                { className: 'docs-apps__meta' },
                h(G.Badge, { tone: appTone[app.estado] ?? 'neutral' }, appLabel[app.estado] ?? app.estado),
                app.version ? h('code', null, app.version) : null,
              ),
            ),
          ),
        ),
      ),
    h(
      Section,
      {
        id: 'marca',
        title: 'Colores de marca',
        description: 'Berenjena para la marca, el foco y los datos; menta y fucsia como acentos. El botón principal va en tinta.',
        action: h(LinkButton, { to: '/fundamentos', variant: 'secondary', size: 'sm' }, 'Ver fundamentos'),
      },
      h(
        'ul',
        { className: 'docs-brand-colors docs-brand-colors--row' },
        brandColors.map(([name, hex]) =>
          h(
            'li',
            { key: name },
            h('i', { style: { background: hex }, 'aria-hidden': 'true' }),
            h(G.Text, { as: 'span', weight: 'semibold' }, name[0].toUpperCase() + name.slice(1)),
            h('code', null, hex),
          ),
        ),
      ),
    ),
  )
}
