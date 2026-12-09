# Guías de uso: Superposiciones

Generado por `npm run skill` desde las guías de la web de documentación. Cuándo usar cada componente, qué evitar y qué cuidar de accesibilidad. Las props exactas están en los tipos instalados.

Componentes: Dialog · AlertDialog · Drawer / Sheet · Popover · ContextMenu

## Dialog

Edita o consulta información manteniendo el contexto de la pantalla.

**Cuándo usarlo**

- Úsalo para editar o consultar algo sin perder la pantalla, como cambiar la fecha de una visita.
- Pon las acciones en footer, con la principal como Button primary.
- Mete dentro lo pesado (un editor, un formulario que pide datos al abrirse) sin envolverlo en {open && …} ni v-if: desde 0.11 el contenido solo se monta con el diálogo abierto.
- Usa keepMounted solo si lo de dentro tiene que conservar su estado al cerrar, como un formulario largo que la persona deja a medias.
- En un formulario, pasa dirty en cuanto haya cambios sin guardar: si la persona cierra con Escape, el aspa o el fondo, Grado pregunta antes de descartar. Al guardar, cierra desde la app (open a false): eso no pregunta.
- Si quieres avisar antes de que cierre, pon en el pie un Status tone="warning" con «Cambios sin guardar».
- En un formulario, usa asForm y un Button type="submit" en el pie: Intro envía, el navegador valida los campos required y no hacen falta ids ni form="id".
- Elige el ancho con size: sm para uno a tres campos, md (el de siempre) para un formulario, lg para dos columnas y xl para tablas o una vista previa al lado.

**Qué evitar**

- Para confirmar acciones destructivas usa AlertDialog.
- Para fichas largas o paneles de detalle usa Drawer.
- No abras un Dialog desde otro Dialog. La excepción es la pregunta de descartar cambios, y esa ya la abre Grado con dirty.

**Accesibilidad**

- Usa el dialog nativo con showModal(), que mantiene el foco dentro.
- Al abrir, el foco va a lo marcado con data-autofocus o, si no hay, al primer campo del cuerpo. En React, autoFocus no sirve dentro de un diálogo: usa data-autofocus.
- Si se cierra por la vía nativa (un <form method="dialog">, close()), el estado open también se cierra.
- Escape y el botón «Cerrar» lo cierran, y el foco vuelve al control que lo abrió.
- title es obligatorio y da nombre al diálogo.

**Nota:** Usa dialog.showModal(): el navegador gestiona el foco modal y bloquea la interacción exterior. Escape solicita el cierre; el foco vuelve al control que lo abrió. La aplicación gestiona el guardado. Desde 0.11, el contenido solo está montado mientras el diálogo está abierto: no hace falta `{open && …}` ni `v-if`, y lo que hay dentro empieza de cero cada vez. Para conservar un formulario a medias entre aperturas, `keepMounted`.

## AlertDialog

Una confirmación explícita para acciones que requieren especial atención.

**Cuándo usarlo**

- Úsalo para confirmar acciones difíciles de deshacer, como eliminar una instalación o anular una oferta.
- Escribe el título como pregunta y repite la acción en el botón de confirmar.
- Usa confirmLabel y onConfirm en vez de pintar el pie a mano: el orden, los botones y el foco salen bien solos.
- Si la acción espera al servidor, devuelve su promesa desde onConfirm: el diálogo muestra la espera y se cierra al acabar. Si falla, se queda abierto para reintentar; enseña el error con un Toast.
- tone="warning" para avisos que no borran nada (enviar sin firma) y tone="primary" para confirmaciones neutras.

**Qué evitar**

- Para acciones reversibles, ejecútalas y confirma con un Toast.
- Para formularios o contenido largo usa Dialog.

**Accesibilidad**

- Tiene role="alertdialog" y no se cierra al pulsar fuera.
- Escape y el botón de cierre cancelan. Nunca ejecutan la confirmación.
- Explica las consecuencias en description, que se enlaza con aria-describedby.
- Con confirmLabel, al abrir el foco va a «Cancelar», la opción menos destructiva. El icono del tono es decorativo: el título dice qué pasa.

**Nota:** No se cierra al pulsar el fondo. Escape y el botón de cierre cancelan; nunca ejecutan la confirmación. Con confirmLabel, al abrir el foco va a «Cancelar», la opción menos destructiva. Las acciones con confirmLabel son de 0.11; con footer sigues pudiendo pintar el pie a mano.

## Drawer / Sheet

Un panel lateral para abrir una ficha sin abandonar el listado.

**Cuándo usarlo**

- Úsalo para abrir la ficha de un cliente o un ticket sin salir del listado.
- Úsalo también para filtros avanzados que no caben en FilterBar.
- Con modal en false, como vista previa: la persona pasa de una fila a otra y el panel cambia sin cerrarse.

**Qué evitar**

- Para una confirmación breve usa AlertDialog.
- No uses modal en false para formularios con cambios sin guardar: con la página viva, se pierden con un clic.
- Si el contenido necesita la pantalla entera, crea una página con su propia URL.

**Accesibilidad**

- Funciona como Dialog. El foco queda dentro y vuelve al disparador al cerrar.
- Con modal en false no lleva aria-modal ni atrapa el foco: Tab sale a la página. Al cerrarlo con el foco dentro, vuelve al último control usado fuera del panel.
- title es obligatorio y nombra el panel.

**Nota:** Sheet es un alias de Drawer. En móvil el panel ocupa el ancho disponible.

## Popover

Contenido libre anclado a un control: datos de un CUPS, una ayuda con un enlace, un filtro pequeño.

**Cuándo usarlo**

- Úsalo para mostrar detalles breves junto a un control, como los datos de un CUPS en una tabla de suministros.
- Puede llevar controles: un botón para copiar, un enlace a la ficha, un filtro pequeño.
- Ponle title: da nombre al panel para los lectores de pantalla.

**Qué evitar**

- Para un texto de ayuda de una línea usa Tooltip.
- Para formularios largos o decisiones que bloquean la pantalla usa Dialog o Drawer.
- Para una lista de acciones usa DropdownMenu, o Menu si lleva iconos, grupos o casillas.

**Accesibilidad**

- El disparador lleva aria-haspopup="dialog", aria-expanded y aria-controls.
- Al abrir, el foco pasa al primer control del panel. Escape y el clic fuera lo cierran y devuelven el foco al disparador.
- Con un trigger propio sin texto (IconButton), su label es el nombre del botón.

**Nota:** No es modal: la página sigue disponible. Al abrir, el foco pasa al primer control del panel (o al panel). Escape y el clic fuera lo cierran y devuelven el foco al disparador. Tab fuera del panel también lo cierra. Desde 0.11 sale en la capa superior del navegador: no lo recorta una tarjeta con `overflow`, no lo tapa un diálogo y sigue al disparador al hacer scroll.

## ContextMenu

Las acciones de un registro con clic derecho, sin ocupar sitio en la pantalla.

**Cuándo usarlo**

- Úsalo para atajos sobre un registro o una tarjeta, como abrir la ficha o copiar el CUPS.
- Repite las mismas acciones en un sitio visible: un DropdownMenu o los botones de la ficha.
- Marca con danger las acciones destructivas y sepáralas con separator.
- Si las opciones dependen de lo que hay bajo el puntero, como una pieza de un plano o una fila, calcúlalas en el onContextMenu (@contextmenu) de ese elemento: se ejecuta antes de abrir el menú.
- Para no abrir el menú en un sitio, llama a event.stopPropagation() en el onContextMenu del hijo, y también a preventDefault() si no quieres el del navegador.

**Qué evitar**

- No escondas en él acciones que solo existen ahí: en móvil no hay clic derecho.
- No lo pongas sobre campos de texto: el usuario espera el menú del navegador.

**Accesibilidad**

- Mayúsculas + F10 o la tecla de menú lo abren con el foco en la zona o dentro de ella.
- Flechas, Home, End y la inicial mueven el foco; Escape cierra y devuelve el foco.
- Ponle label: nombra la zona enfocable y el menú.
- Si lo de dentro ya recibe el foco (un lienzo, una tabla), pon focusable={false}: así no hay dos paradas de Tab para lo mismo.

**Nota:** Se abre en la posición del puntero o, con Mayúsculas + F10 o la tecla de menú, bajo el elemento con el foco. Siempre queda dentro de la ventana. Mismo teclado que DropdownMenu; Escape devuelve el foco. Las opciones pueden depender de lo que hay bajo el puntero: el `onContextMenu` (`@contextmenu`) de un hijo se ejecuta antes de abrir, así que puede preparar `items` ahí. Si el hijo llama a `event.stopPropagation()`, el menú no se abre.
