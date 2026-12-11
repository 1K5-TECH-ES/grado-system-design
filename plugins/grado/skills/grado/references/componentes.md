# Componentes

Lista de **Grado 0.11.0-rc.1**. Si la app tiene otra versión, los tipos en `node_modules/@1k5-tech-es/grado-react/dist/*.d.ts` (o `grado-vue`) mandan: un componente de esta lista que no esté ahí es de una versión posterior.

## 1. Primer componente

React:

```tsx
import { Button, Field, Input } from '@1k5-tech-es/grado-react'

export function FormInstalacion() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Field label="Potencia instalada" required>
        <Input suffix="kWp" inputMode="decimal" />
      </Field>
      <Button type="submit">Guardar instalación</Button>
    </form>
  )
}
```

Vue:

```vue
<script setup>
import { ref } from 'vue'
import { Button, Field, Input } from '@1k5-tech-es/grado-vue'
const potencia = ref('8,4')
</script>

<template>
  <form @submit.prevent>
    <Field label="Potencia instalada" required>
      <Input v-model="potencia" suffix="kWp" inputmode="decimal" />
    </Field>
    <Button type="submit">Guardar instalación</Button>
  </form>
</template>
```

## 2. React y Vue: mismas props, distinta forma de escuchar

| React | Vue |
|---|---|
| `value` + `onValueChange` / `onChange` | `v-model` (`modelValue` / `update:modelValue`) |
| `open` + `onOpenChange` (`Dialog`, `Drawer`, `Sheet`…) | `v-model:open` |
| `footer={<…/>}` y otras props que reciben nodos | slot con el mismo nombre: `<template #footer>` |
| `className` | `class` |

En React, todos los componentes aceptan `ref`.

## 3. Qué hay

- **Armazón:** `AppShell`, `Nav`, `NavSection`, `NavGroup`, `NavItem`, `AppSearch`, `AppLogo`, `Avatar`, `AvatarGroup`, `PageHeader`
- **Maquetación y texto:** `Container`, `Stack`, `Grid`, `Separator`, `Heading`, `Text`, `Link`, `Kbd`
- **Tarjetas:** `Card` (`variant`: `panel`, `alert` o `plain`), `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`
- **Acciones:** `Button`, `IconButton`, `CopyButton`, `DropdownMenu`, `Menu` (con `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `MenuGroup`, `MenuLabel` y `MenuSeparator`, desde 0.11), `ContextMenu`, `CommandPalette`, `ActionBar`
- **Formularios:** `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `NumberInput`, `PasswordInput`, `SearchInput`, `Combobox`, `MultiSelect`, `SegmentedControl`, `ToggleGroup`, `DatePicker`, `DateRangePicker`, `TimePicker`, `Calendar`, `FileUpload`
- **Campos españoles:** `NifInput`, `IbanInput`, `PhoneInput`, `AddressInput`
- **Datos:** `Table`, `DataTable` (orden, selección, paginación, datos del servidor con `manual`, selector de columnas, cabecera fija con `maxHeight`, filas virtuales automáticas a partir de 200 filas, CSV), `Pagination`, `FilterBar`, `FilterChip`, `DescriptionList`, `Timeline`, `Stepper`, `Kpi`, `KpiGroup`, `Badge`, `Tag`, `Status`, `Meter`, `Progress`
- **Feedback:** `Alert`, `Banner`, `Toaster` + `toast()`, `Toast` (un aviso suelto, controlado con `open`), `EmptyState`, `Skeleton`, `Spinner`
- **Superposiciones:** `Dialog`, `AlertDialog`, `Drawer`, `Sheet`, `Popover`, `Tooltip`, `Accordion`, `Tabs`, `Breadcrumbs`
- **Gráficos:** `LineChart`, `AreaChart`, `BarChart`, `Donut`, `Sparkline`, `Heatmap`
- **Energía:** `EnergyFlow`, `PriceChart` (tarifa 2.0TD), `BatteryLevel` e iconos: `SolarPanelIcon`, `InverterIcon`, `HomeBatteryIcon`, `WallboxIcon`, `HeatPumpIcon`, `ElectricMeterIcon`, `PowerGridIcon`
- **Idioma:** `GradoProvider` (React y Vue) y el plugin `Grado` (Vue), sección 6
- **Formularios con librería:** `@1k5-tech-es/grado-react/react-hook-form` y `@1k5-tech-es/grado-vue/vee-validate` traen `Form`, `FormField` y `ErrorSummary`
- **`labs`** (`@1k5-tech-es/grado-react/labs` o `grado-vue/labs`): `TariffComparison`, `SignaturePad`, `SolarForecast`, `Amount` + `formatEuro`/`formatEnergy`/`formatPower`, `RelativeTime`, `useTheme` + `ThemeToggle`, `ScrollArea`, `useHotkey`, `VisuallyHidden`. Necesitan además `@import '@1k5-tech-es/grado/labs.css'` después de `grado.css`, y su API puede cambiar en una versión menor sin aviso.

Funciones útiles: `buttonClass()`, `badgeClass()`… dan las clases de un componente para aplicarlas a otro elemento (un `<a>` o el `Link` del router con aspecto de botón). `cx()` une clases.

Para saber cuándo usar cada uno, qué evitar y qué cuidar de accesibilidad, lee su guía: [guias/indice.md](guias/indice.md) dice en qué archivo está.

Antes de escribir un componente propio, busca aquí: casi todo lo que suelen tener las apps de 1KOMMA5° (tablas con filtros, formularios con NIF o IBAN, diálogos, avisos, gráficos de energía) ya existe.

## 4. Avisos (`toast`)

Pon `<Toaster />` **una vez** en la raíz de la app y llama a `toast()` desde cualquier sitio:

```ts
import { toast } from '@1k5-tech-es/grado-react' // o grado-vue

toast.success('Oferta guardada')
toast.error('No se pudo enviar', { description: 'Revisa la conexión' })
await toast.promise(guardar(), { loading: 'Guardando…', success: 'Guardado', error: 'Error al guardar' })
```

## 5. Iconos

Los componentes que aceptan `icon` reciben un componente (`icon={Save}`), no un elemento (`icon={<Save />}`). Grado usa la línea de **Lucide** (`lucide-react` o `lucide-vue-next`), que instala la app.

## 6. Idioma

Los textos internos (cerrar, paginación, errores…) vienen en español. Para alemán o inglés:

```tsx
// React
import { GradoProvider } from '@1k5-tech-es/grado-react'
import de from '@1k5-tech-es/grado/messages/de'
;<GradoProvider locale="de-DE" messages={de}>
  <App />
</GradoProvider>
```

```ts
// Vue
import { Grado } from '@1k5-tech-es/grado-vue'
import de from '@1k5-tech-es/grado/messages/de'
createApp(App).use(Grado, { locale: 'de-DE', messages: de }).mount('#app')
```

Importa siempre los mensajes desde `@1k5-tech-es/grado/messages/de` o `/en`: dejarán de venir incluidos en la 1.0.

## 7. Next.js

Con el App Router se pueden importar desde un Server Component: los componentes con estado ya llevan `'use client'`.

## 8. HTML sin framework: Web Components

`@1k5-tech-es/grado-elements` trae `k5-combobox`, `k5-dialog`, `k5-tabs`, `k5-menu` y `k5-toaster` (con `toast()`). Generan el mismo HTML que React y Vue y no usan shadow DOM, así que `grado.css` se aplica igual. Para lo demás (botones, campos, tablas, badges) se usan las clases `k5-…` directamente sobre el HTML.

```html
<button data-k5-open="nota" class="k5-btn k5-btn--primary">Nueva nota</button>
<k5-dialog id="nota" label="Nueva nota">
  <p>Contenido</p>
  <div slot="footer"><button class="k5-btn k5-btn--primary">Guardar</button></div>
</k5-dialog>
```

La sintaxis completa y los eventos están en `node_modules/@1k5-tech-es/grado-elements/README.md`. Los textos salen del `lang` de la página.

## 9. Novedades de 0.9 («Precisión», con lo de 0.8)

Úsalas en lugar de montarlas a mano:

- **Atajos:** `shortcut={['⌘', 'K']}` en `Button`, `Tooltip`, las opciones de `DropdownMenu` y `ContextMenu`, `MenuItem` y la acción de `toast()`. Pinta las teclas y pone `aria-keyshortcuts`; la tecla la escucha la app.
- **Listados:** `PageHeader variant="bar"` (fila de 44 px con un `SegmentedControl` para las vistas), `KpiGroup variant="strip"`, `FilterBar` con filtros en partes (`{ id, field, operator, value }` y `onEditFilter`), `DataTable groupBy` (con `groupLabel` y grupos plegables) y `Status progress` (`backlog`, `todo`, `started`, `waiting`, `done`, `canceled`) para flujos con orden.
- **Fichas:** `Select variant="property"` para estado, responsable o prioridad; `Drawer modal={false}` para una vista previa sin velo; `Timeline` con `progress`, `author` y `comment` para la actividad.
- **Formularios:** `DatePicker natural` («mañana», «viernes», «en 2 semanas», «20/11»; el valor sigue siendo ISO), `Combobox onCreate` (Vue: `creatable` y `@create`) y `RadioGroup variant="card"` para tarifas o planes.
- **Texto:** `Text tone="tertiary"` para fechas, contadores y pistas (`--k5-tertiary-foreground`).

Al actualizar desde 0.9: un único diseño («Jornada»), sin temas; `Tabs` vuelve al subrayado por defecto (`variant="pill"` para píldoras); campos con radio 10 y filas de tabla de 40 px; `--k5-primary` pasa a la tinta y la berenjena a `--k5-brand`; sin Newsreader; `AppShell` ya no tiene `brandHeader`; `Tabs` sale en píldora por defecto (`variant="line"` para el subrayado); controles de 28 · 36 · 44 px y texto de la interfaz a 14 px. El detalle está en el CHANGELOG.

## 10. Trampas conocidas (0.11.0-rc.1)

- **Hasta la 0.10, `Dialog` deja su contenido montado aunque esté cerrado**: si dentro hay algo pesado, móntalo solo cuando esté abierto (`{open && <Contenido />}` o `v-if="open"`). **Desde la 0.11**, `Dialog`, `AlertDialog` y `Drawer` montan el cuerpo y el pie solo mientras están abiertos y los desmontan al cerrar: no hace falta el `{open && …}`, y lo de dentro pierde su estado al cerrar. Para conservarlo (un formulario largo a medias), `keepMounted` (Vue: `keep-mounted`). `npx @1k5-tech-es/grado migrate` avisa de cada uno con su línea.
- **Confirmaciones: desde la 0.11, no pintes el pie de `AlertDialog` a mano.** Con `confirmLabel` y `onConfirm` (Vue: `confirm-label` y `@confirm`) pinta «Cancelar» y la acción, abre con el foco en «Cancelar» y se cierra al confirmar. Si `onConfirm` devuelve la promesa de la petición, espera con spinner sin dejar cerrar y se cierra al acabar; si falla, se queda abierto. `tone`: `danger` (por defecto), `warning` o `primary`. También `loading`, `confirmDisabled` y `cancelLabel`. Sustituye a los `ConfirmDialog` propios.
- **Cambios sin guardar: desde la 0.11, `dirty` en `Dialog` y `Drawer`.** Cerrar con Escape, el aspa o el fondo pregunta «¿Descartar los cambios?» antes de cerrar; cerrar desde la app (`open` a `false`, el botón «Guardar») no pregunta. No construyas la pregunta a mano con un segundo diálogo.
- **Anchos: desde la 0.11, `size` en `Dialog` y `Drawer`** (`sm`, `md`, `lg`, `xl`). No fijes el ancho con clases. Para uno a medida, cambia `width` con `className`: `max-width` no hace nada, porque manda `width`.
- **Formularios en un diálogo: desde la 0.11, `asForm`** (Vue: `as-form`). Cuerpo y pie van en un mismo `<form>`: el `Button type="submit"` del pie envía sin `form="id"`, Intro también y la validación del navegador funciona. El envío llega a `onSubmit` (Vue: `@submit`) con `event.target` como formulario, y la página no se recarga. Recuerda que `Button` es `type="button"` por defecto.
- **Foco al abrir un diálogo: desde la 0.11, el primer campo del cuerpo** (antes, el aspa). Para otro elemento, márcalo con `data-autofocus`; en React, `autoFocus` dentro de un diálogo no funciona. Cerrar por la vía nativa (`<form method="dialog">`, `close()`) también cierra el estado `open`.
- **Pestañas: desde la 0.11, `count` en cada item de `Tabs` y `lazy` en `Tabs`.** El número va junto al nombre (no lo metas en `label`) y forma parte del nombre accesible. Con `lazy`, cada panel se monta la primera vez que se abre y conserva su estado.
- **Cabeceras largas: desde la 0.11, `wrapHeader` en `Table` y `DataTable`** (y `wrap` en una columna de `DataTable`). Las cabeceras se parten en vez de desbordar la caja; las filas no cambian. No las partas a mano con `<br>` ni con clases.
- **Color con una sola función (0.11): la berenjena dice dónde estás.** La sección activa del menú ya lleva su tinte. Para la fila abierta de una lista o una tabla, `aria-current="true"` (en `Table` ya lo pinta Grado) o el token `--k5-state-current` en tu propia fila; la fila marcada para una acción en lote sigue en gris (`--k5-state-selected`). En una lista de personas, `<Avatar tone="auto">`. En una bandeja: una sola acción llena (el envío), el hilo sobre `--k5-card`, lo entrante en `--k5-muted` sin anillo y lo saliente en `--k5-success-subtle`; como mucho una etiqueta por fila; el plazo solo cuando aprieta (`Status` danger vencido, warning a punto, nada si hay tiempo); los eventos seguidos agrupados en una línea; y no uses la berenjena para nada más (un borrador de IA, con anillo `--k5-brand-border`). No tiñas el menú, no colorees por estado los avatares ni pongas píldoras de color: es lo que se probó con «Pulso» y confundía.
- **`DropdownMenu` solo acepta `items` (`id`, `label`, `disabled`, `danger`, `separator`, `shortcut`) y `onAction(id)`.** No tiene disparador propio, iconos ni opciones marcadas. Hasta la 0.10, para eso había que hacer un menú propio con las clases `k5-menu__…`; desde la 0.11, usa `Menu` y sus partes: disparador propio (`trigger`, en Vue `#trigger`), `MenuItem` con `icon`, `danger`, `shortcut` y `keepOpen`, `MenuGroup` con título, `MenuCheckboxItem` y `MenuRadioGroup`. Contenido libre (campos, texto) sigue siendo cosa de `Popover`.
- **`ContextMenu` puede cambiar sus opciones según lo que haya bajo el puntero.** El `onContextMenu` (`@contextmenu`) de un hijo se ejecuta antes de que se abra el menú: prepara `items` ahí. Si el hijo llama a `event.stopPropagation()`, el menú no se abre. No hace falta un menú propio para un lienzo o un plano. Si lo de dentro ya recibe el foco, `focusable={false}` (desde la 0.11) quita la parada de Tab de la zona.
- **Hasta la 0.10, `Popover` no se abre en la capa superior** (*top layer*): dentro de un contenedor con `overflow: hidden` puede quedar recortado. Desde la 0.11, Popover, DropdownMenu, ContextMenu, Tooltip y las listas de los campos (Combobox, MultiSelect, TimePicker, AddressInput) salen en la capa superior y siguen a su control; no hace falta sacarlos del contenedor.
- **Botón destructivo:** existen `variant="danger"` y `variant="destructive"`; las dos se mantienen.
- **Tailwind 4:** sin `layer(components)` en el import de `grado.css`, las utilidades de Tailwind no pueden sobrescribir los componentes.
- **`labs`** puede cambiar entre versiones menores sin periodo de aviso.
