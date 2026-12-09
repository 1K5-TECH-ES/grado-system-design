// Las escalas de tokens.json, con los valores reales. Los colores y sombras se pintan con
// variables: cambian con el modo de la cabecera. Desde 0.10 hay un solo diseño (tokens.themes.grado).
import { createElement as h } from 'react'
import * as G from '@1k5-tech-es/grado-react'
import tokens from '@1k5-tech-es/grado/tokens.json' with { type: 'json' }
import { foundationsToc } from '../routes.mjs'
import { NoteCard, Page, Section } from '../ui.mjs'
import { TokenExplorer } from '../TokenExplorer.mjs'

const px = (rem) => `${parseFloat(rem) * 16} px`

const principles = [
  [
    'Un solo acento por vista',
    'Una sola acción principal, en tinta. La berenjena marca la marca, el foco, los datos y dónde estás: la sección activa del menú y la fila abierta. El resto, en neutros.',
  ],
  ['Borde o fondo, nunca los dos', 'Un elemento se separa con una línea o con una superficie. Si lleva las dos, sobra una.'],
  ['Jerarquía por tamaño y peso', 'El color queda para el estado. Lo importante es más grande o más grueso, no más saturado.'],
  ['Estado con punto y texto', 'En una fila, Status basta. El fondo tintado queda para avisos y Badge para recuentos y etiquetas.'],
]
const typeUse = {
  caption: 'Etiquetas, badges, ayudas',
  small: 'Navegación, texto secundario',
  body: 'Texto de interfaz',
  lead: 'Subtítulos, texto destacado',
  heading: 'Títulos de sección',
  title: 'Título de página, cifras de KPI',
  display: 'Cifras protagonistas, portadas',
}
const typeSample = {
  caption: 'Actualizado hace 4 min',
  small: 'Suma de todos los módulos',
  body: 'Tejado de teja árabe. Acceso por el patio.',
  lead: 'Seguimiento de obras de autoconsumo',
  heading: 'Producción de octubre',
  title: 'Instalaciones',
  display: '1.042 kWp',
}
const families = [
  [
    '--k5-font-sans',
    'Inter',
    'Toda la interfaz: texto, controles, tablas, títulos de sección.',
    'Batería de 10 kWh con gestión Heartbeat',
    {},
  ],
  [
    '--k5-font-features',
    'Rasgos de Inter',
    'a de un piso (cv11) y comillas redondeadas (ss03), en toda la página. Los títulos grandes salen en Inter Display por el eje de tamaño óptico.',
    '«Tu casa produce más de lo que gasta», dijo Ana.',
    { fontSize: 'var(--k5-text-heading)', fontWeight: 600, letterSpacing: 'var(--k5-tracking-title)' },
  ],
  [
    '--k5-tracking-caps',
    'Mayúsculas',
    'Solo para siglas o etiquetas de dos o tres letras en mayúsculas: 0,1em. Desde «Jornada», grupos, cabeceras de tabla y antetítulos van en minúsculas.',
    'CUPS',
    {
      fontSize: 'var(--k5-text-caption)',
      fontWeight: 'var(--k5-weight-medium)',
      letterSpacing: 'var(--k5-tracking-caps)',
      textTransform: 'uppercase',
      color: 'var(--k5-muted-foreground)',
    },
  ],
]
const neutrals = [
  ['background', 'Fondo', 'Casi blanco de la página, con un punto cálido'],
  ['card', 'Superficie', 'Tarjetas, paneles, menús'],
  ['field', 'Campo', 'Fondo de los campos de formulario'],
  ['muted', 'Hundido', 'Gris claro: carriles, hover, badges neutros'],
  ['border', 'Filete', 'Separadores interiores: filas, cabeceras'],
  ['input', 'Anillo de campo', 'Anillo de 1 px de los campos'],
  ['muted-foreground', 'Texto 2', 'Texto secundario, 4,5 : 1 sobre el hundido'],
]
const tones = [
  ['brand', 'Marca'],
  ['accent', 'Acento'],
  ['success', 'Éxito'],
  ['warning', 'Aviso'],
  ['destructive', 'Error'],
  ['info', 'Información'],
]
const elevation = [
  ['card', 'Tarjetas, paneles, tablas sueltas'],
  ['raised', 'Controles blancos pequeños: tirador, segmento elegido'],
  ['popover', 'Menús, Popover, Combobox, listas desplegables'],
  ['overlay', 'Diálogos y Drawer'],
  ['float', 'Lo que flota destacado: Toast, píldora flotante'],
]
const radii = [
  ['xs', 'Kbd y piezas mínimas'],
  ['sm', 'Filas dentro de un menú o una lista'],
  ['md', 'Campos y menús (igual que --radius)'],
  ['panel', 'Tarjetas, paneles y menús grandes'],
  ['lg', 'Diálogos, Drawer y medios'],
  ['control', 'Botones, pestañas, chips, badges, paginación'],
  ['full', 'Avatar, interruptor, punto de estado'],
]
const size = tokens.themes.grado.light.size
const sizeOf = (key) => (['9999px', '999px'].includes(size[`radius-${key}`]) ? 'píldora' : px(size[`radius-${key}`]))
const heights = (values) => ['control-h-sm', 'control-h', 'control-h-lg'].map((key) => parseFloat(values[key]) * 16).join(' / ')
const densityRows = [
  ['compact', 'Compacta', `${heights(tokens.density.values.compact)} px · tablas densas y paneles de datos`],
  [null, 'Normal (sin atributo o «default»)', `${heights(size)} px · pequeño, normal y grande`],
  ['comfortable', 'Cómoda', `${heights(tokens.density.values.comfortable)} px · pantallas táctiles: se aplica sola con pointer: coarse`],
]
const otherScales = [
  ...Object.entries(tokens.icon.values).map(([k, v]) => [
    `--k5-icon-${k}`,
    px(v),
    { sm: 'Badges, chips, variaciones', md: 'Botones, menús, campos', lg: 'Avisos, estados vacíos' }[k],
  ]),
  ...Object.entries(tokens.container.values).map(([k, v]) => [
    `--k5-container-${k}`,
    px(v),
    { sm: 'Formularios', md: 'Páginas de detalle', lg: 'Listados y paneles' }[k],
  ]),
  ...Object.entries(tokens.border.values).map(([k, v]) => [
    `--k5-border-${k}`,
    v,
    k === 'width' ? 'Bordes y separadores' : 'Indicador activo y foco',
  ]),
  ...Object.entries(tokens.opacity.values).map(([k, v]) => [
    `--k5-opacity-${k}`,
    v,
    k === 'disabled' ? 'Controles desactivados' : 'Texto secundario sobre color',
  ]),
]
const versions = [
  [
    'Versión semántica',
    'Los cuatro paquetes comparten número. Hasta la 1.0, una versión menor (0.4, 0.5…) puede cambiar el aspecto o una API; cada cambio así aparece en «Al actualizar» del registro de cambios. Desde la 1.0, solo una versión mayor puede romper algo.',
  ],
  [
    'Qué rompe',
    'Quitar o renombrar un componente, una prop, un evento, un valor de una prop, una clase `k5-…` o un token `--k5-…`; cambiar el tipo o el valor por defecto de una prop; cambiar el HTML que la documentación da por bueno (roles, ids, atributos `data-`). No rompe: componentes, props y tokens nuevos, arreglos de accesibilidad y retoques de estilo dentro de los cuatro principios. El informe de la API (`api/`) enseña en cada pull request cualquier cambio de props.',
  ],
  [
    'Obsoleto',
    'Lo que se va a retirar sigue funcionando al menos una versión menor más y se retira en la siguiente versión mayor. Se avisa de cuatro formas: «Obsoleto» en el registro de cambios con su sustituto, un aviso en la consola en desarrollo cuando se puede detectar desde JavaScript, un comentario en el CSS generado y la lista de `npx @1k5-tech-es/grado usage`. Si se puede cambiar sin decidir nada, lo hace `npx @1k5-tech-es/grado migrate`.',
  ],
  [
    'Lo que se retira en 1.0',
    'Los alias tipográficos de 0.3 (`--k5-text-badge`, `-label`, `-nav` y `-section`, y `text-2xs` en Tailwind): usa `caption`, `small` y `heading`. Los textos en alemán e inglés dejan de venir de serie: impórtalos de `@1k5-tech-es/grado/messages/de` o `/en` y pásalos en `messages`.',
  ],
  [
    'Publicación',
    'Cada etiqueta vX.Y.Z publica los paquetes en GitHub Packages y crea una release con las notas del registro de cambios. El CI ejecuta lint, tests, navegador (también con React 18 y Vue 3.5.0), capturas de cada componente, apps de prueba con Vite, Next y Nuxt y la web en cada pull request.',
  ],
]

const head = (...labels) =>
  h(
    'thead',
    null,
    h(
      'tr',
      null,
      labels.map((label) => h('th', { key: label, scope: 'col' }, label)),
    ),
  )

export default function Foundations() {
  return h(
    Page,
    {
      eyebrow: 'Sistema',
      title: 'Fundamentos',
      subtitle:
        'Las escalas de las que salen todos los componentes. Todo vive en tokens.json y se publica como CSS, Tailwind, JavaScript, formato W3C y Tokens Studio para Figma.',
      toc: foundationsToc,
    },
    h(
      Section,
      {
        id: 'tokens',
        title: 'Buscar un token',
        description: 'Todos los tokens de `tokens.json`, con su valor en claro y en oscuro. Pulsa el nombre para copiar `var(--k5-…)`.',
      },
      h(TokenExplorer),
    ),
    h(
      Section,
      {
        id: 'principios',
        title: 'Principios',
        description:
          'Cuatro reglas para que cualquier pantalla se vea sobria y se pueda usar ocho horas seguidas. Se revisan en cada pull request.',
      },
      h(
        'ol',
        { className: 'docs-principles' },
        principles.map(([title, text]) => h('li', { key: title }, h('h3', null, title), h(G.Text, { tone: 'muted' }, text))),
      ),
    ),
    h(
      Section,
      {
        id: 'tipografia',
        title: 'Tipografía',
        description:
          'Una familia: Inter 4 variable, con peso y tamaño óptico, en `fonts.css`. `--k5-font-serif` es un alias obsoleto de `--k5-font-sans` y se retira en 1.0. Siete pasos, cada uno con su interlineado: `--k5-text-*` y `--k5-leading-*`. En Tailwind, `text-caption` … `text-display`. Los titulares van a peso 600: la jerarquía la dan el tamaño, el peso y el tracking negativo. Los nombres antiguos (`text-badge`, `text-label`, `text-nav`, `text-section`) siguen funcionando como alias.',
      },
      h(
        G.Card,
        { className: 'docs-rows' },
        families.map(([token, name, use, sample, style]) =>
          h(
            'div',
            { key: token, className: 'docs-row' },
            h(
              'div',
              { className: 'docs-row__meta' },
              h('code', null, token),
              h(G.Text, { as: 'span', size: 'small', tone: 'muted' }, `${name} · ${use}`),
            ),
            h('p', { className: 'docs-type-sample', style }, sample),
          ),
        ),
      ),
      h(
        G.Card,
        { className: 'docs-rows' },
        Object.entries(tokens.typography.scale).map(([step, { size, leading }]) =>
          h(
            'div',
            { key: step, className: 'docs-row' },
            h(
              'div',
              { className: 'docs-row__meta' },
              h('code', null, `--k5-text-${step}`),
              h(G.Text, { as: 'span', size: 'small', tone: 'muted' }, `${px(size)} / ${px(leading)} · ${typeUse[step]}`),
            ),
            h(
              'p',
              {
                className: 'docs-type-sample',
                style: {
                  fontSize: `var(--k5-text-${step})`,
                  lineHeight: `var(--k5-leading-${step})`,
                  ...(['title', 'display'].includes(step)
                    ? { fontWeight: 600, letterSpacing: `var(--k5-tracking-${step})` }
                    : ['heading', 'lead'].includes(step)
                      ? { fontWeight: 600 }
                      : {}),
                },
              },
              typeSample[step],
            ),
          ),
        ),
      ),
    ),
    h(
      Section,
      {
        id: 'color',
        title: 'Escala tonal',
        description:
          'Neutros casi blancos con un punto cálido, como ChatGPT: el color queda para la marca y los estados. El botón principal es la tinta (`--k5-primary`); la berenjena es `--k5-brand`, para enlaces, foco, datos y tintes, y su tinte marca dónde estás (`--k5-sidebar-accent`, `--k5-state-current`). Cada color de estado, la marca y el acento tienen cuatro pasos: fondo suave, borde, sólido y texto. Se calculan en el build para el modo claro y el oscuro, y el texto llega siempre a 4,5 : 1 sobre su fondo suave. Cambia el modo arriba para verlos.',
      },
      h(
        G.Table,
        { caption: 'Neutros' },
        head('Token', 'Nombre', 'Uso'),
        h(
          'tbody',
          null,
          neutrals.map(([name, label, use]) =>
            h(
              'tr',
              { key: name },
              h(
                'td',
                null,
                h(
                  G.Stack,
                  { direction: 'row', gap: '2' },
                  h('span', { className: 'docs-swatch', style: { background: `var(--k5-${name})` } }),
                  h('code', null, `--k5-${name}`),
                ),
              ),
              h('td', null, label),
              h('td', null, use),
            ),
          ),
        ),
      ),
      h(
        G.Table,
        { caption: 'Escala tonal de los colores de estado' },
        head('Color', 'subtle', 'border', 'sólido', 'text'),
        h(
          'tbody',
          null,
          tones.map(([name, label]) =>
            h(
              'tr',
              { key: name },
              h('th', { scope: 'row' }, h(G.Stack, { gap: '0-5' }, label, h('code', null, name))),
              ['subtle', 'border', '', 'text'].map((step) => {
                const variable = `--k5-${name}${step ? `-${step}` : ''}`
                return h(
                  'td',
                  { key: step },
                  h(
                    G.Stack,
                    { direction: 'row', gap: '2' },
                    step === 'text'
                      ? h(
                          'span',
                          {
                            className: 'docs-swatch docs-swatch--text',
                            style: { background: `var(--k5-${name}-subtle)`, color: `var(${variable})` },
                          },
                          'Aa',
                        )
                      : h('span', { className: 'docs-swatch', style: { background: `var(${variable})` } }),
                    h('code', null, variable),
                  ),
                )
              }),
            ),
          ),
        ),
      ),
    ),
    h(
      Section,
      {
        id: 'elevacion',
        title: 'Elevación',
        description:
          'Casi nada flota: las tarjetas llevan un anillo de 1 px al 7 % y el botón secundario un filete gris. Solo menús, diálogos y avisos flotantes llevan una sombra corta y difusa; los filetes interiores, como las filas de una tabla o la cabecera de un panel, siguen siendo `1px solid var(--k5-border)`.',
      },
      h(
        G.Grid,
        { columns: 'auto', minItemWidth: 'sm' },
        elevation.map(([name, use]) =>
          h(
            'div',
            { key: name, className: 'docs-elevation', style: { boxShadow: `var(--k5-shadow-${name})` } },
            h(G.Heading, { level: 3, size: 'heading' }, name),
            h('code', null, `--k5-shadow-${name}`),
            h(G.Text, { as: 'span', size: 'small', tone: 'muted' }, use),
          ),
        ),
      ),
    ),
    h(
      Section,
      {
        id: 'radios',
        title: 'Radios',
        description:
          'Una escala con nombre: `--k5-radius-*` y, en Tailwind, `rounded-xs`, `rounded-panel`… Los controles van en píldora (`--k5-radius-control`); campos y menús, a 12 px.',
      },
      h(
        G.Table,
        { caption: 'Radios' },
        head('Token', 'Uso', 'Valor'),
        h(
          'tbody',
          null,
          radii.map(([key, use]) =>
            h(
              'tr',
              { key },
              h(
                'td',
                null,
                h(
                  G.Stack,
                  { direction: 'row', gap: '3' },
                  h('span', { className: 'docs-radius', style: { borderRadius: `var(--k5-radius-${key})` }, 'aria-hidden': 'true' }),
                  h('code', null, `--k5-radius-${key}`),
                ),
              ),
              h('td', null, use),
              h('td', null, sizeOf(key)),
            ),
          ),
        ),
      ),
    ),
    h(
      Section,
      {
        id: 'espaciado',
        title: 'Espaciado',
        description: 'Escala de 4 px con los nombres de Tailwind: `--k5-space-4` = 16 px. Stack y Grid la usan con `gap`.',
      },
      h(
        G.Card,
        { className: 'docs-rows' },
        Object.entries(tokens.space.values)
          .sort(([, a], [, b]) => parseFloat(a) - parseFloat(b))
          .map(([key, value]) =>
            h(
              'div',
              { key, className: 'docs-row docs-row--space' },
              h('code', null, `--k5-space-${key}`),
              h('span', { className: 'docs-bar', style: { width: `var(--k5-space-${key})` }, 'aria-hidden': 'true' }),
              h(G.Text, { as: 'span', size: 'small', tone: 'muted' }, px(value)),
            ),
          ),
      ),
    ),
    h(
      Section,
      {
        id: 'densidad',
        title: 'Densidad',
        description:
          'Tres alturas de control: `--k5-control-h-sm`, `--k5-control-h` y `--k5-control-h-lg`. Cambian con `data-k5-density` en cualquier contenedor. Sin atributo se usa la normal, salvo con puntero táctil, que usa la cómoda; `data-k5-density="default"` fija la normal también ahí.',
      },
      h(
        G.Card,
        { className: 'docs-rows' },
        densityRows.map(([key, label, use]) =>
          h(
            'div',
            { key: label, className: 'docs-row docs-row--density', ...(key ? { 'data-k5-density': key } : {}) },
            h(
              'div',
              { className: 'docs-row__meta' },
              h(G.Text, { as: 'span', weight: 'semibold' }, label),
              h(G.Text, { as: 'span', size: 'small', tone: 'muted' }, use),
            ),
            h(
              G.Stack,
              { direction: 'row', gap: '2', wrap: true },
              h(G.Input, { 'aria-label': `Potencia, densidad ${label.toLowerCase()}`, defaultValue: '8,4 kWp', readOnly: true }),
              h(G.Button, { variant: 'secondary' }, 'Cancelar'),
              h(G.Button, null, 'Guardar'),
            ),
          ),
        ),
      ),
    ),
    h(
      Section,
      {
        id: 'otras-escalas',
        title: 'Iconos, contenedores, bordes y opacidad',
        description: 'Escalas pequeñas, iguales en claro y en oscuro.',
      },
      h(
        G.Table,
        { caption: 'Otras escalas' },
        head('Token', 'Valor', 'Uso'),
        h(
          'tbody',
          null,
          otherScales.map(([token, value, use]) =>
            h('tr', { key: token }, h('td', null, h('code', null, token)), h('td', null, value), h('td', null, use)),
          ),
        ),
      ),
    ),
    h(
      Section,
      { id: 'versiones', title: 'Versiones y deprecación', description: 'Cómo cambia Grado sin romper las aplicaciones que lo usan.' },
      h(
        G.Grid,
        { columns: 'auto', minItemWidth: 'lg' },
        versions.map(([title, text]) => h(NoteCard, { key: title, title }, text)),
      ),
    ),
  )
}
