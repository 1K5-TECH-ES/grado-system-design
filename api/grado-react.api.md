# API de @1k5-tech-es/grado-react

Generado por `npm run api`. Si cambia sin querer, alguien ha cambiado la API pública.

Tipos exportados: AccordionItem, AccordionProps, ActionBarProps, AddressInputProps, AddressOption, AddressValue, AlertDialogProps, AlertProps, AlertTone, AppLogoProps, AppSearchProps, AppShellProps, AvatarGroupProps, AvatarItem, AvatarProps, BadgeProps, BannerProps, BannerTone, BarChartProps, BatteryLevelProps, BatteryState, BreadcrumbItem, BreadcrumbsProps, ButtonProps, CalendarProps, CardDescriptionProps, CardProps, CardSectionProps, CardTitleProps, ChartPoint, ChartSeries, CheckboxProps, ChoiceOption, ComboboxProps, CommandGroup, CommandItem, CommandPaletteProps, ContainerProps, ContainerSize, ContextMenuProps, CopyButtonProps, DataColumn, DataTableProps, DatePickerProps, DateRangePickerProps, DateRangeValue, DescriptionItem, DescriptionLayout, DescriptionListItem, DescriptionListProps, DialogProps, DialogSize, DonutProps, DonutSegment, DonutSlice, DrawerProps, DropdownMenuProps, EmptyStateProps, EnergyFlowDirection, EnergyFlowProps, EnergyIconName, EnergyIconProps, EnergyNode, EnergyNodeName, EnergyNodeState, ErrorSummaryItem, ErrorSummaryProps, FieldCheck, FieldProps, FileUploadProps, FilterBarProps, FilterChipProps, FilterItem, FilterPart, GradoProviderProps, GridColumns, GridMinItemWidth, GridProps, HeadingLevel, HeadingProps, HeadingSize, HeatmapProps, IbanInputProps, IconButtonProps, IconButtonVariant, IconComponent, InputProps, KbdProps, KpiGroupProps, KpiProps, LineChartProps, LinkProps, LinkTone, LinkUnderline, MenuCheckboxItemProps, MenuGroupProps, MenuItemProps, MenuLabelProps, MenuProps, MenuRadioGroupProps, MenuRadioItemProps, MessageKey, Messages, MeterLevel, MeterLevelName, MeterProps, MeterVariant, MultiSelectProps, NavGroupProps, NavItemProps, NavProps, NavSectionProps, NifInputProps, NifKind, NumberInputProps, PageHeaderProps, PaginationProps, PasswordInputProps, PhoneCountry, PhoneCountryCode, PhoneInputProps, PopoverAlign, PopoverProps, PopoverSide, PriceChartProps, PriceSlot, ProgressProps, ProgressState, ProgressTone, RadioGroupProps, RowStatusTone, SearchInputProps, SegmentedControlProps, SelectProps, SeparatorOrientation, SeparatorProps, SkeletonProps, SliderMark, SliderProps, SmallSize, SortState, SpaceStep, SparklineProps, SparklineTone, SpinnerProps, StackAlign, StackDirection, StackJustify, StackProps, StatusProps, StatusTone, StepItem, StepperProps, SwitchProps, TabItem, TableProps, TabsProps, TagProps, TariffPeriod, TextareaProps, TextProps, TextSize, TextTone, TextWeight, TimelineItem, TimelineProps, TimePickerProps, ToastAction, ToasterProps, ToastFunction, ToastItem, ToastOptions, ToastPromiseMessages, ToastProps, ToggleGroupProps, ToggleOption, TooltipProps, UploadItem

## Accordion

ref: HTMLDivElement

```ts
  className?: string
  defaultValue?: string[]
  items: AccordionItem[]
  multiple?: boolean
  onValueChange?: ((value: string[]) => void)
  value?: string[]
```

## ActionBar

ref: HTMLDivElement

```ts
  children?: ReactNode
  className?: string
  clearLabel?: string
  count: number
  inline?: boolean
  label?: string
  onClear?: (() => void)
```

## AddressInput

ref: HTMLInputElement

```ts
  className?: string
  debounce?: number
  defaultValue?: AddressOption | null
  disabled?: boolean
  emptyLabel?: string
  id?: string
  invalid?: boolean
  label?: string
  minChars?: number
  name?: string
  onQueryChange?: ((query: string) => void)
  onValueChange?: ((value: AddressOption | null) => void)
  placeholder?: string
  required?: boolean
  size?: Size
  suggest: (query: string) => Promise<AddressOption[]>
  value?: AddressOption | null
```

## Alert

ref: HTMLDivElement

```ts
  action?: ReactNode
  children?: ReactNode
  className?: string
  dismissLabel?: string
  onDismiss?: (() => void)
  role?: "status" | "alert" | "none"
  title: ReactNode
  tone?: StatusTone
```

## AlertDialog

ref: HTMLDialogElement · admite además los atributos HTML de ese elemento

```ts
  asForm?: boolean
  cancelLabel?: string
  children?: ReactNode
  closeLabel?: string
  closeOnEscape?: boolean
  closeOnOutside?: boolean
  confirmDisabled?: boolean
  confirmLabel?: string
  defaultOpen?: boolean
  description?: ReactNode
  dirty?: boolean
  footer?: ReactNode
  fullscreen?: boolean
  header?: boolean
  keepMounted?: boolean
  loading?: boolean
  onConfirm?: (() => unknown)
  onOpenChange?: ((open: boolean) => void)
  open?: boolean
  size?: DialogSize
  title: ReactNode
  tone?: AlertTone
```

## AppLogo

ref: SVGSVGElement

```ts
  className?: string
  label?: string
```

## AppSearch

ref: HTMLButtonElement · admite además los atributos HTML de ese elemento

```ts
  label?: string
  shortcut?: string
```

## AppShell

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  actions?: ReactNode
  banner?: ReactNode
  brand?: ReactNode
  collapsed?: boolean
  mainId?: string
  menuLabel?: string
  product?: ReactNode
  search?: ReactNode
  sidebar?: ReactNode
  sidebarFooter?: ReactNode
  skipLabel?: string
```

## AreaChart

ref: HTMLElement

```ts
  area?: boolean
  categoryKey: keyof T & string
  categoryLabel?: string
  className?: string
  data: T[]
  decimals?: number
  description?: ReactNode
  height?: string | number
  interactive?: boolean
  legend?: boolean
  locale?: string
  series: ChartSeries[]
  title?: ReactNode
  unit?: string
```

## Avatar

ref: HTMLSpanElement · admite además los atributos HTML de ese elemento

```ts
  initials?: string
  name?: string
  size?: Size
  src?: string
  status?: AvatarStatus
  tone?: AvatarTone | "auto"
```

## AvatarGroup

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  items: AvatarItem[]
  max?: number
  size?: Size
```

## Badge

ref: HTMLSpanElement · admite además los atributos HTML de ese elemento

```ts
  icon?: IconComponent
  tone?: BadgeTone
```

## badgeClass

```ts
(options?: { tone?: BadgeTone; }) => string
```

## Banner

ref: HTMLDivElement

```ts
  action?: ReactNode
  children?: ReactNode
  className?: string
  dismissLabel?: string
  onDismiss?: (() => void)
  role?: "status" | "alert" | "none"
  title: ReactNode
  tone?: BannerTone
```

## BarChart

ref: HTMLElement

```ts
  categoryKey: keyof T & string
  categoryLabel?: string
  className?: string
  data: T[]
  decimals?: number
  description?: ReactNode
  height?: string | number
  interactive?: boolean
  legend?: boolean
  locale?: string
  series: ChartSeries[]
  stacked?: boolean
  title?: ReactNode
  unit?: string
```

## BatteryLevel

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  capacity?: number
  decimals?: number
  label?: string
  level: number
  locale?: string
  power?: number | null
  reserve?: number
  size?: "sm" | "md"
```

## Breadcrumbs

ref: HTMLElement

```ts
  className?: string
  items: BreadcrumbItem[]
  label?: string
```

## Button

ref: HTMLButtonElement · admite además los atributos HTML de ese elemento

```ts
  block?: boolean
  icon?: IconComponent
  iconOnly?: boolean
  loading?: boolean
  shortcut?: string[]
  size?: Size
  variant?: ButtonVariant
```

## buttonClass

```ts
(options?: { variant?: ButtonVariant; size?: Size; iconOnly?: boolean; block?: boolean; }) => string
```

## Calendar

ref: HTMLDivElement

```ts
  className?: string
  defaultMonth?: string
  defaultValue?: string | DateRangeValue
  label?: string
  locale?: string
  max?: string
  min?: string
  mode?: "single" | "range"
  month?: string
  onMonthChange?: ((month: string) => void)
  onValueChange?: ((value: string) => void) | ((value: DateRangeValue) => void)
  plain?: boolean
  today?: string
  value?: string | DateRangeValue
  weekStartsOn?: number
```

## Card

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  variant?: CardVariant
```

## CardContent

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  (sin props propias)
```

## CardDescription

ref: HTMLParagraphElement · admite además los atributos HTML de ese elemento

```ts
  (sin props propias)
```

## CardFooter

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  (sin props propias)
```

## CardHeader

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  (sin props propias)
```

## CardTitle

ref: HTMLHeadingElement · admite además los atributos HTML de ese elemento

```ts
  as?: "h2" | "h3" | "h4"
```

## Checkbox

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  description?: ReactNode
  indeterminate?: boolean
  label?: ReactNode
  onCheckedChange?: ((checked: boolean) => void)
```

## Combobox

ref: HTMLInputElement

```ts
  className?: string
  defaultValue?: string
  disabled?: boolean
  emptyLabel?: string
  id?: string
  label?: string
  loading?: boolean
  name?: string
  onCreate?: ((query: string) => void)
  onQueryChange?: ((query: string) => void)
  onValueChange?: ((value: string) => void)
  options: ChoiceOption[]
  placeholder?: string
  required?: boolean
  value?: string
```

## CommandPalette

ref: HTMLDialogElement

```ts
  className?: string
  defaultOpen?: boolean
  emptyLabel?: string
  groups: CommandGroup[]
  hotkey?: string | false
  label?: string
  onOpenChange?: ((open: boolean) => void)
  onQueryChange?: ((query: string) => void)
  onSelect?: ((id: string) => void)
  open?: boolean
  placeholder?: string
```

## Container

ref: HTMLElement · admite además los atributos HTML de ese elemento

```ts
  as?: ElementType
  padded?: boolean
  size?: ContainerSize
```

## containerClass

```ts
(options?: { size?: ContainerSize; padded?: boolean; }) => string
```

## ContextMenu

ref: HTMLDivElement

```ts
  children?: ReactNode
  className?: string
  disabled?: boolean
  focusable?: boolean
  items: MenuItem[]
  label?: string
  onAction?: ((id: string) => void)
```

## CopyButton

ref: HTMLButtonElement · admite además los atributos HTML de ese elemento

```ts
  copiedLabel?: string
  iconOnly?: boolean
  label?: string
  onCopy?: ((value: string) => void)
  size?: Size
  value: string
```

## cx

```ts
(...parts: unknown[]) => string
```

## DataTable

ref: HTMLDivElement

```ts
  caption: string
  className?: string
  collapsedGroups?: string[]
  columnPicker?: boolean
  columns: DataColumn<T>[]
  defaultCollapsedGroups?: string[]
  defaultHiddenColumns?: string[]
  defaultSort?: SortState | null
  emptyLabel?: string
  error?: string
  groupBy?: (keyof T & string) | ((row: T) => string)
  groupLabel?: ((key: string) => ReactNode)
  hiddenColumns?: string[]
  loading?: boolean
  manual?: boolean
  maxHeight?: string | number
  onCollapsedGroupsChange?: ((keys: string[]) => void)
  onHiddenColumnsChange?: ((keys: string[]) => void)
  onPageChange?: ((page: number) => void)
  onSelectionChange?: ((keys: string[]) => void)
  onSortChange?: ((sort: SortState) => void)
  page?: number
  pageSize?: number
  rowActions?: ((row: T) => ReactNode)
  rowKey: (keyof T & string) | ((row: T) => string)
  rows: T[]
  selectable?: boolean
  selectedKeys?: string[]
  sort?: SortState | null
  totalRows?: number
  wrapHeader?: boolean
```

## DatePicker

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  natural?: boolean
  onValueChange?: ((value: string) => void)
  size?: "sm" | "md" | "lg"
  today?: string
```

## DateRangePicker

ref: HTMLFieldSetElement

```ts
  className?: string
  defaultValue?: DateRangeValue
  disabled?: boolean
  label: string
  max?: string
  min?: string
  name?: string
  onValueChange?: ((value: DateRangeValue) => void)
  required?: boolean
  value?: DateRangeValue
```

## DEFAULT_LOCALE

```ts
"es-ES"
```

## DescriptionList

ref: HTMLDListElement · admite además los atributos HTML de ese elemento

```ts
  items: DescriptionListItem[]
  layout?: DescriptionLayout
```

## Dialog

ref: HTMLDialogElement · admite además los atributos HTML de ese elemento

```ts
  asForm?: boolean
  children?: ReactNode
  closeLabel?: string
  closeOnEscape?: boolean
  closeOnOutside?: boolean
  defaultOpen?: boolean
  description?: ReactNode
  dirty?: boolean
  footer?: ReactNode
  fullscreen?: boolean
  header?: boolean
  keepMounted?: boolean
  onOpenChange?: ((open: boolean) => void)
  open?: boolean
  size?: DialogSize
  title: ReactNode
```

## Donut

ref: HTMLDivElement

```ts
  centerLabel?: ReactNode
  centerValue?: ReactNode
  className?: string
  decimals?: number
  label?: string
  legend?: boolean
  locale?: string
  max?: number
  segments?: DonutSegment[]
  size?: Size
  tone?: 1 | 2 | 3 | 4 | 5
  unit?: string
  value?: number
```

## donutClass

```ts
(options?: { size?: Size; }) => string
```

## Drawer

ref: HTMLDialogElement · admite además los atributos HTML de ese elemento

```ts
  asForm?: boolean
  children?: ReactNode
  closeLabel?: string
  closeOnEscape?: boolean
  closeOnOutside?: boolean
  defaultOpen?: boolean
  description?: ReactNode
  dirty?: boolean
  footer?: ReactNode
  fullscreen?: boolean
  header?: boolean
  keepMounted?: boolean
  modal?: boolean
  onOpenChange?: ((open: boolean) => void)
  open?: boolean
  side?: "left" | "right"
  size?: DialogSize
  title: ReactNode
```

## DropdownMenu

ref: HTMLDivElement

```ts
  align?: "start" | "end"
  className?: string
  disabled?: boolean
  items: MenuItem[]
  label: string
  onAction?: ((id: string) => void)
```

## ElectricMeterIcon

ref: SVGSVGElement · admite además los atributos HTML de ese elemento

```ts
  title?: string
```

## EmptyState

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  action?: ReactNode
  compact?: boolean
  description?: ReactNode
  icon?: IconComponent
  title?: ReactNode
```

## ENERGY_ICON_PATHS

```ts
Record<EnergyIconName, string[]>
```

## EnergyFlow

ref: HTMLElement

```ts
  battery?: number
  batteryLevel?: number
  className?: string
  decimals?: number
  grid?: number
  home: number
  locale?: string
  solar: number
  title?: string
  unit?: string
```

## energyLineClass

```ts
(node: EnergyNodeName, flow?: EnergyFlowDirection) => string
```

## energyNodeClass

```ts
(node: EnergyNodeName, flow?: EnergyFlowDirection) => string
```

## ErrorSummary

ref: HTMLDivElement

```ts
  className?: string
  errors: ErrorSummaryItem[]
  title?: string
```

## Field

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  children: ReactNode
  className?: string
  error?: ReactNode
  hint?: ReactNode
  id?: string
  label?: ReactNode
  required?: boolean
```

## FileUpload

ref: HTMLDivElement

```ts
  accept?: string
  className?: string
  disabled?: boolean
  files?: UploadItem[]
  hint?: string
  label?: string
  maxSize?: number
  multiple?: boolean
  onFilesChange?: ((files: File[]) => void)
  onReject?: ((errors: string[]) => void)
  onRemove?: ((id: string) => void)
  onRetry?: ((id: string) => void)
```

## FilterBar

ref: HTMLDivElement

```ts
  children?: ReactNode
  className?: string
  filters?: FilterItem[]
  label?: string
  onClear?: (() => void)
  onEditFilter?: ((id: string, part: FilterPart) => void)
  onQueryChange?: ((query: string) => void)
  onRemoveFilter?: ((id: string) => void)
  placeholder?: string
  query?: string
```

## FilterChip

ref: HTMLSpanElement

```ts
  className?: string
  field?: string
  label?: string
  onEdit?: ((part: FilterPart) => void)
  onRemove?: (() => void)
  operator?: string
  value?: string
```

## focusField

```ts
(id: string, doc?: Document) => boolean
```

## formatMessage

```ts
(template: string, values?: Record<string, string | number | null | undefined>) => string
```

## gapClass

```ts
(gap?: SpaceStep | number) => string
```

## GradoProvider

ref: sin ref

```ts
  children?: ReactNode
  locale?: string
  messages?: Partial<Messages>
```

## Grid

ref: HTMLElement · admite además los atributos HTML de ese elemento

```ts
  as?: ElementType
  columns?: GridColumns
  gap?: SpaceStep
  minItemWidth?: GridMinItemWidth
```

## gridClass

```ts
(options?: { columns?: GridColumns; gap?: SpaceStep | number; minItemWidth?: GridMinItemWidth; }) => string
```

## Heading

ref: HTMLHeadingElement · admite además los atributos HTML de ese elemento

```ts
  as?: ElementType
  level: HeadingLevel
  size?: HeadingSize
```

## headingClass

```ts
(options?: { level?: HeadingLevel | number | string; size?: HeadingSize; }) => string
```

## Heatmap

ref: HTMLElement

```ts
  className?: string
  columnLabels?: string[]
  data: (number | null)[][]
  decimals?: number
  description?: ReactNode
  interactive?: boolean
  legend?: boolean
  locale?: string
  max?: number
  min?: number
  rowLabel?: string
  rowLabels?: string[]
  title?: ReactNode
  tone?: 1 | 2 | 3 | 4 | 5
  unit?: string
```

## HeatPumpIcon

ref: SVGSVGElement · admite además los atributos HTML de ese elemento

```ts
  title?: string
```

## HomeBatteryIcon

ref: SVGSVGElement · admite además los atributos HTML de ese elemento

```ts
  title?: string
```

## IbanInput

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  defaultValue?: string
  invalid?: boolean
  onErrorChange?: ((message: string) => void)
  onValueChange?: ((value: string) => void)
  size?: Size
  value?: string
```

## IconButton

ref: HTMLButtonElement · admite además los atributos HTML de ese elemento

```ts
  defaultPressed?: boolean
  icon: IconComponent
  label: string
  onPressedChange?: ((pressed: boolean) => void)
  pressed?: boolean
  size?: Size
  variant?: IconButtonVariant
```

## Input

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  invalid?: boolean
  prefix?: ReactNode
  size?: Size
  suffix?: ReactNode
```

## InverterIcon

ref: SVGSVGElement · admite además los atributos HTML de ese elemento

```ts
  title?: string
```

## isOffPeakDay

```ts
(date?: string, holidays?: string[]) => boolean
```

## Kbd

ref: HTMLElement · admite además los atributos HTML de ese elemento

```ts
  keys?: string[]
```

## Kpi

ref: HTMLElement · admite además los atributos HTML de ese elemento

```ts
  better?: KpiBetter
  change?: number | null
  children?: ReactNode
  hint?: ReactNode
  label: ReactNode
  locale?: string
  previous?: ReactNode
  previousLabel?: string
  selectable?: boolean
  selected?: boolean
  tone?: KpiTone
  trend?: number[]
  unit?: string
  value: ReactNode
```

## KpiGroup

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  label?: string
  variant?: "default" | "strip"
```

## LineChart

ref: HTMLElement

```ts
  area?: boolean
  categoryKey: keyof T & string
  categoryLabel?: string
  className?: string
  data: T[]
  decimals?: number
  description?: ReactNode
  height?: string | number
  interactive?: boolean
  legend?: boolean
  locale?: string
  series: ChartSeries[]
  title?: ReactNode
  unit?: string
```

## Link

ref: HTMLAnchorElement

```ts
  as?: C
  children?: ReactNode
  className?: string
  external?: boolean
  tone?: LinkTone
  underline?: LinkUnderline
```

## Menu

ref: HTMLDivElement

```ts
  align?: "start" | "end"
  children?: ReactNode
  className?: string
  contentClassName?: string
  defaultOpen?: boolean
  disabled?: boolean
  label: string
  onOpenChange?: ((open: boolean) => void)
  open?: boolean
  side?: "bottom" | "top"
  trigger?: ReactElement<unknown, string | React.JSXElementConstructor<any>>
```

## MenuCheckboxItem

ref: HTMLButtonElement

```ts
  checked: boolean
  children?: ReactNode
  className?: string
  disabled?: boolean
  icon?: IconComponent
  keepOpen?: boolean
  onCheckedChange?: ((checked: boolean) => void)
```

## MenuGroup

ref: HTMLDivElement

```ts
  children?: ReactNode
  className?: string
  label?: string
```

## MenuItem

ref: HTMLButtonElement

```ts
  children?: ReactNode
  className?: string
  danger?: boolean
  disabled?: boolean
  icon?: IconComponent
  keepOpen?: boolean
  onSelect?: (() => void)
  shortcut?: string[]
```

## MenuLabel

ref: HTMLDivElement

```ts
  children?: ReactNode
  className?: string
  id?: string
```

## MenuRadioGroup

ref: HTMLDivElement

```ts
  children?: ReactNode
  className?: string
  label?: string
  onValueChange?: ((value: string) => void)
  value?: string
```

## MenuRadioItem

ref: HTMLButtonElement

```ts
  children?: ReactNode
  className?: string
  disabled?: boolean
  icon?: IconComponent
  keepOpen?: boolean
  value: string
```

## MenuSeparator

ref: HTMLDivElement

```ts
  className?: string
```

## MESSAGES

```ts
Record<LocaleName, Messages>
```

## messagesFor

```ts
(locale?: string, overrides?: Partial<Messages>) => Messages
```

## Meter

ref: HTMLDivElement

```ts
  className?: string
  decimals?: number
  high?: number
  label?: string
  locale?: string
  low?: number
  max?: number
  min?: number
  optimum?: number
  segments?: number
  showValue?: boolean
  unit?: string
  value: number
  valueText?: string
  variant?: MeterVariant
```

## meterClass

```ts
(options?: { variant?: MeterVariant; level?: MeterLevelName; }) => string
```

## MultiSelect

ref: HTMLInputElement

```ts
  className?: string
  defaultValue?: string[]
  disabled?: boolean
  emptyLabel?: string
  id?: string
  label?: string
  loading?: boolean
  name?: string
  onQueryChange?: ((query: string) => void)
  onValueChange?: ((value: string[]) => void)
  options: ChoiceOption[]
  placeholder?: string
  required?: boolean
  value?: string[]
```

## NATIONAL_HOLIDAYS

```ts
string[]
```

## Nav

ref: HTMLElement · admite además los atributos HTML de ese elemento

```ts
  label?: string
```

## NavGroup

ref: HTMLDivElement

```ts
  active?: boolean
  badge?: ReactNode
  children?: ReactNode
  className?: string
  defaultOpen?: boolean
  icon?: IconComponent
  label: string
  onOpenChange?: ((open: boolean) => void)
  open?: boolean
```

## NavItem

ref: HTMLAnchorElement

```ts
  active?: boolean
  as?: C
  badge?: ReactNode
  className?: string
  icon?: IconComponent
  label: string
```

## NavSection

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  title?: ReactNode
```

## NifInput

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  defaultValue?: string
  invalid?: boolean
  onErrorChange?: ((message: string) => void)
  onValueChange?: ((value: string) => void)
  size?: Size
  value?: string
```

## NumberInput

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  decimals?: number
  decrementLabel?: string
  defaultValue?: number | null
  hideSteppers?: boolean
  incrementLabel?: string
  invalid?: boolean
  locale?: string
  max?: number
  min?: number
  onValueChange?: ((value: number | null) => void)
  prefix?: ReactNode
  size?: Size
  step?: number
  suffix?: ReactNode
  value?: number | null
```

## PageHeader

ref: HTMLElement · admite además los atributos HTML de ese elemento

```ts
  actions?: ReactNode
  as?: "h2" | "h1"
  eyebrow?: ReactNode
  subtitle?: ReactNode
  title: ReactNode
  variant?: "default" | "bar"
```

## Pagination

ref: HTMLElement

```ts
  className?: string
  defaultPage?: number
  label?: string
  onPageChange?: ((page: number) => void)
  page?: number
  pageSize?: number
  total: number
```

## PasswordInput

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  autoComplete?: string
  defaultValue?: string
  hideLabel?: string
  invalid?: boolean
  onValueChange?: ((value: string) => void)
  showLabel?: string
  size?: Size
  value?: string
```

## PhoneInput

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  countries?: PhoneCountryCode[]
  country?: PhoneCountryCode
  countryLabel?: string
  defaultCountry?: PhoneCountryCode
  defaultValue?: string
  invalid?: boolean
  onCountryChange?: ((country: PhoneCountryCode) => void)
  onErrorChange?: ((message: string) => void)
  onValueChange?: ((value: string) => void)
  size?: Size
  value?: string
```

## Popover

ref: HTMLDivElement

```ts
  align?: PopoverAlign
  children?: ReactNode
  className?: string
  contentClassName?: string
  defaultOpen?: boolean
  id?: string
  label?: string
  onOpenChange?: ((open: boolean) => void)
  open?: boolean
  side?: PopoverSide
  title?: ReactNode
  trigger?: ReactElement<unknown, string | React.JSXElementConstructor<any>>
```

## PowerGridIcon

ref: SVGSVGElement · admite además los atributos HTML de ese elemento

```ts
  title?: string
```

## PriceChart

ref: HTMLElement

```ts
  className?: string
  date?: string
  decimals?: number
  description?: ReactNode
  height?: string | number
  holidays?: string[]
  interactive?: boolean
  legend?: boolean
  locale?: string
  now?: string
  periods?: TariffPeriod[]
  prices: (number | null)[]
  summary?: boolean
  title?: ReactNode
  unit?: string
```

## priceExtremes

```ts
(slots: PriceSlot[]) => { cheapest: PriceSlot | null; dearest: PriceSlot | null; }
```

## priceSlots

```ts
(prices: (number | null)[], options?: { date?: string; holidays?: string[]; periods?: TariffPeriod[]; }) => PriceSlot[]
```

## Progress

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  label?: string
  max?: number
  showLabel?: boolean
  showValue?: boolean
  size?: SmallSize
  steps?: number
  tone?: ProgressTone
  value?: number | null
```

## RadioGroup

ref: HTMLFieldSetElement

```ts
  className?: string
  defaultValue?: string
  disabled?: boolean
  label: string
  name?: string
  onValueChange?: ((value: string) => void)
  options: ChoiceOption[]
  orientation?: "horizontal" | "vertical"
  required?: boolean
  value?: string
  variant?: "default" | "card"
```

## SearchInput

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  clearLabel?: string
  defaultValue?: string
  invalid?: boolean
  label?: string
  loading?: boolean
  onClear?: (() => void)
  onValueChange?: ((value: string) => void)
  size?: Size
  value?: string
```

## SegmentedControl

ref: HTMLDivElement

```ts
  block?: boolean
  className?: string
  defaultValue?: string
  disabled?: boolean
  label: string
  name?: string
  onValueChange?: ((value: string) => void)
  options: ChoiceOption[]
  size?: Size
  value?: string
```

## Select

ref: HTMLSelectElement · admite además los atributos HTML de ese elemento

```ts
  invalid?: boolean
  size?: Size
  variant?: SelectVariant
```

## Separator

ref: HTMLDivElement · admite además los atributos HTML de ese elemento

```ts
  decorative?: boolean
  label?: string
  orientation?: SeparatorOrientation
```

## Sheet

ref: HTMLDialogElement · admite además los atributos HTML de ese elemento

```ts
  asForm?: boolean
  children?: ReactNode
  closeLabel?: string
  closeOnEscape?: boolean
  closeOnOutside?: boolean
  defaultOpen?: boolean
  description?: ReactNode
  dirty?: boolean
  footer?: ReactNode
  fullscreen?: boolean
  header?: boolean
  keepMounted?: boolean
  modal?: boolean
  onOpenChange?: ((open: boolean) => void)
  open?: boolean
  side?: "left" | "right"
  size?: DialogSize
  title: ReactNode
```

## Skeleton

ref: HTMLSpanElement · admite además los atributos HTML de ese elemento

```ts
  circle?: boolean
  height?: Property.Height<string | number>
  width?: Property.Width<string | number>
```

## Slider

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  defaultValue?: number
  formatValue?: ((value: number) => string)
  invalid?: boolean
  label?: string
  locale?: string
  marks?: SliderMark[]
  max?: number
  min?: number
  onValueChange?: ((value: number) => void)
  showValue?: boolean
  step?: number
  unit?: string
  value?: number
```

## SolarPanelIcon

ref: SVGSVGElement · admite además los atributos HTML de ese elemento

```ts
  title?: string
```

## Sparkline

ref: HTMLSpanElement

```ts
  area?: boolean
  className?: string
  data: number[]
  height?: number
  label?: string
  tone?: SparklineTone
```

## sparklineClass

```ts
(options?: { tone?: SparklineTone; }) => string
```

## Spinner

ref: HTMLSpanElement · admite además los atributos HTML de ese elemento

```ts
  decorative?: boolean
  label?: string
  size?: Size
```

## Stack

ref: HTMLElement · admite además los atributos HTML de ese elemento

```ts
  align?: StackAlign
  as?: ElementType
  direction?: StackDirection
  gap?: SpaceStep
  justify?: StackJustify
  wrap?: boolean
```

## stackClass

```ts
(options?: { direction?: StackDirection; gap?: SpaceStep | number; align?: StackAlign; justify?: StackJustify; wrap?: boolean; }) => string
```

## Status

ref: HTMLSpanElement · admite además los atributos HTML de ese elemento

```ts
  progress?: StatusProgress
  pulse?: boolean
  tone?: RowStatusTone
```

## Stepper

ref: HTMLOListElement

```ts
  className?: string
  items: StepItem[]
  label?: string
  onValueChange?: ((value: string) => void)
  value: string
```

## Switch

ref: HTMLInputElement · admite además los atributos HTML de ese elemento

```ts
  description?: ReactNode
  label?: ReactNode
  onCheckedChange?: ((checked: boolean) => void)
```

## Table

ref: HTMLTableElement · admite además los atributos HTML de ese elemento

```ts
  caption?: ReactNode
  compact?: boolean
  plain?: boolean
  wrapHeader?: boolean
```

## Tabs

ref: HTMLDivElement

```ts
  className?: string
  defaultValue?: string
  items: TabItem[]
  label: string
  lazy?: boolean
  onValueChange?: ((value: string) => void)
  value?: string
  variant?: "line" | "view" | "pill"
```

## Tag

ref: HTMLSpanElement · admite además los atributos HTML de ese elemento

```ts
  children?: ReactNode
  disabled?: boolean
  label?: string
  onRemove?: (() => void)
  removeLabel?: string
  size?: SmallSize
```

## tariffPeriod

```ts
(hour: number, offPeak?: boolean) => TariffPeriod
```

## Text

ref: HTMLElement · admite además los atributos HTML de ese elemento

```ts
  as?: ElementType
  numeric?: boolean
  size?: TextSize
  tone?: TextTone
  truncate?: boolean
  weight?: TextWeight
```

## Textarea

ref: HTMLTextAreaElement · admite además los atributos HTML de ese elemento

```ts
  invalid?: boolean
```

## textClass

```ts
(options?: { size?: TextSize; tone?: TextTone; weight?: TextWeight; truncate?: boolean; numeric?: boolean; }) => string
```

## Timeline

ref: HTMLOListElement

```ts
  className?: string
  items: TimelineItem[]
  label?: string
```

## TimePicker

ref: HTMLInputElement

```ts
  className?: string
  defaultValue?: string
  disabled?: boolean
  id?: string
  invalid?: boolean
  label?: string
  max?: string
  min?: string
  name?: string
  onErrorChange?: ((message: string) => void)
  onValueChange?: ((value: string) => void)
  placeholder?: string
  required?: boolean
  size?: Size
  step?: number
  value?: string
```

## toast

```ts
ToastFunction
```

## Toast

ref: HTMLDivElement

```ts
  action?: ReactNode
  children?: ReactNode
  className?: string
  dismissLabel?: string
  duration?: number
  onOpenChange: (open: boolean) => void
  open: boolean
  role?: "status" | "alert" | "none"
  title: ReactNode
  tone?: StatusTone
```

## Toaster

ref: HTMLElement

```ts
  className?: string
  label?: string
  max?: number
```

## ToggleGroup

ref: HTMLDivElement

```ts
  className?: string
  defaultValue?: string | string[]
  disabled?: boolean
  iconOnly?: boolean
  label: string
  onValueChange?: ((value: string) => void) | ((value: string[]) => void)
  options: ToggleOption[]
  size?: Size
  type?: "single" | "multiple"
  value?: string | string[]
```

## Tooltip

ref: HTMLSpanElement

```ts
  children?: ReactNode
  className?: string
  content: ReactNode
  label?: string
  shortcut?: string[]
  trigger?: ReactElement<unknown, string | React.JSXElementConstructor<any>>
```

## useField

```ts
() => FieldContextValue | null
```

## useGrado

```ts
() => GradoContextValue
```

## WallboxIcon

ref: SVGSVGElement · admite además los atributos HTML de ese elemento

```ts
  title?: string
```
