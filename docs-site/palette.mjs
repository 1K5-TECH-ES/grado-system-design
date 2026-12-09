// Lógica del configurador de temas: del color principal a las paletas que combinan con él,
// los tokens de Grado para cada una, el CSS del tema y el código para compartirlo.
// Desde 0.10 Grado tiene un solo diseño («Jornada»): el tema cambia los colores de marca y la
// fuente; los neutros cálidos, las sombras de anillo y las píldoras son siempre los de Grado.
// Sin DOM: lo usan la web (React) y los tests.
import { contrast, hslToRgb, mix, parseColor, rgbToHsl, tint, toHex, toHslTriplet } from '../packages/grado/scripts/lib/color.mjs'

/** Berenjena, menta y fucsia de la guía de marca: principal, acento y destacado. */
export const BRAND = { primary: '#5C068C', accent: '#2ED8C3', highlight: '#FA65EC' }
export const GRAPHITE = '#222222'
// Tinta de Grado desde 0.10: el texto oscuro sobre colores claros y el botón principal.
export const INK = '#1F1E1C'
export const WHITE = '#FFFFFF'

export const PRESETS = [
  { name: 'Berenjena', hex: '#5C068C' },
  { name: 'Océano', hex: '#1D4ED8' },
  { name: 'Bosque', hex: '#0F6B4F' },
  { name: 'Teja', hex: '#B9400E' },
  { name: 'Grafito', hex: '#222222' },
]

/** Cómo se aplica la paleta. La letra va en el código de tema. */
export const VARIANTS = [
  { id: 'F', name: 'Fiel', description: 'Los colores de la paleta tal cual, sobre los neutros de Grado.' },
  { id: 'S', name: 'Suave', description: 'Más luz y menos saturación. Pensada para lo que ve el cliente.' },
  { id: 'C', name: 'Alto contraste', description: 'Oscurece lo justo para llegar a AAA con el texto del botón.' },
]

/**
 * Armonías del círculo cromático: cuántos grados se gira el tono del principal para el acento
 * y para el destacado. La complementaria solo tiene un opuesto: el destacado es un vecino vivo
 * del principal, como el fucsia de la berenjena en la guía de marca.
 */
const HARMONIES = [
  { id: 'complementaria', name: 'Complementaria', description: 'El tono opuesto. Es la que más destaca.', turn: [180, 25] },
  { id: 'dividida', name: 'Complementaria dividida', description: 'Los dos vecinos del opuesto. Contrasta sin chocar.', turn: [150, 210] },
  { id: 'triada', name: 'Tríada', description: 'Tres tonos repartidos por el círculo. Viva y equilibrada.', turn: [120, 240] },
  { id: 'analoga', name: 'Análoga', description: 'Tonos vecinos del principal. Tranquila y coherente.', turn: [40, -40] },
  { id: 'monocromatica', name: 'Monocromática', description: 'Solo el tono del principal, con otras luces. La más sobria.', turn: null },
]
/** Un principal casi gris no tiene tono que girar: parejas de tonos fijos. */
const NEUTRAL_PAIRS = [
  { id: 'cielo', name: 'Cielo y ámbar', description: 'Fresca y luminosa.', hues: [235, 75] },
  { id: 'coral', name: 'Coral y turquesa', description: 'Cálida, con un contrapunto frío.', hues: [30, 195] },
  { id: 'lima', name: 'Lima y violeta', description: 'Enérgica. Buena para datos y gráficos.', hues: [130, 300] },
  { id: 'indigo', name: 'Índigo y rosa', description: 'Moderna, con aire digital.', hues: [275, 350] },
]
const MARCA = {
  id: 'marca',
  name: 'Marca',
  description: 'Menta y fucsia, los de la guía de marca.',
  accent: BRAND.accent,
  highlight: BRAND.highlight,
}

/**
 * Radio de campos y tarjetas: de 0 a 16 px, de dos en dos (r0 … r16). Por defecto, el de Grado
 * «Jornada», 10 px. Los paneles y menús llevan 2 px más; botones, pestañas y etiquetas siguen en píldora.
 */
export const RADIUS_STEPS = [0, 2, 4, 6, 8, 10, 12, 14, 16]
export const radiusPx = (key) => {
  const n = Number(String(key ?? '').replace(/^r/i, ''))
  return RADIUS_STEPS.includes(n) ? n : 10
}
const rem = (px) => `${px / 16}rem`
/** Compatibilidad: los tres radios con nombre de antes de 0.10. */
export const RADII = { r4: rem(4), r8: rem(8), r12: rem(12) }

/** Botón principal: «ink», la tinta de Grado; «brand», el color de marca. */
export const PRIMARY_MODES = [
  {
    id: 'ink',
    name: 'Tinta (Grado)',
    description: 'Botones principales, casillas e interruptores en tinta; tu color, en enlaces, foco, tintes y datos.',
  },
  { id: 'brand', name: 'Color de marca', description: 'Tu color también pinta los botones principales, las casillas y los interruptores.' },
]

/**
 * Fuentes del configurador, todas en Google Fonts y en Fontsource con los pesos 400 a 700.
 * Inter es la de tokens.json y viene en el propio paquete (@1k5-tech-es/grado/fonts.css).
 * «Sistema» no descarga nada.
 */
const FALLBACK = 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'
export const FONT_WEIGHTS = [400, 500, 600, 700]
export const FONTS = [
  { id: 'inter', name: 'Inter', note: 'La de Grado. Neutra y muy legible en pantalla.' },
  { id: 'barlow', name: 'Barlow', note: 'La de la guía de marca. Algo estrecha, de aire técnico.' },
  { id: 'roboto', name: 'Roboto', note: 'La de Android. Familiar para casi todos.' },
  { id: 'opensans', name: 'Open Sans', note: 'Abierta y amable. Lee bien en textos largos.' },
  { id: 'sourcesans', name: 'Source Sans 3', note: 'Clara y compacta, pensada para interfaces.' },
  { id: 'plex', name: 'IBM Plex Sans', note: 'Técnica, con carácter de ingeniería.' },
  { id: 'dmsans', name: 'DM Sans', note: 'Geométrica y limpia, con poco contraste.' },
  { id: 'manrope', name: 'Manrope', note: 'Moderna, con cifras muy claras.' },
  { id: 'jakarta', name: 'Plus Jakarta Sans', note: 'Geométrica y cercana. Buena para producto.' },
  { id: 'montserrat', name: 'Montserrat', note: 'Ancha y geométrica. Luce más en títulos que en tablas.' },
  { id: 'poppins', name: 'Poppins', note: 'Redonda y geométrica. Ocupa más espacio.' },
  { id: 'sistema', name: 'Sistema', note: 'La del sistema operativo. No descarga nada.', system: true },
].map((font) => {
  if (font.system) return { ...font, stack: FALLBACK }
  const family = /^[a-z-]+$/i.test(font.name) ? font.name : `"${font.name}"`
  const bundled = font.id === 'inter'
  return {
    ...font,
    stack: `${family}, ${FALLBACK}`,
    // Inter no necesita paquete aparte: la trae @1k5-tech-es/grado.
    ...(bundled ? { bundled: true } : { package: `@fontsource/${font.name.toLowerCase().replaceAll(' ', '-')}` }),
    // Hoja de estilos de Google Fonts: la web la usa para las muestras y las páginas HTML sin bundler.
    href: `https://fonts.googleapis.com/css2?family=${font.name.replaceAll(' ', '+')}:wght@${FONT_WEIGHTS.join(';')}&display=swap`,
  }
})
export const fontById = (id) => FONTS.find((font) => font.id === id) ?? FONTS[0]

export const DEFAULTS = {
  primary: BRAND.primary,
  accent: BRAND.accent,
  variant: 'F',
  radius: 'r10',
  font: 'inter',
  density: 'default',
  dark: true,
  primaryMode: 'ink',
}

/** Contraste mínimo del texto: AA, 4,5 : 1, en claro y en oscuro. */
export const TEXT_MIN = 4.5

/** Densidad de los controles: data-k5-density en <html>. «Normal» no escribe nada. */
export const DENSITIES = [
  { id: 'default', name: 'Normal', description: 'Controles de 34 px y filas de 40; con pantalla táctil, 44 px.' },
  { id: 'compact', name: 'Compacta', description: 'Controles de 30 px y filas de 34, para back-office y tablas con muchos datos.' },
  { id: 'comfortable', name: 'Cómoda', description: '44 px siempre, también con ratón. Para tablet y manos con guantes.' },
]

/**
 * Neutros cálidos de Grado 0.10 en OKLCH [luz, croma, matiz]: blanco roto, arena y grafito
 * cálido, con matiz 68–92 y croma por debajo de 0,015. No dependen del principal: con el de
 * serie, el tema reproduce tokens.themes.grado (lo comprueba palette.test.mjs).
 */
const WARM = {
  light: {
    background: [0.9756, 0.0026, 106],
    foreground: [0.2354, 0.0041, 85],
    muted: [0.9553, 0.0029, 85],
    'muted-foreground': [0.4759, 0.0088, 81],
    'tertiary-foreground': [0.5152, 0.0119, 82],
    border: [0.94, 0.0042, 91],
    input: [0.8888, 0.0059, 85],
    sidebar: [0.9756, 0.0026, 106],
    raised: [0.9433, 0.0029, 85],
  },
  dark: {
    background: [0.2042, 0.0019, 107],
    foreground: [0.9256, 0.0046, 78],
    card: [0.2389, 0.0019, 107],
    popover: [0.2558, 0.0018, 107],
    raised: [0.2846, 0.0018, 107],
    secondary: [0.2682, 0.0018, 107],
    muted: [0.2682, 0.0018, 107],
    'muted-foreground': [0.7297, 0.011, 82],
    'tertiary-foreground': [0.6744, 0.0112, 82],
    border: [0.2924, 0.0036, 107],
    input: [0.3449, 0.0037, 85],
    sidebar: [0.2042, 0.0019, 107],
    'sidebar-border': [0.2682, 0.0018, 107],
  },
}
const DENSITY_FLAGS = { compact: 'COMPACT', comfortable: 'COMFORT' }

/** "#5c068c", "5C068C" o " #5C068C " → "#5C068C"; cualquier otra cosa → null. */
export function normalizeHex(input) {
  const value = String(input ?? '')
    .trim()
    .replace(/^#/, '')
  return /^[0-9a-f]{6}$/i.test(value) ? `#${value.toUpperCase()}` : null
}

const rgb = (hex) => parseColor(hex)

const hex = (color) => toHex(color)
const hsl = (value) => rgbToHsl(rgb(value))
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const fromHsl = (h, s, l) => toHex(hslToRgb(((h % 360) + 360) % 360, clamp(s, 0, 100), clamp(l, 0, 100)))
const blend = (a, b, t) => hex(mix(rgb(a), rgb(b), t))
const tinted = (value, p) => hex(tint(rgb(value), p))

export const ratio = (a, b) => contrast(rgb(a), rgb(b))
/** Blanco o grafito, el que más contraste tenga sobre `bg`. */
export const onColor = (bg) => (ratio(bg, WHITE) >= ratio(bg, INK) ? WHITE : INK)

/** Ajusta la luminosidad de `value`, conservando tono y saturación, hasta `target` de contraste con `against`. */
export function reach(value, against, target) {
  const { h, s, l } = hsl(value)
  const step = rgbToHsl(rgb(against)).l > 50 ? -1 : 1
  let out = value
  for (let light = l; ratio(out, against) < target && light >= 0 && light <= 100; light += step) out = fromHsl(h, s, light)
  return out
}

/** Como deriveText de Grado: el color mezclado con el texto lo justo para leerse sobre su tinte. */
function textOnTint(color, foreground, surfaces, min = 4.5, amount = 0.1) {
  const tints = surfaces.map((surface) => blend(surface, color, amount))
  for (let step = 0; step <= 100; step++) {
    const text = blend(color, foreground, step / 100)
    if (tints.every((t) => ratio(text, t) >= min)) return text
  }
  return foreground
}

export function level(value) {
  if (value >= 7) return { label: 'AAA', tone: 'success' }
  if (value >= 4.5) return { label: 'AA', tone: 'success' }
  return { label: 'Bajo', tone: 'warning' }
}
export const formatRatio = (value) => `${value.toFixed(1).replace('.', ',')} : 1`

/**
 * El texto sobre el principal y, para botones y bordes, si se distingue sobre blanco
 * (3 : 1, WCAG 1.4.11).
 */
export function primaryContrast(primary) {
  const value = ratio(primary, onColor(primary))
  return {
    value,
    text: formatRatio(value),
    ...level(value),
    warning: ratio(primary, WHITE) < 3 ? 'Apenas se distingue de un fondo blanco.' : null,
  }
}

// OKLCH (Björn Ottosson): las armonías giran el tono sin cambiar la luz percibida.
// En HSL, un amarillo y un azul con la misma luminosidad no pesan lo mismo.
const toLinear = (v) => {
  const c = v / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const fromLinear = (v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))

export function oklch(value) {
  const { r, g, b } = rgb(value)
  const [lr, lg, lb] = [r, g, b].map(toLinear)
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(A, B),
    h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360,
  }
}

/** OKLCH → HEX. Si el color no cabe en sRGB, baja el croma hasta que quepa. */
export function fromOklch(L, C, H) {
  const angle = (H * Math.PI) / 180
  for (let c = C; ; c = Math.max(0, c - 0.005)) {
    const A = c * Math.cos(angle),
      B = c * Math.sin(angle)
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
    const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
    const linear = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ]
    if (c === 0 || linear.every((v) => v >= -0.0001 && v <= 1.0001)) {
      const [r, g, b] = linear.map((v) => fromLinear(clamp(v, 0, 1)))
      return hex({ r, g, b })
    }
  }
}

/**
 * Paletas que combinan con el principal: un acento (menús, selección y segundo color de los
 * gráficos) y un destacado (tercer color de los gráficos). Con la berenjena o un gris, la
 * primera es la de marca.
 */
export function harmonies(primary) {
  const p = oklch(primary)
  if (p.c < 0.03) {
    return [
      MARCA,
      ...NEUTRAL_PAIRS.map(({ hues, ...meta }) => ({
        ...meta,
        accent: fromOklch(0.78, 0.14, hues[0]),
        highlight: fromOklch(0.72, 0.2, hues[1]),
      })),
    ]
  }
  // Sobre un principal oscuro, acentos claros; sobre uno claro, acentos más oscuros.
  const light = p.l >= 0.62
  const list = HARMONIES.map(({ turn, ...meta }) =>
    turn
      ? {
          ...meta,
          accent: fromOklch(light ? 0.55 : 0.78, clamp(p.c, 0.09, 0.15), p.h + turn[0]),
          highlight: fromOklch(0.72, clamp(p.c * 1.2, 0.12, 0.22), p.h + turn[1]),
        }
      : {
          ...meta,
          accent: fromOklch(light ? 0.5 : 0.86, Math.min(p.c, 0.1), p.h),
          highlight: fromOklch(light ? 0.86 : 0.62, Math.min(p.c * 1.2, 0.2), p.h),
        },
  )
  return primary === BRAND.primary ? [MARCA, ...list] : list
}

/** Un acento que no está entre las sugeridas, como el secundario de un código antiguo, se conserva. */
function palettesFor(primary, accent) {
  const list = harmonies(primary)
  if (list.some((palette) => palette.accent === accent)) return list
  const highlight = primary === BRAND.primary ? BRAND.highlight : fromHsl(hsl(primary).h + 27, 94, 69)
  return [...list, { id: 'personalizada', name: 'Personalizada', description: 'El acento de tu código de tema.', accent, highlight }]
}

/** Cambia el principal y conserva el tipo de paleta: la tríada del rojo pasa a la tríada del azul. */
/** Tono, saturación y luz (0–360, 0–100, 0–100) de un HEX, para los deslizadores del estudio. */
export const hexToHsl = (value) => {
  const c = hsl(value)
  return { h: Math.round(c.h), s: Math.round(c.s), l: Math.round(c.l) }
}
export const hslToHex = (h, s, l) => fromHsl(h, s, l)

/**
 * «Arreglar» del estudio: oscurece (o aclara) la marca lo justo para que su texto llegue a 4,5 : 1,
 * sin cambiar el tono. Devuelve el mismo color si ya llega.
 */
export function fixBrand(value) {
  const { h, s, l } = hexToHsl(value)
  if (ratio(value, onColor(value)) >= TEXT_MIN) return value
  for (let step = 1; step <= 60; step++) {
    for (const next of [l - step, l + step]) {
      if (next < 0 || next > 100) continue
      const candidate = fromHsl(h, s, next)
      if (ratio(candidate, onColor(candidate)) >= TEXT_MIN) return candidate
    }
  }
  return value
}

export function withPrimary(config, primary) {
  const current = harmonies(config.primary).find((palette) => palette.accent === config.accent)?.id
  const list = harmonies(primary)
  return { ...config, primary, accent: (list.find((palette) => palette.id === current) ?? list[0]).accent }
}

function applyVariant(variant, { primary, accent, highlight }) {
  const p = hsl(primary)
  if (variant === 'S') {
    // Más luz, pero sin entrar en la franja en la que ni el blanco ni el grafito llegan a 4,5 : 1.
    const soft = (light) => fromHsl(p.h, p.s < 10 ? p.s : Math.max(20, p.s - 15), light)
    let light = Math.min(58, p.l + 12)
    while (light > p.l && ratio(soft(light), onColor(soft(light))) < 4.5) light -= 1
    return {
      primary: soft(light),
      accent: tinted(accent, 0.65),
      highlight: tinted(highlight, 0.7),
    }
  }
  if (variant === 'C')
    return { primary: reach(primary, WHITE, 7), accent: reach(accent, WHITE, 4.5), highlight: reach(highlight, WHITE, 4.5) }
  return { primary, accent, highlight }
}

/** Las paletas del principal con sus colores finales, ya con la variante aplicada. */
export function buildPalettes(primary, accent, variant = 'F') {
  return palettesFor(primary, accent).map((palette) => {
    const colors = applyVariant(variant, { primary, accent: palette.accent, highlight: palette.highlight })
    return { ...palette, colors: { ...colors, soft: tinted(colors.primary, 0.1) } }
  })
}

/**
 * Tokens de Grado para una paleta, con el único diseño de Grado (0.10 «Jornada»): lienzo gris
 * claro con un punto cálido (WARM), tarjetas, menús y campos blancos, y la barra lateral sobre el
 * lienzo con la sección activa un paso más oscura. El botón principal es la tinta, como en Grado; el
 * color elegido es la marca (brand): enlaces, foco, cabecera, datos y tintes. En oscuro se aclara
 * lo justo para su texto.
 */
export function themeTokens(palette, { radius = 'r10', font = 'inter', primaryMode = 'ink' } = {}) {
  const { primary: brand, accent, highlight } = palette.colors
  const h = Math.round(hsl(brand).h),
    ps = hsl(brand).s,
    ah = hsl(accent)
  const min = TEXT_MIN
  const warm = (mode, name) => fromOklch(...WARM[mode][name])
  // Cabecera oscura con el tono de la marca; si la marca es casi gris, gris.
  const k = clamp(ps / 40, 0, 1)
  const n = (sat, light) => fromHsl(h, sat * k, light)
  // Escala tonal de un color, como la calcula Grado: texto que llega al mínimo, tinte al 10 % y borde al 30 %.
  const scale = (name, color, fg, backgrounds, card) => ({
    [`${name}-text`]: textOnTint(color, fg, backgrounds, min),
    [`${name}-subtle`]: blend(card, color, 0.1),
    [`${name}-border`]: blend(card, color, 0.3),
  })

  const lightBg = warm('light', 'background')
  const lightMuted = warm('light', 'muted')
  const lightBorder = warm('light', 'border')
  const lightFg = warm('light', 'foreground')
  const onBrand = onColor(brand)
  const brandLight = scale('brand', brand, lightFg, [lightBg, WHITE], WHITE)
  const light = {
    background: lightBg,
    foreground: lightFg,
    card: WHITE,
    'card-foreground': lightFg,
    popover: WHITE,
    'popover-foreground': lightFg,
    primary: primaryMode === 'brand' ? brand : lightFg,
    'primary-foreground': primaryMode === 'brand' ? onBrand : WHITE,
    ...scale('primary', primaryMode === 'brand' ? brand : lightFg, lightFg, [lightBg, WHITE], WHITE),
    brand,
    'brand-foreground': onBrand,
    ...brandLight,
    secondary: lightMuted,
    'secondary-foreground': lightFg,
    muted: lightMuted,
    'muted-foreground': reach(warm('light', 'muted-foreground'), lightMuted, min),
    // Tercer nivel: parte más claro y oscurece lo justo para pasar sobre el gris.
    'tertiary-foreground': reach(warm('light', 'tertiary-foreground'), lightMuted, min),
    accent,
    'accent-foreground': onColor(accent),
    ...scale('accent', accent, lightFg, [lightBg, WHITE], WHITE),
    border: lightBorder,
    input: warm('light', 'input'),
    field: WHITE,
    ring: brand,
    header: brand,
    'header-foreground': onBrand,
    'brand-pink': highlight,
    'chart-1': brand,
    'chart-2': accent,
    'chart-3': highlight,
    // Barra lateral en gris claro y sección activa en el tinte de la marca (0.11): el único acento de la
    // vista dice dónde estás. La fila actual de una lista, igual.
    sidebar: warm('light', 'sidebar'),
    'sidebar-foreground': lightFg,
    'sidebar-primary': brand,
    'sidebar-primary-foreground': onBrand,
    'sidebar-accent': brandLight['brand-subtle'],
    'sidebar-accent-foreground': brandLight['brand-text'],
    'state-current': brandLight['brand-subtle'],
    'sidebar-border': lightBorder,
    'sidebar-ring': brand,
  }

  const darkBg = warm('dark', 'background')
  const darkCard = warm('dark', 'card')
  const darkFg = warm('dark', 'foreground')
  const darkMuted = warm('dark', 'muted')
  // La marca oscura es una versión clara y suave de la de serie (con la berenjena, #C39BDB
  // aprox.) y se aclara más si su texto no llega al mínimo.
  const darkTone = (light) => fromHsl(h, Math.min(ps, 47), light)
  let darkLight = 73
  while (darkLight < 90 && ratio(darkTone(darkLight), onColor(darkTone(darkLight))) < min) darkLight += 1
  const darkBrand = darkTone(darkLight)
  // El acento oscuro, igual: se aclara hasta que su texto llega al mínimo.
  const accentTone = (light) => fromHsl(ah.h, Math.min(60, ah.s), light)
  let accentLight = 45
  while (accentLight < 85 && ratio(accentTone(accentLight), onColor(accentTone(accentLight))) < min) accentLight += 1
  const darkAccent = accentTone(accentLight)
  const darkBorder = warm('dark', 'border')
  const brandDark = scale('brand', darkBrand, darkFg, [darkBg, darkCard], darkCard)
  const dark = {
    background: darkBg,
    foreground: darkFg,
    card: darkCard,
    'card-foreground': darkFg,
    popover: warm('dark', 'popover'),
    'popover-foreground': darkFg,
    primary: primaryMode === 'brand' ? darkBrand : darkFg,
    'primary-foreground': primaryMode === 'brand' ? onColor(darkBrand) : lightFg,
    ...scale('primary', primaryMode === 'brand' ? darkBrand : darkFg, darkFg, [darkBg, darkCard], darkCard),
    brand: darkBrand,
    'brand-foreground': onColor(darkBrand),
    ...brandDark,
    secondary: warm('dark', 'secondary'),
    'secondary-foreground': darkFg,
    muted: darkMuted,
    'muted-foreground': reach(warm('dark', 'muted-foreground'), darkMuted, min),
    'tertiary-foreground': reach(warm('dark', 'tertiary-foreground'), darkMuted, min),
    accent: darkAccent,
    'accent-foreground': onColor(darkAccent),
    ...scale('accent', darkAccent, darkFg, [darkBg, darkCard], darkCard),
    border: darkBorder,
    input: warm('dark', 'input'),
    field: darkCard,
    ring: darkBrand,
    header: n(60, 18),
    'header-foreground': WHITE,
    'brand-pink': highlight,
    'chart-1': darkBrand,
    'chart-2': accent,
    'chart-3': highlight,
    sidebar: warm('dark', 'sidebar'),
    'sidebar-foreground': darkFg,
    'sidebar-primary': darkBrand,
    'sidebar-primary-foreground': onColor(darkBrand),
    'sidebar-accent': brandDark['brand-subtle'],
    'sidebar-accent-foreground': brandDark['brand-text'],
    'state-current': brandDark['brand-subtle'],
    'sidebar-border': warm('dark', 'sidebar-border'),
    'sidebar-ring': darkBrand,
  }
  const px = radiusPx(radius)
  return { light, dark, radius: rem(px), radiusField: rem(px), radiusPanel: rem(px ? px + 2 : 0), font: fontById(font).stack }
}

/** Variables CSS listas para un atributo style: { '--k5-primary': '#…', … }. */
export function cssVariables(tokens, mode = 'light') {
  const out = {
    '--k5-radius': tokens.radius,
    '--k5-radius-field': tokens.radiusField,
    '--k5-radius-panel': tokens.radiusPanel,
    '--k5-font-sans': tokens.font,
  }
  for (const [name, value] of Object.entries(tokens[mode])) out[`--k5-${name}`] = value
  return out
}

/**
 * Código corto que guarda la configuración: GRADO-5C068C-2ED8C3-F-R10[-BARLOW][-COMPACT|-COMFORT][-P][-D],
 * con la marca, el acento, la variante, el radio (0 a 16 px), la fuente, la densidad, el botón
 * principal en color de marca (P) y el oscuro. Con la
 * fuente por defecto (Inter desde 0.6; antes, Barlow) no se escribe. Los códigos de antes de 0.10
 * pueden llevar la base (M marca, K campo): se abren igual y la base se ignora, porque ya no hay temas.
 */
export function encodeTheme(config) {
  const c = { ...DEFAULTS, ...config }
  const font = fontById(c.font).id
  return [
    'GRADO',
    c.primary.slice(1),
    c.accent.slice(1),
    c.variant,
    `R${radiusPx(c.radius)}`,
    font === DEFAULTS.font ? null : font.toUpperCase(),
    DENSITY_FLAGS[c.density] ?? null,
    c.primaryMode === 'brand' ? 'P' : null,
    c.dark ? 'D' : null,
  ]
    .filter(Boolean)
    .join('-')
}

export function decodeTheme(code) {
  const m = String(code ?? '')
    .trim()
    .toUpperCase()
    .match(/^GRADO-([0-9A-F]{6})-([0-9A-F]{6})-([FESC])-R(\d{1,2})((?:-[A-Z0-9]+)*)$/)
  if (!m || !RADIUS_STEPS.includes(Number(m[4]))) return null
  const flags = m[5].split('-').filter(Boolean)
  const known = new Set(['M', 'K', 'D', 'P', ...Object.values(DENSITY_FLAGS)])
  const fonts = flags.filter((flag) => !known.has(flag))
  // Una sola densidad: «-COMPACT-COMFORT» no es un tema.
  const densities = flags.filter((flag) => Object.values(DENSITY_FLAGS).includes(flag))
  if (densities.length > 1) return null
  const font = fonts.length ? FONTS.find((item) => item.id.toUpperCase() === fonts[0]) : fontById(DEFAULTS.font)
  if (!font || fonts.length > 1) return null
  // La antigua propuesta «Equilibrada» (E) ya no existe: esos códigos se abren con «Fiel».
  return {
    primary: `#${m[1]}`,
    accent: `#${m[2]}`,
    variant: m[3] === 'E' ? 'F' : m[3],
    radius: `r${Number(m[4])}`,
    font: font.id,
    density: Object.keys(DENSITY_FLAGS).find((key) => flags.includes(DENSITY_FLAGS[key])) ?? 'default',
    dark: flags.includes('D'),
    primaryMode: flags.includes('P') ? 'brand' : 'ink',
  }
}

/** Todo lo que necesita la web para una configuración. */
export function resolveTheme(config) {
  const c = { ...DEFAULTS, ...config }
  const palettes = buildPalettes(c.primary, c.accent, c.variant)
  const palette = palettes.find((p) => p.accent === c.accent)
  const variant = VARIANTS.find((v) => v.id === c.variant) ?? VARIANTS[0]
  return {
    config: c,
    palettes,
    palette,
    variant,
    density: DENSITIES.find((item) => item.id === c.density) ?? DENSITIES[0],
    font: fontById(c.font),
    tokens: themeTokens(palette, c),
    code: encodeTheme(c),
  }
}

/**
 * Combinaciones que revisa el panel de contraste, en claro y, si el tema lo incluye, en oscuro.
 * Texto: 4,5 : 1. Elementos gráficos (`ui`): 3 : 1, WCAG 1.4.11; si no llegan, es un aviso.
 */
export function contrastChecks({ config, tokens }) {
  const text = TEXT_MIN
  const checks = []
  for (const mode of config.dark ? ['light', 'dark'] : ['light']) {
    const c = tokens[mode]
    checks.push({ mode, label: 'Texto sobre el color de marca', background: c.brand, foreground: c['brand-foreground'], min: text })
    if (config.primaryMode === 'brand')
      checks.push({ mode, label: 'Botón principal', background: c.primary, foreground: c['primary-foreground'], min: text })
    checks.push({ mode, label: 'Enlaces y texto de marca', background: c.background, foreground: c['brand-text'], min: text })
    checks.push({ mode, label: 'Texto de marca sobre tinte', background: c['brand-subtle'], foreground: c['brand-text'], min: text })
    checks.push({ mode, label: 'Texto secundario', background: c.muted, foreground: c['muted-foreground'], min: text })
    checks.push({ mode, label: 'Texto terciario', background: c.muted, foreground: c['tertiary-foreground'], min: text })
    if (mode === 'light')
      checks.push({ mode, label: 'Acento sobre el fondo', background: c.background, foreground: c.accent, min: 3, ui: true })
    checks.push({ mode, label: 'Texto sobre el acento', background: c.accent, foreground: c['accent-foreground'], min: text })
  }
  return checks.map((check) => {
    const value = ratio(check.background, check.foreground)
    const pass = value >= check.min
    const status = pass ? 'ok' : check.ui ? 'warning' : 'fail'
    const tag = pass ? (check.ui ? 'Visible' : level(value).label) : check.ui ? 'Aviso' : 'No llega'
    return {
      ...check,
      ui: Boolean(check.ui),
      value,
      text: formatRatio(value),
      pass,
      status,
      tag,
      tone: { ok: 'success', warning: 'warning', fail: 'danger' }[status],
    }
  })
}

// Los mismos selectores del oscuro que tokens.css: el tema se importa después y gana.
const DARK_SELECTOR = '.dark,\n[data-theme="dark"]'

/**
 * grado-tema.css: cada token como --k5-* (componentes de Grado) y con su alias sin
 * prefijo (utilidades de Tailwind). Con Tailwind 3 los alias van en HSL, como tokens-hsl.css.
 */
export function themeCss({ config, palette, variant, font, tokens, code }, { styles = 'tailwind4' } = {}) {
  const alias = (value) => {
    if (styles !== 'tailwind3') return value
    try {
      return toHslTriplet(rgb(value))
    } catch {
      const c = hsl(value)
      return `${c.h.toFixed(1)} ${c.s.toFixed(1)}% ${c.l.toFixed(1)}%`
    }
  }
  const block = (selector, colors, extra = []) => {
    const lines = []
    for (const [name, value] of Object.entries(colors)) lines.push(`  --k5-${name}: ${value};`, `  --${name}: ${alias(value)};`)
    return `${selector} {\n${[...extra, ...lines].join('\n')}\n}`
  }
  const head = `/* grado-tema.css · ${code}\n   Marca ${config.primary} · Paleta «${palette.name}», acento ${config.accent} · Variante «${variant.name}» · Fuente ${font.name}\n   Impórtalo después de los estilos de Grado. Generado en la web de Grado. */`
  const parts = [
    head,
    block(':root', tokens.light, [
      `  --k5-radius: ${tokens.radius};`,
      `  --radius: ${tokens.radius};`,
      `  --k5-radius-field: ${tokens.radiusField};`,
      `  --k5-radius-panel: ${tokens.radiusPanel};`,
      `  --k5-font-sans: ${tokens.font};`,
    ]),
  ]
  // Como en Grado, al imprimir no se aplica el oscuro: papel blanco y texto oscuro.
  if (config.dark) parts.push(`@media not print {\n${block(DARK_SELECTOR, tokens.dark).replace(/^(?=.)/gm, '  ')}\n}`)
  // Tailwind 4 lee la fuente de --k5-font-sans. El preset de Tailwind 3 escribe la de marca en su
  // base (html): :root pesa más que html, así que la página usa la fuente del tema.
  if (styles === 'tailwind3')
    parts.push('/* Fuente del tema por encima de la base de Tailwind 3. */\n:root {\n  font-family: var(--k5-font-sans);\n}')
  return `${parts.join('\n\n')}\n`
}

/**
 * Pasos de instalación con el tema, según framework y estilos. Con bundler, Inter sale de
 * @1k5-tech-es/grado/fonts.css y las demás fuentes de Fontsource; en HTML, Inter se copia del
 * paquete y las demás se enlazan a Google Fonts. En HTML, los Web Components de
 * @1k5-tech-es/grado-elements traen lo interactivo.
 */
export function installSteps({ config, font }, { framework = 'react', styles = 'tailwind4' } = {}) {
  const fontPackage = font.package ? ` \\\n  ${font.package}` : ''
  const install =
    framework === 'html'
      ? 'npm install @1k5-tech-es/grado @1k5-tech-es/grado-elements'
      : `npm install @1k5-tech-es/grado @1k5-tech-es/grado-${framework}${fontPackage}`
  const attrs = config.density && config.density !== 'default' ? ` data-k5-density="${config.density}"` : ''
  const htmlTag = `<html lang="es"${attrs}>`
  const main = framework === 'vue' ? 'main.ts' : 'main.tsx'
  const fontImports = font.bundled
    ? "import '@1k5-tech-es/grado/fonts.css';\n"
    : font.package
      ? `${FONT_WEIGHTS.map((weight) => `import '${font.package}/${weight}.css';`).join('\n')}\n`
      : ''
  let entry, fontEntry, elements
  if (framework === 'html') {
    const fontLinks = font.bundled
      ? '  <link rel="stylesheet" href="/grado/dist/fonts.css">\n'
      : font.href
        ? `  <link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n  <link rel="stylesheet" href="${font.href}">\n`
        : ''
    entry = {
      label: 'index.html · copia dist/ y assets/fonts/ de @1k5-tech-es/grado a /grado, y tu tema a /grado/grado-tema.css',
      code: `${htmlTag}\n<head>\n${fontLinks}  <link rel="stylesheet" href="/grado/dist/tokens.css">\n  <link rel="stylesheet" href="/grado/dist/grado.min.css">\n  <link rel="stylesheet" href="/grado/grado-tema.css">\n</head>`,
    }
    elements = {
      label: 'Componentes interactivos · copia dist/grado-elements.min.js de @1k5-tech-es/grado-elements',
      code: `<script type="module" src="/grado/grado-elements.min.js"></script>\n\n<k5-combobox label="Provincia" name="provincia">\n  <option value="md">Madrid</option>\n</k5-combobox>`,
    }
  } else if (styles === 'css') {
    entry = {
      label: `Entrada de tu aplicación · ${main}`,
      code: `${fontImports}import '@1k5-tech-es/grado/tokens.css';\nimport '@1k5-tech-es/grado/grado.css';\nimport './grado-tema.css';`,
    }
  } else {
    entry =
      styles === 'tailwind3'
        ? {
            label: 'CSS global · con el preset de Grado en tailwind.config.js',
            code: `@import '@1k5-tech-es/grado/tokens-hsl.css';\n@import '@1k5-tech-es/grado/grado.css';\n@import './grado-tema.css';\n\n@tailwind base;\n@tailwind components;\n@tailwind utilities;`,
          }
        : {
            label: 'CSS global',
            code: `@import 'tailwindcss';\n@import '@1k5-tech-es/grado/tailwind.css';\n@import '@1k5-tech-es/grado/grado.css' layer(components);\n@import './grado-tema.css';`,
          }
    // La fuente va en la entrada de JavaScript: así el bundler resuelve las rutas de sus archivos.
    if (fontImports) fontEntry = { label: `Entrada de tu aplicación · ${main} · fuente ${font.name}`, code: fontImports.trimEnd() }
  }
  // El paso del archivo no lleva código: la web pone ahí el CSS del tema (themeCss).
  const steps = [
    { label: 'Terminal · en tu aplicación, con el .npmrc de Instalación', code: install },
    { label: framework === 'html' ? 'grado/grado-tema.css · guarda aquí tu tema' : 'src/grado-tema.css · guarda aquí tu tema', file: true },
    entry,
  ]
  if (fontEntry) steps.push(fontEntry)
  if (elements) steps.push(elements)
  if (framework !== 'html' && (attrs || config.dark))
    steps.push({ label: 'index.html', code: `${htmlTag}${config.dark ? '\n<!-- Modo oscuro: añade class="dark" a <html> -->' : ''}` })
  return steps
}

/** Comando de una línea para cuando exista el CLI de Grado. */
export const cliCommand = (code, { framework = 'react', styles = 'tailwind4' } = {}) =>
  `npx @1k5-tech-es/grado init --tema ${code} --framework ${framework}${framework === 'html' ? '' : ` --estilos ${styles}`}`
