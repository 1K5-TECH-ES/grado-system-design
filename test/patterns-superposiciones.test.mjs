// Grupo «superposiciones y acciones»: lógica compartida de ActionBar, ContextMenu y ToggleGroup.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { floatingPosition, menuPosition, moveFocus, selectedCount, toggleValues } from '@1k5-tech-es/grado/patterns'
import { MESSAGES } from '@1k5-tech-es/grado/messages'

test('selección de ActionBar con plural en los tres idiomas', () => {
  assert.equal(selectedCount(1), '1 seleccionada')
  assert.equal(selectedCount(3), '3 seleccionadas')
  assert.equal(selectedCount(1, MESSAGES['de-DE']), '1 ausgewählt')
  assert.equal(selectedCount(12, MESSAGES['de-DE']), '12 ausgewählt')
  assert.equal(selectedCount(1, MESSAGES['en-GB']), '1 selected')
  assert.equal(selectedCount(2, MESSAGES['en-GB']), '2 selected')
  // Como selectionLabel, ignora lo que no sea un objeto de textos (array.map pasa el índice).
  assert.equal(selectedCount(5, 0), '5 seleccionadas')
})

test('el menú contextual se queda dentro de la ventana', () => {
  const view = { width: 1000, height: 800 },
    size = { width: 200, height: 150 }
  assert.deepEqual(menuPosition({ x: 100, y: 100 }, size, view), { x: 100, y: 100 })
  // Sin sitio a la derecha o abajo, se abre hacia el otro lado del puntero.
  assert.deepEqual(menuPosition({ x: 900, y: 750 }, size, view), { x: 700, y: 600 })
  // Si tampoco cabe al otro lado, se pega al margen.
  assert.deepEqual(menuPosition({ x: 150, y: 120 }, { width: 900, height: 700 }, view), { x: 92, y: 92 })
  assert.deepEqual(menuPosition({ x: 0, y: 0 }, { width: 2000, height: 100 }, view, 16), { x: 16, y: 16 })
})

test('panel flotante: junto al control, y da la vuelta si no cabe', () => {
  const view = { width: 1000, height: 800 },
    size = { width: 240, height: 160 }
  const button = { left: 100, right: 220, top: 100, bottom: 134 }
  // Debajo, a 6 px, alineado con el borde izquierdo.
  assert.deepEqual(floatingPosition(button, size, view), { x: 100, y: 140, side: 'bottom', align: 'start' })
  // Alineado al final no cabe (saldría por la izquierda): se alinea con el principio.
  assert.deepEqual(floatingPosition(button, size, view, { align: 'end' }), { x: 100, y: 140, side: 'bottom', align: 'start' })
  assert.equal(floatingPosition(button, size, view, { align: 'center' }).x, 40)
  // Al pie de la ventana: se abre hacia arriba.
  const low = { left: 100, right: 220, top: 700, bottom: 734 }
  assert.deepEqual(floatingPosition(low, size, view), { x: 100, y: 534, side: 'top', align: 'start' })
  // Pegado a la derecha: se alinea con el otro borde.
  const right = { left: 860, right: 980, top: 100, bottom: 134 }
  assert.deepEqual(floatingPosition(right, size, view), { x: 740, y: 140, side: 'bottom', align: 'end' })
  // Arriba, si cabe; si no, debajo.
  assert.equal(floatingPosition(low, size, view, { side: 'top' }).side, 'top')
  assert.deepEqual(floatingPosition(button, size, view, { side: 'top' }), { x: 100, y: 140, side: 'bottom', align: 'start' })
  // A los lados, con el mismo criterio.
  assert.deepEqual(floatingPosition(button, size, view, { side: 'right' }), { x: 226, y: 100, side: 'right', align: 'start' })
  assert.deepEqual(floatingPosition(right, size, view, { side: 'right' }), { x: 614, y: 100, side: 'left', align: 'start' })
  // Si no cabe por ningún lado, se queda dentro de la ventana.
  const huge = floatingPosition(button, { width: 2000, height: 900 }, view, { margin: 16 })
  assert.deepEqual([huge.x, huge.y], [16, 16])
})

test('ToggleGroup: una opción o ninguna, o varias en el orden de las opciones', () => {
  assert.deepEqual(toggleValues([], 'b'), ['b'])
  assert.deepEqual(toggleValues(['b'], 'i'), ['i'])
  assert.deepEqual(toggleValues(['b'], 'b'), [])
  assert.deepEqual(toggleValues(['u'], 'b', 'multiple', ['b', 'i', 'u']), ['b', 'u'])
  assert.deepEqual(toggleValues(['b', 'u'], 'b', 'multiple', ['b', 'i', 'u']), ['u'])
  assert.deepEqual(toggleValues(['u'], 'b', 'multiple'), ['u', 'b'])
})

test('menú: una letra salta a la opción que empieza por ella; el espacio no salta, activa', () => {
  const doc = { activeElement: null }
  const items = ['Editar', 'Eliminar', 'Importe'].map((textContent) => ({
    textContent,
    disabled: false,
    getAttribute: () => null,
    focus() {
      doc.activeElement = this
    },
  }))
  doc.activeElement = items[0]
  const container = { ownerDocument: doc, querySelectorAll: () => items }
  const press = (key) => {
    let prevented = false
    moveFocus({ key, preventDefault: () => (prevented = true) }, container, '[role^="menuitem"]')
    return prevented
  }
  assert.equal(press('i'), true)
  assert.equal(doc.activeElement, items[2])
  // Antes, toda opción «empezaba» por el espacio y el foco saltaba a la siguiente sin activar nada.
  assert.equal(press(' '), false)
  assert.equal(doc.activeElement, items[2])
  assert.equal(press('e'), true)
  assert.equal(doc.activeElement, items[0])
  assert.equal(press('ArrowUp'), true)
  assert.equal(doc.activeElement, items[2])
})
