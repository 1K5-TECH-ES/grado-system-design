// Una captura por componente: la vista previa real de la demo de su página en la web
// (/componentes#id), en claro y en oscuro (un único diseño desde 0.10). Si cambia un componente, falla solo su captura y
// Playwright deja la diferencia en test-results/. La web la sirve playwright.config.mjs.
// Para regenerar: npm run test:visual:docker -- --update-snapshots (misma imagen que el CI).
import { test, expect } from '@playwright/test'

// Alta: cada vista previa se captura en posición fija y tiene que caber entera.
test.use({ viewport: { width: 1280, height: 2000 } })

// Fecha fija: calendarios, «hoy» y la franja actual de PriceChart salen siempre igual.
const NOW = new Date('2026-10-16T10:30:00+02:00')

async function openComponents(page, mode) {
  await page.addInitScript((mode) => localStorage.setItem('grado-docs-mode', mode), mode)
  await page.clock.setFixedTime(NOW)
  await page.goto('/componentes')
  await expect(page.locator('.docs-cards > li').first()).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.fonts.check('600 14px Inter'))).toBe(true)
  expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(mode === 'dark')
  // La vista previa que se captura sale de su sitio y va arriba a la izquierda, con un ancho
  // fijo: así la captura no depende de lo que haya encima en la página (una línea más en una
  // guía movía todo una fracción de píxel y cambiaba el suavizado de todas las capturas). La
  // sombra pinta el fondo alrededor: lo que sobresale (una lista abierta) no deja ver la página.
  await page.addStyleTag({
    content: `[data-k5-shot] { position: fixed !important; inset: 0 auto auto 0 !important; width: 940px !important;
      margin: 0 !important; z-index: 2147483000; background: var(--k5-background) !important; border-radius: 0 !important;
      box-shadow: 0 0 0 100vmax var(--k5-background) !important; }`,
  })
}

/** La vista previa de la demo de la página abierta (el banco de pruebas también usa .demo-preview). */
const PREVIEW = '.docs-demo .demo-preview'

/**
 * Abre la página del componente sin recargar (la web es una SPA: /componentes#id), deja sola la
 * vista previa de su demo en la posición fija y la devuelve.
 */
async function isolate(page, id) {
  await page.evaluate((id) => {
    history.pushState(null, '', `/componentes#${id}`)
    dispatchEvent(new PopStateEvent('popstate'))
  }, id)
  await expect(page.locator(`span#${id}.docs-page__anchor`)).toBeAttached()
  await page.evaluate((selector) => document.querySelector(selector).setAttribute('data-k5-shot', ''), PREVIEW)
  return page.locator(PREVIEW)
}

for (const mode of ['light', 'dark']) {
  test(`componentes · ${mode}`, async ({ page }) => {
    test.setTimeout(240_000)
    await openComponents(page, mode)
    const ids = await page.locator('.docs-cards > li').evaluateAll((items) => items.map((item) => item.id))
    expect(ids.length).toBeGreaterThan(80)
    for (const id of ids) {
      const preview = await isolate(page, id)
      // Soft: una diferencia no esconde las de los demás componentes.
      await expect.soft(preview, id).toHaveScreenshot(['componentes', `${id}-${mode}.png`])
    }
  })
}

// Estados que no se ven en reposo: la tarjeta de los gráficos, listas y menús abiertos.
test('estados · claro', async ({ page }) => {
  await openComponents(page, 'light')
  const shot = (name) => expect.soft(page.locator(PREVIEW), name).toHaveScreenshot(['estados', `${name}.png`])

  await isolate(page, 'line-chart')
  const line = page.locator(`${PREVIEW} svg`).first()
  const box = await line.boundingBox()
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2)
  await shot('line-chart-tarjeta')

  await isolate(page, 'price-chart')
  const price = page.locator(`${PREVIEW} .k5-chart__plot`).first()
  const priceBox = await price.boundingBox()
  await page.mouse.move(priceBox.x + priceBox.width * 0.8, priceBox.y + priceBox.height / 2)
  await shot('price-chart-tarjeta')
  await page.mouse.move(0, 0)

  await isolate(page, 'combobox')
  const combobox = page.locator(`${PREVIEW} [role=combobox]`).first()
  await combobox.click()
  const listbox = page.locator(`${PREVIEW} [role=listbox]`).first()
  await expect(listbox).toBeVisible()
  // La lista sobresale de la vista previa: la captura recorta las dos juntas.
  const [a, b] = [await page.locator(PREVIEW).boundingBox(), await listbox.boundingBox()]
  const clip = { x: a.x, y: a.y, width: a.width, height: Math.max(a.y + a.height, b.y + b.height) - a.y + 8 }
  await expect.soft(page, 'combobox-abierto').toHaveScreenshot(['estados', 'combobox-abierto.png'], { clip })
  await page.keyboard.press('Escape')

  // Menu por partes (0.11): títulos de grupo, la marca de la casilla y el punto de la opción única.
  await isolate(page, 'menu')
  await page.locator(`${PREVIEW} [aria-haspopup=menu]`).first().click()
  const menu = page.locator(`${PREVIEW} [role=menu]`).first()
  await expect(menu.getByRole('menuitem').first()).toBeFocused()
  const [p, m] = [await page.locator(PREVIEW).boundingBox(), await menu.boundingBox()]
  const left = Math.min(p.x, m.x),
    bottom = Math.max(p.y + p.height, m.y + m.height) + 8
  const menuClip = { x: left, y: p.y, width: Math.max(p.x + p.width, m.x + m.width) - left, height: bottom - p.y }
  await expect.soft(page, 'menu-abierto').toHaveScreenshot(['estados', 'menu-abierto.png'], { clip: menuClip })
  await page.keyboard.press('Escape')

  // AlertDialog con acciones (0.11): el icono del tono, «Cancelar» con el foco y la acción.
  await isolate(page, 'alert-dialog')
  await page.locator(`${PREVIEW} button`, { hasText: 'Eliminar oferta' }).first().click()
  const alertDialog = page.locator('dialog[open]').first()
  await expect(alertDialog.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await expect.soft(alertDialog, 'alert-dialog-abierto').toHaveScreenshot(['estados', 'alert-dialog-abierto.png'])
  await page.keyboard.press('Escape')
})
