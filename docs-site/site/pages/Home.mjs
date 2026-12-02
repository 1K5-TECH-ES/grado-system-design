import { createElement as h } from 'react'
import * as G from '@1k5-tech-es/grado-react'
import tokens from '@1k5-tech-es/grado/tokens.json' with { type: 'json' }
import { icons } from '../icons.mjs'
import { LinkButton, Page, Section, TextLink, useSite, version } from '../ui.mjs'
import { Showcase } from '../Showcase.mjs'

const brandColors = [...Object.entries(tokens.brand).map(([name, c]) => [name, c.hex]), ['graphite', tokens.neutral.graphite]]
const px = (rem) => `${parseFloat(rem) * 16} px`
const typeSteps = ['title', 'heading', 'lead', 'body', 'caption']
const typeLabel = { title: 'Título', heading: 'Sección', lead: 'Entradilla', body: 'Cuerpo', caption: 'Etiqueta' }
const spaceSteps = ['1', '2', '3', '4', '6', '8', '12', '16']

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
    text: 'Elige tu color principal y recibe paletas que combinan con él, con el contraste comprobado.',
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

/** Los rasgos del diseño de Grado desde 0.10 «Calma», cada uno con una muestra real. */
const traits = [
  {
    title: 'Casi blanco y gris cálido',
    text: 'Página casi blanca, tarjetas, menús y campos en blanco y un gris claro para lo hundido. El color queda para la marca y los estados.',
    sample: h(
      'ul',
      { className: 'docs-neutrals' },
      [
        ['background', 'Fondo'],
        ['card', 'Superficie'],
        ['muted', 'Hundido'],
      ].map(([name, label]) =>
        h('li', { key: name }, h('i', { style: { background: `var(--k5-${name})` }, 'aria-hidden': 'true' }), label),
      ),
    ),
  },
  {
    title: 'Solo Inter',
    text: 'Inter 4 en todo, con tamaño óptico: los títulos de página y las cifras de KPI salen en Inter Display a peso 600.',
    sample: h('p', { className: 'docs-display-sample' }, 'Tu casa produce más de lo que gasta.'),
  },
  {
    title: 'Controles en píldora',
    text: 'Botones, pestañas, chips y etiquetas con radio completo, en tres alturas: 28, 36 y 44 px.',
    sample: h(
      G.Stack,
      { direction: 'row', gap: '2', wrap: true, align: 'center' },
      // Muestras, no controles: la clase de Button sobre un <span>.
      ['sm', 'md', 'lg'].map((size) =>
        h(
          'span',
          { key: size, className: G.buttonClass({ size, variant: size === 'lg' ? 'primary' : 'secondary' }), 'aria-hidden': 'true' },
          {
            sm: '28 px',
            md: '36 px',
            lg: '44 px',
          }[size],
        ),
      ),
    ),
  },
  {
    title: 'Colores suaves',
    text: 'Badges y avisos en el tinte suave de su tono, con el texto oscuro del mismo tono. Nunca un bloque saturado.',
    sample: h(
      G.Stack,
      { direction: 'row', gap: '2', wrap: true, align: 'center' },
      h(G.Badge, { tone: 'brand' }, 'Marca'),
      h(G.Badge, { tone: 'success' }, 'Conectada'),
      h(G.Badge, { tone: 'warning' }, 'Pendiente'),
      h(G.Badge, { tone: 'highlight' }, 'Nuevo'),
    ),
  },
]

const card = (title, description, content) =>
  h(
    G.Card,
    { key: title },
    h(G.CardHeader, null, h(G.CardTitle, null, title), h(G.CardDescription, null, description)),
    h(G.CardContent, null, content),
  )

export default function Home() {
  const { families } = useSite().data
  const total = families.reduce((sum, group) => sum + group.items.length, 0)
  return h(
    Page,
    {
      title: 'Sistema de diseño Grado',
      subtitle:
        'Tokens, componentes y patrones para que todas las plataformas de 1KOMMA5° España se vean y funcionen igual. Para React, Vue y HTML.',
      actions: h(
        G.Stack,
        { direction: 'row', gap: '2', wrap: true },
        h(LinkButton, { to: '/instalacion', variant: 'secondary', icon: icons.installation }, 'Instalar'),
        h(LinkButton, { to: '/componentes', icon: icons.components }, 'Explorar componentes'),
      ),
    },
    h(Showcase),
    h(
      G.KpiGroup,
      { label: 'Grado en cifras' },
      h(G.Kpi, { label: 'Componentes', value: String(total), hint: `En ${families.length} familias` }),
      h(G.Kpi, { label: 'Frameworks', value: '3', hint: 'React · Vue · HTML' }),
      h(G.Kpi, { label: 'Diseño', value: '1', hint: '«Calma», en claro y oscuro' }),
      h(G.Kpi, { label: 'Versión', value: version, hint: 'En GitHub Packages' }),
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
        id: 'fundamentos',
        title: 'Fundamentos',
        description:
          '`tokens.json` define color, tipografía, tamaños y radios. Cada aplicación recibe los mismos valores mediante CSS, Tailwind o JavaScript.',
        action: h(LinkButton, { to: '/fundamentos', variant: 'secondary', size: 'sm' }, 'Ver todas las escalas'),
      },
      h(
        G.Grid,
        { columns: 'auto', minItemWidth: 'lg' },
        card(
          'Color',
          'Los colores de la guía de marca.',
          h(
            'ul',
            { className: 'docs-brand-colors' },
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
        card(
          'Tipografía',
          'Inter 4 variable, con peso y tamaño óptico, incluida en el paquete.',
          h(
            'ul',
            { className: 'docs-scale-list' },
            typeSteps.map((step) =>
              h(
                'li',
                { key: step },
                h(
                  'span',
                  {
                    style: {
                      fontSize: `var(--k5-text-${step})`,
                      lineHeight: `var(--k5-leading-${step})`,
                      ...(step === 'title' ? { fontWeight: 600, letterSpacing: 'var(--k5-tracking-title)' } : {}),
                    },
                  },
                  typeLabel[step],
                ),
                h('code', null, px(tokens.typography.scale[step].size)),
              ),
            ),
          ),
        ),
        card(
          'Espaciado',
          'Escala de 4 px para rellenos, márgenes y huecos.',
          h(
            'ul',
            { className: 'docs-scale-list' },
            spaceSteps.map((step) =>
              h(
                'li',
                { key: step },
                h('code', null, `space-${step}`),
                h('span', { className: 'docs-bar', style: { width: `var(--k5-space-${step})` }, 'aria-hidden': 'true' }),
                h(G.Text, { as: 'span', size: 'small', tone: 'muted' }, px(tokens.space.values[step])),
              ),
            ),
          ),
        ),
      ),
    ),
    h(
      Section,
      {
        id: 'calidez',
        title: 'Un solo diseño: «Calma»',
        description:
          'Desde 0.10, todas las aplicaciones comparten la misma piel: la calma de ChatGPT y el acabado de telli, con los colores de 1KOMMA5°. Solo se elige el modo, claro u oscuro, arriba a la derecha.',
      },
      h(
        G.Grid,
        { columns: 'auto', minItemWidth: 'sm' },
        traits.map(({ title, text, sample }) => card(title, text, sample)),
      ),
    ),
    h(
      Section,
      {
        id: 'indice',
        title: 'Biblioteca',
        description: `${total} componentes con la misma API en React y Vue, y CSS para cualquier interfaz web.`,
        action: h(LinkButton, { to: '/componentes', variant: 'secondary', size: 'sm' }, 'Ver todos'),
      },
      h(
        G.Table,
        { caption: 'Componentes por familia' },
        h(
          'thead',
          null,
          h(
            'tr',
            null,
            h('th', { scope: 'col' }, 'Familia'),
            h('th', { scope: 'col' }, 'Componentes'),
            h('th', { scope: 'col', className: 'k5-num' }, 'Total'),
          ),
        ),
        h(
          'tbody',
          null,
          families.map((group) => {
            const Icon = icons[group.name]
            return h(
              'tr',
              { key: group.name },
              h(
                'th',
                { scope: 'row' },
                h(G.Stack, { direction: 'row', gap: '2' }, h(Icon, { 'aria-hidden': 'true', className: 'docs-row-icon' }), group.name),
              ),
              h(
                'td',
                null,
                h(
                  'span',
                  { className: 'docs-inline-links' },
                  group.items.map((c) => h(TextLink, { key: c.id, to: `/componentes#${c.id}` }, c.name)),
                ),
              ),
              h('td', { className: 'k5-num' }, group.items.length),
            )
          }),
        ),
      ),
    ),
  )
}
