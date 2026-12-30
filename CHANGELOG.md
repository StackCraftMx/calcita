# Cambios

Lo que cambia en Calcita en cada versión. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y las versiones, [SemVer](https://semver.org/lang/es/): mientras sea 0.x, cada versión con funciones nuevas sube el
número de en medio (0.9.0 → 0.10.0 → 0.11.0) y cada arreglo, el último.

## [0.81.0] - 2026-12-30

Dos revisiones que avisan de lo que se escapa, el motivo de un archivo rechazado junto a su campo y los textos de Calcita, más
cortos.

### Agregado

- CLI: `calcita check:pieces` avisa, con archivo y renglón, dónde quedó una pieza de MUI suelta y cuál de Calcita va:
  `TextField` con `select`, `Dialog` que solo confirma, `Chip` con el color de un estatus y un `<form>` (o el `Form` de formik)
  sin `noValidate`. Lo que va así a propósito se anota en `calcita.json` con su motivo; una excepción sin motivo, o que ya no
  hace falta, también es un problema.
- CLI: `calcita check:texts` avisa de los textos que no lee ni el código ni Calcita y, si es uno de Calcita puesto en otro
  lugar, dice cuál es su llave. Es un aviso: falla solo con `--fail-unread`. Las llaves que manda el servidor se anotan en
  `calcita.json`.
- La guía para agentes dice cómo se escribe un texto (qué pasó y, si hace falta, qué hacer; sin plática, sin explicar por
  dentro y sin nombres técnicos), trae la revisión de piezas en «Antes de decir que terminó» y recuerda `noValidate`. El
  proyecto de `calcita new` ya trae `pnpm check:pieces`.
- `useFilePicker`: con `rejectionInField` el motivo de lo rechazado llega en `rejectionText`, para pintarlo junto a su campo, y
  `clearRejection` lo borra. Sin la opción, el aviso de siempre.
- Parte `helper` en `CalcitaFileDropzone` y `CalcitaPondDropzone`: el motivo de un archivo rechazado, debajo de la zona.
- Textos `common.upload.acceptedTypes` («Tipos permitidos: PDF, Excel») y `common.upload.mediaNames`.
- Ejemplos: «Un cargador propio» pinta el motivo en su tarjeta.

### Cambiado

- Un archivo rechazado en `FileInput`, `ImageInput`, `AttachmentsInput` y las dos `FileDropzone` se explica junto al campo, en
  rojo, hasta el siguiente intento; antes salía en un aviso que se iba solo. Con `onReject` nada cambia: decide la pantalla.
- Los tipos permitidos se dicen con palabras: «PDF, Excel» y no `application/pdf`. Vale para `{{accept}}` y para la tarjeta de
  FilePond.
- 82 textos por omisión dicen una sola idea, en español y en inglés. Las llaves y las variables son las mismas, y el
  texto que el proyecto ya cambió se queda como lo puso. Una prueba que busque el texto viejo se cae. Los de botones y
  etiquetas son tres: «Como venía» es «Restablecer», «No tengo mi teléfono: usar un código de recuperación» es «Usar un
  código de recuperación» y «Todavía no vale» es «Aún no vigente».

### Arreglado

- Un campo de varios renglones dentro de `FormSection` salía como un óvalo: tomaba las esquinas de cápsula de los de un
  renglón. Ahora va con esquinas de 12 px.
- `DateInput` vacío enseñaba «DD/MMMM/AAAA» con el formato `DD/MMM/YYYY`: la ayuda ahora sale del formato que recibe.
- `FileDropzone` de `/filepond` con `chunkUploads` y sin `server`: la × no quitaba el archivo. Los trozos se prenden cuando
  llega el `server`.
- `FileUploadInput`: el motivo de un archivo con nombre largo y sin espacios se cortaba en el teléfono. Baja de renglón, como
  en los demás cargadores.
- `calcita check:texts` marcaba como faltante un texto de Calcita del namespace `common` cuando el proyecto ponía otro en ese
  mismo namespace.
- Un `calcita.json` mal escrito o sin `forms` se explica, en lugar de tronar a media orden.

## [0.80.0] - 2026-12-17

El paginador de MUI habla el idioma de la app, y el pie de la tabla escribe el total como la app.

### Agregado

- `ToolkitProvider` le pone sus palabras a todo paginador de MUI (`TablePagination`) de la app: «Filas por página:»,
  «1–25 de 1,382» y el nombre de cada flecha para el lector de pantalla, en el idioma del proveedor. Un paginador suelto
  (debajo de unas tarjetas, una lista que no es `ServerTable`) salía en inglés junto a una pantalla en español, y nada
  avisaba. Lo que la pantalla le pase al paginador gana, y también lo que el tema de la app ya le ponga. Va dentro del
  `ThemeProvider`, como siempre: por fuera no las pone.
- Las palabras viven en los textos del paquete (`table.pagination`) y se cambian con `texts`, como las demás. El pie de
  `ServerTable` usa las mismas, y también su `texts` las cambia.
- Ejemplos: «Traducciones» enseña un paginador de MUI sin ninguna palabra puesta, que sigue el idioma del menú de la
  cuenta.

### Arreglado

- El pie de `ServerTable`, en la tabla y en las tarjetas, escribía el total a la española: «1–25 de 1382» junto a «1,382
  pedidos», y con más de diez mil «12.345», que en México se lee como decimal. Ahora usa los formatos de la app: «1,382».

## [0.79.0] - 2026-12-13

Regresar a la lista tal como estaba, el regreso como liga y el orden de la tabla que se anuncia.

### Agregado

- `ServerTable`: `listKey` hace que la tabla anote su dirección (con la búsqueda, los filtros, el orden, la página y la
  vista) cada que cambia, para que el detalle regrese a la lista tal como estaba (`<BackButton listKey>` con la misma
  llave). Es la tabla y no `useRememberListUrl` porque nuqs escribe su estado en la dirección sin avisarle al router: el
  hook nunca veía la búsqueda y anotaba la lista sin nada. Anota la dirección cuando nuqs ya la escribió y con la ruta del
  router (sin el prefijo de la app, que la liga vuelve a poner).
- `BackButton`: `mode` (`BACK_BUTTON_MODE`). `history`, lo de omisión, regresa por el historial como siempre; `link` es
  una liga de verdad a lo que anotó la lista (o a `fallbackTo`): se abre en otra pestaña o con la rueda del ratón, se
  copia su dirección, se ve a dónde va antes de picarle y el lector de pantalla la anuncia como enlace. Como liga, su
  texto es el `label`: dice a dónde lleva. Para toda la app, una vez en el tema
  (`components.CalcitaBackButton.defaultProps.mode`). Un modo que no existe truena con los que sí.
- `ServerTable`: `searchDelay`, cuántos milisegundos espera la búsqueda a que se deje de teclear (350 por omisión, como
  antes). También desde el tema.
- Ejemplos: Pedidos anota su dirección con `listKey` y su búsqueda espera 600 ms; el «Regresar a los pedidos» de su
  detalle es liga. El comprobante sigue regresando por el historial. «Marco y menú» y «Tabla de servidor» lo explican.

### Cambiado

- `useRememberListUrl` anota la dirección cada que el router la cambia, ya no al salir de la lista: al salir, una
  anotación tardía tapaba la de la tabla (`listKey`) cuando una pantalla trae las dos. Lo que queda anotado es lo mismo.

### Arreglado

- `ServerTable`: el orden se anuncia. El encabezado de la columna ordenada dice `aria-sort="ascending"` o
  `"descending"`; antes el DataGrid ponía `aria-sort="none"` en todos los encabezados, también en el ordenado. Las
  columnas de la casa (`textColumn`, `facetColumn`) esconden la flecha del DataGrid (`hideSortIcons`): la que se ve es la
  de siempre.

## [0.78.0] - 2026-12-10

Las acciones de cada pantalla, dentro de la pantalla en escritorio.

### Agregado

- `AppLayout`: `barActionsPlacement` dice dónde van en escritorio las acciones de cada pantalla (`BarActions`, y las
  `actions` de `PageHeading` con la barra en cápsulas). `BAR_ACTIONS_PLACEMENT_MODE.bar`, lo de omisión, las sube a la
  barra como siempre; `BAR_ACTIONS_PLACEMENT_MODE.inlineOnDesktop` las deja dentro de la pantalla, donde ella las puso
  (junto al título con `PageHeading`): la barra es de la app y lo de adentro es de la pantalla. En el teléfono no cambia.
  Se pone una vez en el marco o en el tema (`components.CalcitaAppLayout.defaultProps`) y ninguna pantalla se toca. Dentro
  de la pantalla no se mide el ancho: se ven todas o, con `maxVisible.desktop`, las del tope y el «⋯». Un valor que no
  existe se dice al arrancar.
- Ejemplos: «Acciones de cada pantalla» en el menú de la cuenta (en escritorio) pasa todas las pantallas de la barra a la
  pantalla y de regreso; «Marco y menú» lo explica.
- La revisión de accesibilidad revisa también las acciones dentro de la pantalla (Pedidos, Bandeja, Sucursales y
  Reportes, con los tres estilos y los dos modos).

### Arreglado

- `BarSearch` (la búsqueda de `ServerTable` con `searchInBar`): cuando en escritorio la barra no le da lugar (la barra
  fundida con el menú o, ahora, `inlineOnDesktop`) se queda en la pantalla con el ancho de la caja de pantalla. Antes iba
  con el de la barra y el texto de ayuda salía cortado («Buscar por pedido, client»).

## [0.77.0] - 2026-12-08

Una cascada en el cajón de búsqueda sin rojo de más. La 0.76.0 se quedó en GitHub y no llegó a npm: lo suyo
(accesibilidad, abajo) sale en npm con esta.

### Agregado

- `FilterDrawer`: el `setValue` que recibe un campo propio (`kind: 'custom'`) acepta un tercer argumento,
  `{touched: false}`, que escribe un valor sin darlo por tocado. Sirve para una cascada: al cambiar la región, su campo
  limpia la sucursal con `setValue('branch', '', {touched: false})` y la sucursal (obligatoria) no sale en rojo por algo
  que la persona no hizo. El campo queda como no tocado aunque la persona ya lo hubiera usado; «Buscar» enseña los avisos
  de todos, como siempre. Sin el argumento, `setValue` cuenta como tocado, igual que antes.
- Ejemplos: la cascada en la demo del cajón de Hecho en Calcita (región → sucursal, las dos obligatorias) y en Pedidos
  (categoría → producto, con el catálogo de productos del servidor de mentira; con categoría se pide el producto).

## [0.76.0] - 2026-12-08

Accesibilidad. Medida con axe-core 4.14.1 y las reglas de WCAG 2.0 y 2.1, niveles A y AA, en todas las pantallas de los
ejemplos (74), con los tres estilos del tema (sin vidrio, con vidrio y minimalista) y en claro y oscuro: de 2,565 fallas
distintas a ninguna, con MUI 9 y con MUI 7.

### Agregado

- **`pnpm run check:a11y`**: la revisión de accesibilidad del repo (`testing/accessibilityCheck.js`). Abre cada pantalla
  de los ejemplos ya construidos en Chrome, con los tres estilos y los dos modos, más los momentos que solo existen al
  abrir algo (el aviso de cookies, el menú de la cuenta, el menú encogido con su submenú y el teléfono). Corre también
  antes de publicar (`prepublishOnly`): con una sola falla no se publica. Lo automático no encuentra todo (Deque, los de
  axe, miden el 57 % de los problemas): el teclado y el lector de pantalla se siguen probando a mano.
- Partes nuevas del tema: `item` en `CalcitaSideMenuEntry` (el `<li>` de cada renglón), `tabs` en `CalcitaQuickFilters`
  (la lista de pestañas) y `stepButton` en `CalcitaWizardLayout` (el título de un paso que se pulsa).
- Texto nuevo `layout:account.panel` («Su cuenta» / «Your account»): el nombre del panel de la cuenta.

### Cambiado

- **El naranja principal de la paleta de Stackcraft en modo claro es `#C2410C`** (`STACKCRAFT.forgeOnLight`). Forge
  (`#FF6B1A`) no se leía en claro: 2.85:1 como letra sobre blanco y 2.73:1 con letra clara encima; la norma pide 4.5:1.
  Eran unas 750 fallas entre botones, ligas, pestañas, chips y el menú. El nuevo da 5.18:1. En oscuro sigue Forge (6.95:1),
  y Forge queda para lo decorativo (es el `light` de la paleta clara). Solo cambia para quien usa la paleta de fábrica.
- **La letra que MUI calcula encima de un color se elige con 4.5:1** (`contrastThreshold` en `createToolkitTheme`): con
  el 3:1 de MUI, un aviso relleno de éxito en oscuro salía con letra blanca sobre verde (3.29:1). El proyecto lo cambia
  en su paleta.
- **El texto de muestra de un campo vacío se ve más fuerte** (`opacity.inputPlaceholder` 0.7, antes 0.42): «DD/MM/AAAA»
  daba 2.36:1 sobre el relleno de los campos.
- **El avatar con iniciales es el monograma en todos los estilos** (iniciales blancas sobre gris), no solo con vidrio. El
  de MUI daba 1.79:1 en oscuro (letra casi negra sobre gris oscuro).
- El botón no elegido de un grupo para elegir (`ToggleButton`) va en el gris del texto secundario (4.43:1 → pasa), y el
  texto de ayuda de un campo apagado se lee como el de uno encendido (muchas veces dice por qué está apagado).
- En el minimalista, la letra de una etiqueta o de un botón con borde (tonal) de color va legible sobre su tinte: daban
  de 3.8 a 4.2:1.
- **El menú de la cuenta y el del engrane son un diálogo** («Su cuenta», «Ajustes») con las ligas en su lista de menú.
  Antes todo el panel era un `Menu` de MUI: los ajustes (letra, idioma, claro u oscuro) quedaban dentro de un menú que solo
  admite opciones, y con el teclado Tab lo cerraba sin pasar por ellos. Ahora Tab recorre todo el panel y Esc lo cierra; al
  abrir, el foco va a la primera liga, como antes. Se ve igual y conservan las clases `MuiMenu-paper` y `MuiMenu-list`.
- El conteo de `RouteTabs` va con la letra de su pestaña, sin relleno y con un borde de ese color: su fondo es el de la
  pestaña y se lee igual que su nombre con cualquier tema. Medido en la pestaña elegida: de 4.80:1 (la pastilla de color
  del vidrio, en oscuro) a 13.96:1. Un velo de relleno, por tenue que fuera, acercaba el fondo a la letra (4.1:1).

### Arreglado

- **El menú lateral rompía la estructura de lista** (axe: `list` y `listitem`). Cada renglón va en su `<li>` y cada
  sección es su propia lista con el nombre de su título («Operación, lista, 5 elementos»). El `<nav>` sigue anunciándose
  como navegación. Encogido, el nombre de un renglón incluye su numerito («Pedidos 12»). En el cajón del teléfono, la
  liga de la marca se llama con lo que muestra (la marca y su subtítulo), como en la barra.
- **El botón de la cuenta anunciaba un nombre distinto a lo que se ve** (WCAG 2.5.3): ahora empieza con las iniciales
  («AM Abrir el menú de su cuenta»; con foto, solo la acción). Esconder las iniciales del lector (`aria-hidden`) no
  bastaba: se siguen viendo, y quien maneja la computadora con la voz dice lo que ve.
- **`ServerTable` pisaba en silencio `gridProps.localeText`**: ahora se suman a los de MUI («Pedidos por página»), también
  en el pie debajo de las tarjetas. Y la pantalla puede mandar su propio aviso de vacío en `gridProps.slots`
  (`noRowsOverlay`, `noResultsOverlay`); el renglón de `rowWrapper` y la paginación de `showGoToPage` siguen ganando.
- El botón de ordenar una columna se llama como la columna («Pedido orden ascendente»), no «Ordenar por esta columna».
- `WizardLayout` con MUI 9: los pasos ya no se anuncian como pestañas (MUI 9 vuelve el Stepper una lista de pestañas y, en
  vertical, los campos del paso quedaban dentro). Todos los títulos se alcanzan con Tab y el abierto es «paso actual».
- `QuickFilters`: lo de más (`extra`, un rango de fechas) va fuera de la lista de pestañas, y el número de cada opción se
  lee en palabras.
- `TransferListInput`: la casilla de cada opción era un control dentro de otro y sin nombre; ahora es solo dibujo (lo
  elegido lo dice la opción).
- `MessageList`: el monograma que hace de casilla va fuera del botón del mensaje; el punto de no leído, el clip y el «(3)»
  de la conversación se leen en palabras. `InboxLayout`: cada carpeta en su `<li>` y la abierta como la actual.
- `KanbanBoard`: cada columna con tarjetas es una lista y cada tarjeta un elemento (antes un botón con botones adentro).
- `CalendarHeatmap`: los cuadritos ya no llevan un nombre que la norma no permite en una caja sin rol.
- `EventCalendar`: los días del mes de al lado se leen (1.81:1 → texto secundario) y cada día se llama con todo lo que
  tiene.
- `RichTextView` ya no se anuncia como caja de texto; `LanguageToggle` empieza su nombre con la clave que se ve
  («EN, Cambiar a inglés»; entre paréntesis no cuenta); el botón de la vista previa de `ImageInput` se llama con lo que
  muestra sin imagen y su acción («AM Elegir imagen»).
- `AppLayout`: el subtítulo de la marca sin transparencia (3.7:1 sobre la barra de color). `ErrorPage`: el código (404) en
  el gris del texto secundario (3.5:1 en oscuro). `EventCalendar`: la sombra de los días no laborables del tono del tema.
- El avatar dentro de una etiqueta es el monograma en todos los estilos (2.37:1 con el de MUI).
- **Con MUI 7, las casillas «a medias»** («Todos los permisos» de `PermissionMatrix` y el «Elegir todos» de
  `CheckboxGroupInput`, `TransferListInput`, `CatalogInput` y `SelectInput`) llevaban `aria-checked="mixed"`, que la norma
  no permite en una casilla nativa (axe: `aria-conditional-attr`). Ahora llevan su propiedad `indeterminate`, como ya lo
  hace MUI 9.

## [0.75.1] - 2026-12-05

### Arreglado

- **El paquete traía dos archivos de tipos sin código detrás**: `dist/types/DataTable/SelectionBar.d.ts` y
  `dist/types/filepond/chunkedUpload.d.ts`, que se borraron o se movieron hace versiones. Venían en la 0.74.0 y la 0.75.0.
  tsc escribe encima de los tipos, pero nunca borra, y la carpeta se conserva entre construcciones. Ahora el build
  borra los tipos cuyo archivo ya no está en `src` (`scripts/removeStaleTypes.js`). Ningún `exports` los usaba: no cambia
  nada para quien importa el paquete.
- La prueba de `check:texts` borra sus proyectos temporales al terminar; antes se juntaban en la carpeta temporal del
  sistema, una por prueba en cada corrida.

## [0.75.0] - 2026-12-05

### Agregado

- **Submenús dentro de submenús en los menús flotantes.** En el menú lateral encogido, en la barra de pestañas del
  teléfono y en el menú de arriba (`menuPosition="top"`), una hija con su propio submenú se abre dentro del mismo menú,
  con «‹ Regresar» arriba, como los de `ActionsMenu`. Con el teclado, → entra y ← regresa. Antes salía como una liga
  rota y sus hijas no se alcanzaban.
- Texto nuevo `layout:drawer.submenuBack` («Regresar» / «Back»).

### Cambiado

- El submenú del menú de arriba es ahora el mismo menú flotante del menú lateral encogido: se abre en el mismo lugar y
  también enseña el badge fijo de una hija (`badge: 'Nuevo'`), como el menú lateral.

### Arreglado

- **Una pantalla en un submenú dentro de otro («Ajustes › Facturación › Datos fiscales») no se marcaba.**
  `screenMenuItemsOf`, `parentMenuItemOf` y la entrada activa miraban solo a las hijas. Por eso `activeMenuItemOf`
  devolvía null: el menú no marcaba nada, no abría el grupo y no pintaba migas. Ahora recorren el árbol completo:
  - el menú lateral, el de arriba y la barra del teléfono marcan el grupo de la pantalla abierta, y el lateral abre todos
    los niveles hasta ella;
  - `parentMenuItemOf` devuelve el submenú que la tiene directo, en cualquier nivel;
  - las migas llevan todos los niveles: Inicio › Ajustes › Facturación › Datos fiscales;
  - con el mismo camino en varios niveles, gana la entrada de más adentro.
- **`composeMenu` filtraba por permiso solo a las hijas:** una nieta con su `access` le salía a todos. Ahora filtra en
  todos los niveles, y un submenú de adentro que se queda sin hijas (y sin pantalla propia) no sale, como los de arriba.
- **El numerito de un submenú (`menuBadgeOf`) sumaba solo a sus hijas:** ahora suma también a las nietas.

## [0.74.0] - 2026-11-30

### Agregado

- **Guía para agentes de IA dentro del paquete** (`dist/agents/`), en español y en inglés, para que un agente (Claude Code,
  Codex, Cursor u otro) arme pantallas con las piezas y las reglas de Calcita:
  - `llms.txt`, el índice;
  - `es/guia.md` y `en/guide.md`, con las reglas de la casa, lo que cambia entre MUI 7 y MUI 9, ejemplos cortos y cómo
    revisar;
  - el catálogo de cada puerta, sacado del código en cada build. Por pieza da qué hace, sus props, su nombre en el tema,
    sus textos, su archivo de tipos y su demo (con la etiqueta de la versión); por puerta, qué hay que instalar.
  El inglés del catálogo vive en `agents/en/translations.json`: si una oración del código cambia, el build se detiene y
  dice cuál falta.
- **La guía para Claude Code en el proyecto** (`.claude/skills/calcita/SKILL.md`), que apunta a la del paquete instalado.
  - `calcita new` la pone y pregunta el idioma (`--agent-guide=es|en|no`).
  - `calcita make:agent-guide [es|en]` la pone en un proyecto que ya existe, también uno de Laravel. Nunca pisa una que
    ya esté distinta: dice que se borre y se vuelva a correr.
- **La prueba con agentes** (`evals/agents/`): el mismo encargo en un proyecto nuevo, con la guía y sin ella, hecho por
  Claude Code y revisado con build, lint, textos, pruebas, reglas de la casa y Chrome. Trae tres encargos: lista del
  servidor, cancelar con confirmación y alta con error del servidor. Con la lista de pedidos (una corrida de cada lado,
  con Sonnet), con guía pasó 14 de 14 y sin guía 12 de 14: sin guía manejó el dinero con decimales en lugar de centavos
  y dejó tamaños sueltos.
- **`CHANGELOG.md` viaja en el paquete**, para que un agente (o una persona) vea qué cambió al subir de versión.

### Arreglado

- La guía dice lo que un proyecto de `calcita new` no trae para la tabla de servidor: sus librerías, el `<NuqsAdapter>` y
  `nuqs` en `test.server.deps.inline` para las pruebas de pantalla. Sin lo último, la prueba truena con «useNavigate() may
  be used only in the context of a <Router> component»; los dos agentes de la prueba se tropezaron ahí.

## [0.73.0] - 2026-11-22

### Agregado

- **`zonedDayjs` sale por `/date-pickers`**: el dayjs de Calcita con las zonas horarias ya puestas, para armar a mano un
  momento en otra zona (`zonedDayjs().tz('2026-11-23 18:00', 'America/Mexico_City')`) sin repetir en cada lugar los
  complementos de dayjs. Ya existía y su nota hablaba para el proyecto, pero no se podía importar. Sus tipos traen los de
  los complementos: en TypeScript se ven `.tz()` y `.utc()` sin importar nada más.

### Arreglado

- La tabla de entradas del README y la nota de `/date-pickers` todavía decían MUI X 8: es 8 o 9 desde la 0.72.

## [0.72.0] - 2026-11-21

### Agregado

- **Calcita acepta MUI 9 sin dejar MUI 7**: funciona con el que use su proyecto. Pide `@mui/material` y
  `@mui/icons-material` `^7.0.0 || ^9.5.0`, `@mui/x-data-grid` y `@mui/x-date-pickers` `^8.0.0 || ^9.0.0`, y `@mui/lab` 7 o
  9 (los dos en beta). Cada versión se prueba completa con las dos parejas: Material 7.3 con MUI X 8.29, y Material 9.5
  con MUI X 9.18. Un proyecto en MUI 7 sube a la 0.72 sin tocar nada. Con MUI 9, los navegadores son los que pide MUI 9:
  Safari 17 (iOS 17), Chrome 117, Edge 121 y Firefox 121.
- Con MUI 9, los títulos de los pasos de `WizardLayout` que se pulsan (`onStepSelect`) son pestañas para el teclado, como
  los pone MUI 9: Tab llega al paso abierto y las flechas recorren los demás. Con MUI 7 siguen como antes.

### Arreglado (para que se vea igual con MUI 7 y con MUI 9)

- Los textos grises: MUI 9 ya no lee `color="text.secondary"` en un Typography (salía del color normal, sin aviso). Calcita
  usa los nombres que leen los dos (`textSecondary`, `textDisabled`, `textPrimary`). Medido en las 70 pantallas de los
  ejemplos: los 10,448 textos con el mismo color y peso que antes. También en las plantillas de página y de módulo del CLI.
- «Ir a la página» y `CatalogInput` leen lo que el Autocomplete le pasa a su caja con la forma de MUI 7 y con la de MUI 9.
  Si se leía la equivocada, la caja de «Ir a la página» se desconectaba de su lista y el obligatorio del catálogo no
  llegaba al lector de pantalla.
- Los íconos que MUI 9 quitó (`ErrorOutline`, `CheckCircleOutline`…) van con su versión `…Outlined`, que existe en los dos.
- `ModalWaiting` y `RecoveryCodesDialog` sin `disableEscapeKeyDown`, que MUI 9 quitó: siguen sin cerrarse con Esc.
- El vidrio del calendario: el día elegido y el de hoy llevan su estilo con MUI X 8 y con MUI X 9 (la pieza cambió de nombre:
  `PickersDay` a `PickerDay`).

### Para su proyecto al pasar a MUI 9

Lo que cambia en el código del proyecto, no en Calcita. Todo esto funciona también en MUI 7, así que se puede hacer antes:

- `color="text.secondary"` en sus Typography pasa a `color="textSecondary"` (en `sx`, `color: 'text.secondary'` sigue igual).
- `inputProps` ya no se lee: en `Checkbox`, `Radio` y `Switch` va en `slotProps.input`; en `TextField` y en los campos de
  Calcita, en `slotProps.htmlInput`. En el `renderInput` del Autocomplete, `params.InputProps` pasa a
  `params.slotProps.input` y `params.inputProps` a `params.slotProps.htmlInput`.
- Las clases que juntan variante y color ya no salen (`.MuiChip-outlinedPrimary`, `.MuiButton-textInherit`…): se escriben
  juntas, `.MuiChip-outlined.MuiChip-colorPrimary`. En `Tabs`, `flexContainer` pasa a `list`.
- Los íconos `…Outline` pasan a `…Outlined`. `disableEscapeKeyDown` se cambia por ignorar `escapeKeyDown` en `onClose`.
- Las props de estilo sueltas (`alignItems`, `mt`, `fontWeight`…) en Box, Stack, Typography, Link y Grid van en `sx`, y
  `paragraph` en un Typography se cambia por `sx={{mb: 2}}`.
- La guía completa: https://mui.com/material-ui/migration/upgrade-to-v9/

## [0.71.0] - 2026-11-21

### Agregado

- `WizardLayout` y los dos `FormWizard` (formik y react-hook-form): `actionsPlacement` (`WIZARD_ACTIONS_PLACEMENT`) dice
  dónde van los botones del paso: abajo (`bottom`, por omisión, como siempre), arriba de los campos (`top`) o arriba y abajo
  (`both`), para los pasos largos en los que bajar hasta el fondo para avanzar o regresar cansa. En vertical, «arriba» es
  dentro del paso abierto, bajo su título. Con las dos botoneras, cada una es un grupo con su nombre
  (`common.wizard.actionsTop` / `actionsBottom`: «Botones del paso, arriba» y «…, abajo») y cada «Siguiente» apagado
  apunta a su propio motivo, sin ids repetidos. El aviso de errores del servidor sale una sola vez, junto a los de abajo
  (con solo `top`, junto a los de arriba). Para todo el proyecto, en el tema:
  `components.CalcitaWizardLayout.defaultProps.actionsPlacement`.

## [0.70.0] - 2026-11-19

### Agregado

- `ServerTable`: `cardsPagination` (`TABLE_CARDS_PAGINATION`) escoge el pie de la vista de tarjetas: las páginas en
  burbujas (`pages`, por omisión, como siempre) o el mismo pie de la tabla (`table`): «Filas por página», «1–25 de 35» con
  los textos del DataGrid en el idioma de la pantalla y, con `showGoToPage`, «Ir a la página». Siempre a la vista, como el
  de la tabla, salvo con `hideFooterWhenAllRowsFit`; en el teléfono sin «Filas por página», igual que la tabla. Para toda
  la app, en el tema: `components.CalcitaServerTable.defaultProps.cardsPagination`. `TableCardsView` recibe el pie en
  `paginationFooter`.
- `FilterDrawer` y `ServerTableFilterDrawer`: `schema` (yup) y `validate` (`(valores) => ({llave: mensaje})`) para lo que
  exige la pantalla (un filtro obligatorio, una pareja valor y operador). El aviso va debajo de su campo, en todos los
  tipos (antes solo los rangos y las fechas lo recibían), como en un formulario: al cambiar ese campo o al picar «Buscar»,
  que entonces no busca. Al abrir el cajón o con «Limpiar» no sale nada en rojo. Los mensajes de yup se dicen con el
  nombre del campo y los textos del proyecto, como en los formularios.
- `TABLE_CELL_FIELD_LAYOUT` desde la raíz: la receta de los campos en tabla para una sección propia
  (`<FormSection {...TABLE_CELL_FIELD_LAYOUT}>`).

### Arreglado

- `RecordCard`: las líneas que separan los bloques del cuerpo salían del color del texto, casi negras (la tarjeta apilada
  se veía cuadriculada). Las de los grupos y la de lo del final en el teléfono, y la del dato principal en el teléfono y en
  escritorio. Ahora van con el color de las divisiones del tema.

### Documentado

- Junto a `buildYupLocale`: dos campos que se exigen uno al otro truenan con «Cyclic dependency»; la lista de parejas va
  en `.shape(campos, [['a', 'b']])`, no en `Yup.object(campos, …)`, que ignora el segundo argumento.

## [0.69.0] - 2026-11-11

### Agregado

- Formularios en tabla, en formik y en react-hook-form, en tres formas que escoge quien programa:
  - **Toda la tabla, un formulario:** `FormRepeatingFields` con `layout={REPEATING_LAYOUT.table}` y `tableColumns` (su
    encabezado, lo menos que mide cada columna y cómo se alinea). Son los renglones que se repiten de siempre (agregar,
    quitar, mínimo y máximo, confirmar al quitar, los errores del servidor en su renglón) pintados como tabla: cada campo
    de `renderRow` va en su columna, en orden, así que se pasa de tarjetas a tabla con una prop. Los campos van con la
    forma de la casa y la etiqueta solo para el lector; el número del renglón con error va en rojo. En el teléfono,
    `phoneLayout` (`REPEATING_PHONE_LAYOUT`): tarjetas (por omisión) o la tabla que se desliza de lado.
  - **Cada renglón su formulario:** `EditableRows` (en `/forms` y en `/react-hook-form`): los renglones del servidor, cada
    uno con su ✓ y su «Deshacer», `rowSchema` para las reglas de un renglón, `validateRow` para las de entre renglones,
    `onSaveRow` con lo del formulario de ese renglón para los errores del servidor. Con `emptyRow` se agregan renglones;
    con `onRemoveRow`, quitar uno guardado lo borra en ese momento (y pide confirmar). Mismas columnas y vista que la
    anterior.
  - **La tabla del servidor con campos:** `useEditableServerRows` (en `/forms` y en `/react-hook-form`) le da a
    `ServerTable` renglones que son su propio formulario (`tableProps`), columnas con campo (`fieldColumn`) y su ✓
    (`actionsColumn`). Lo capturado sin guardar al cambiar de página, de filtro o de orden se recuerda
    (`UNSAVED_ROWS.keep`, por omisión: la barra `unsavedBar` dice cuántos renglones tienen cambios, con «Guardar todos»
    y «Descartar») o se pregunta antes (`UNSAVED_ROWS.confirm`). `onSaveRows` guarda todos en una sola llamada.
- `uniqueInListRule` acepta varias columnas: la combinación no se repite (`['provider_id', 'buyer_id']`); la misma
  sucursal con otro canal sí se vale.
- `ServerTable`: `rowWrapper` (envolver cada renglón, armado una sola vez), `beforeQueryChange` (cada cambio de página,
  filtro u orden pregunta primero a la pantalla) y los `slots` de `gridProps`, que antes la tabla pisaba sin avisar.
- `NumberInput`: `sx`, `placeholder`, `autoFocus`, `id`, `readOnly` (se lee y se enfoca, pero no se escribe: un dato
  calculado), `onFocus` y `onKeyDown`.
- `RepeatingFields`: «Agregar» y «Quitar» opcionales (`onAdd`, `onRemove`, `canRemoveOf`), `removeIsImmediate` y
  `rowWrapperOf` (cada renglón dentro de lo de la pantalla, como su propio formulario).
- `UnsavedRowsBar` y `createRowDraftsStore` sueltos, para una barra propia.
- `sx` directo en 86 piezas que no lo recibían (casi todas avisaban «no conoce la opción» y lo tiraban): marcos, encabezados,
  tarjetas, diálogos, filtros, campos, gráficas, formularios de la cuenta, el kanban y el calendario, entre otras. Va en
  la parte `root` de cada pieza; en un campo, en el campo (como `TextInput`); en un diálogo, en su raíz (como el `Dialog`
  de MUI). Si la pieza ya traía su propio estilo, se suman: primero el de Calcita y después el de la pantalla.
  `StatusChip` también lo pinta en su forma de punto (antes solo en la de chip). Una parte cambiada por `slots` recibe el
  `sx` solo si la pantalla lo da.

## [0.68.0] - 2026-11-11

### Agregado

- `AppLayout` se hace cargo del desplazamiento al cambiar de pantalla (`scrollRestoration`, prendido por omisión): a otra
  pantalla, la página empieza arriba; con «atrás» o «adelante» vuelve a donde iba, y espera a que la lista termine de
  llegar del servidor (hasta 3 segundos, o hasta que la persona deslice). Si solo cambia la consulta de la dirección (la
  página o los filtros de una tabla), se queda donde está. Al recargar también vuelve a donde iba. Sirve con
  react-router, Next y la navegación del navegador, sin el `ScrollRestoration` de react-router.
  `scrollRestoration={false}` lo apaga (para un proyecto que ya lo maneja por su cuenta); también desde el tema.
- `SectionCard` con el título afuera de la tarjeta: `titlePlacement={SECTION_TITLE_PLACEMENT.outside}` lo pone encima,
  con el estilo del título de una `FormSection` y la acción a su derecha. Por omisión adentro, como antes. Para toda la
  app: `components.CalcitaSectionCard.defaultProps.titlePlacement`. Con el título afuera, la tarjeta es la parte `card`
  del tema y `root` es lo que envuelve al título y a la tarjeta.
- `FormSection` sin tarjeta: `variant={FORM_SECTION_VARIANT.bare}` deja los renglones y la forma de los campos, sin el
  lienzo, sin las líneas y sin el aire del renglón (relleno y alto mínimo). Para campos dentro de las celdas de una
  tabla: una sola sección alrededor de la tabla y cualquier campo de Calcita adentro toma la forma de la casa.

### Arreglado

- `FormSection` con `labelWidth={0}`: quedaban 16 px de hueco a la izquierda del campo y la etiqueta ocupaba lo ancho de
  su palabra más larga (por eso se dejaba vacía y el campo se quedaba sin nombre). Ahora el campo se lleva el renglón
  entero y la etiqueta no se ve, pero el lector de pantalla la sigue leyendo.
- Las esquinas de los campos del tema (`createToolkitTheme({fields: {radius}})`) les llegan a todos los campos sueltos:
  con vidrio, el campo sobre el fondo las ignoraba (salía en 12 px) y, sin vidrio, ningún campo suelto las leía. Ahora
  `fields: {radius: 999}` pone la cápsula de los renglones de `FormSection` en todos los campos de la app, en los tres
  estilos. El buscador con vidrio sigue siendo su cápsula. Sin `fields.radius`, nada cambia.

## [0.67.0] - 2026-11-11

### Agregado

- Mínimo y máximo en los campos, y quien programa escoge qué pasa cuando lo escrito se sale (`limitMode`):
  `LIMIT_MODE.warn` lo dice en rojo al salir del campo y el formulario no se envía (por omisión); `LIMIT_MODE.fix` lo
  corrige solo. Se escoge una vez para toda la app (`ToolkitProvider limitMode`) o en un campo. Lo que no se puede
  corregir solo (faltan letras, opciones o archivos) avisa con los dos modos. Sin tope, todo igual que antes.
  Lo corregido solo se dice: una nota en el campo, que no va en rojo («Se ajustó al máximo: 500,000.»), y `onLimitFix`
  con el objeto de la corrección (`{rule, limit, typedValue, fixedValue, message}`) para la pantalla: el número, las
  fechas y el chip de rango.
  - Número (`NumberInput`, `FormNumberField`): `min` y `max`. Con fix, al salir del campo lo de más se vuelve el tope
    (1,500 → 1,000.00). Se compara como texto, sin perder centavos en números grandes.
  - Texto (`TextInput`, `FormTextField`): `minLength` y `maxLength`. Con máximo sale el contador («12 de 80»); con fix el
    campo no deja teclear ni pegar más.
  - Listas de varias opciones (`SelectInput` y `CatalogInput` con `multiple`, `CheckboxGroupInput`, `TransferListInput`
    y sus campos de formulario): `minSelected` y `maxSelected`. Con fix, la lista llena apaga las opciones que faltan
    (también «Elegir todos» y los botones para pasar, si se pasarían).
  - Adjuntos (`AttachmentsInput`, `FormAttachmentsField`): `minFiles`. El máximo ya existía.
  - El chip de rango de fechas de la tabla (`DateRangeFilter`): `minDate`, `maxDate`, `disablePast` y `disableFuture`,
    como el rango del cajón de filtros. El calendario no deja elegir fuera; tecleada fuera avisa y no deja aplicar o, con
    fix, se vuelve el tope.
- El tope se escribe una vez, en el esquema de yup: con `ToolkitProvider limitsFromSchema` los campos leen
  `number().min().max()`, `string().min().max()` y `array().min().max()` del esquema, como el asterisco con
  `requiredFromSchema`. Por omisión no. Lo que diga el campo gana. Con formik el esquema llega solo; con react-hook-form,
  que lo guarda dentro del resolver, la pantalla envuelve sus campos en `FormSchemaProvider` (ahora también sale de
  `/react-hook-form`, con `useHookFormSchemaLimits`).
- El asterisco desde el esquema (`requiredFromSchema`) también con react-hook-form: con `FormSchemaProvider` los campos
  ponen su asterisco igual que con formik. Antes, con react-hook-form, cada campo llevaba su `required` a mano.
- `EfirmaFields`: `disabled` acepta cada parte (`{certificate, privateKey, password}`); `true` sigue apagando todo. Una
  parte mal escrita truena.
- Un tope puesto en el campo también impide enviar el formulario: con formik siempre; con react-hook-form, cuando el
  formulario no tiene resolver (con resolver, react-hook-form no corre las reglas del campo: ahí va en el esquema).
- `createPathIndex(glob, {separator: '.'})`: los tramos del nombre se pueden escribir con punto
  (`pathOf('admin.clients.list')`), y el aviso de un nombre que no existe sale con el mismo. Por omisión, dos puntos como
  antes. Los dos puntos de la ruta (`/orders/:orderId`) no cambian.
- Para un campo propio: `numberLimitProblemOf`, `fixedNumberText`, `textLimitProblemOf`, `listLimitProblemOf`,
  `filesLimitProblemOf`, `limitFixOf`, `useLimitWarning` y, en `/date-pickers`, `pickerLimitProblemOf` y `usePickerLimits`.
- Textos nuevos: `validation.timeMin`, `timeMax`, `monthMin`, `monthMax`, `filesMin`, `fixedToMin`, `fixedToMax`,
  `common.form.characterCount`, `table.dateRange.beforeMin`, `afterMax` y `mexico.efirma.lockedNotValid`, `lockedOtherRfc`.
- Hecho en Calcita: «Formularios › 15. Mínimo y máximo», con el botón para ver los dos modos, y el separador en el índice
  de direcciones. Ejemplos: la solicitud de crédito pide al menos $5,000 y su nombre trae tope de letras.

### Arreglado

- `EfirmaFields`: con un `.cer` que no sirve (no es certificado, venció, todavía no vale o es de otro RFC), la llave, la
  contraseña y «Revisar la e.firma» se apagan, con el motivo abajo; el `.cer` sigue prendido para cambiarlo. Antes se
  podía teclear la contraseña de una llave que no se iba a registrar, y con un certificado vigente de otro RFC «Revisar»
  seguía prendido. Sin `.cer` elegido, todo como antes.
- Una fecha, hora, mes o fecha con hora TECLEADA fuera de su tope (`minDate`, `maxDate`, `disablePast`, `disableFuture`,
  `minTime`, `maxMonth`, `minDateTime`, `minimumMinutesFromNow`…) entraba sin aviso: el calendario apagaba los días de
  fuera, pero el campo tapaba el error de MUI X con el del formulario. Ahora avisa al salir del campo («La fecha no puede
  ser anterior a 11/11/2026.») y, con formik, no deja enviar; con `limitMode` fix se vuelve el tope.

## [0.66.2] - 2026-11-09

### Arreglado

- «Ir a la página» vuelve a traer TODAS las páginas sin teclear, como en la 0.66.0: la lista corta de la 0.66.1 se quitó.
  La lista se sigue desplazando sin trabas aunque haya miles (pinta solo las que se ven). Se queda el arreglo del ancho de
  la 0.66.1: los números no se cortan y la lista no se desliza de lado.

## [0.66.1] - 2026-11-09

### Arreglado

- «Ir a la página» de la tabla (`showGoToPage`): la lista medía lo que el campo angosto (40 px) y cortaba los números de dos
  cifras; además, los 4 px de cada lado que el vidrio les da a los renglones la hacían deslizarse de lado. Ahora la lista
  mide lo que el número más largo y el renglón deja lo mismo a cada lado.
- «Ir a la página» con muchas páginas: sin teclear, la lista ya no trae todas (con 100 eran unas cinco pantallas por
  deslizar en el teléfono). Trae una lista corta: la primera, la última, las vecinas de la actual y saltos de 10 en 10
  dentro de su centena (de 100 en 100 dentro de su millar, y así). Con 100 páginas, parada en la 37, son 16 renglones; con
  hasta 20 páginas salen todas. Tecleando se sigue buscando en todas, y abre en la página actual como antes.
- Hecho en Calcita: el renglón del pie de la tabla y el comentario de Pedidos dicen cómo es la lista corta.

## [0.66.0] - 2026-11-09

### Agregado

- `BarActions maxVisible`: un tope de botones a la vista por pantalla, uno para el teléfono y otro para escritorio
  (`{phone: 3, desktop: 5}`), contando el «⋯» como el tope de la barra de pestañas cuenta «Más». Con tope 3 y cinco acciones
  se ven dos y el «⋯»; con justo tres, las tres. Si no caben, la medición sigue mandando al «⋯». Sin él, como antes. Para toda
  la app, en `components.CalcitaBarActions.defaultProps.maxVisible`. Un tope que no existe (0, una llave mal escrita) truena
  al arrancar.
- `BarActionButton disabledSx`: cómo se ve desactivado, en la barra, en el «⋯» y suelto. Por botón o para todos en
  `components.CalcitaBarActionButton.defaultProps.disabledSx`.
- Hecho en Calcita: en «Botones de una pantalla en la barra», un interruptor con el tope y «Imprimir» desactivado; las filas
  de `maxVisible` y `disabledSx` en «Marco y menú».

### Arreglado

- Un `BarActionButton` desactivado en la barra salía con el gris de MUI para fondos claros: sobre una franja oscura casi
  desaparecía y en el vidrio apenas se notaba. Ahora toma el color de los demás botones de la barra, a la mitad. Fuera de la
  barra y en el «⋯», como antes.

## [0.65.0] - 2026-11-08

### Agregado

- Públicas: `aboveMobileTabBarOf(gap)` (los estilos para que algo propio flote encima de la barra de pestañas, con el teléfono
  parado y acostado y el borde del iPhone) y `PHONE_LANDSCAPE_MEDIA_QUERY` (la regla del teléfono acostado).
- Hecho en Calcita: la fila de `aboveMobileTabBarOf` en «Marco y menú», la de dónde va el panel en «Descargas», y en «Botones
  de una pantalla en la barra» un interruptor que les pone su nombre para ver el «⋯» en escritorio.

### Arreglado

- La barra de arriba en escritorio: con una ventana angosta, la letra grande o botones con nombre (`showLabel` desktop), lo
  que no cabía se metía debajo de la cuenta. Ahora las últimas acciones van al menú «⋯» con su nombre, como ya pasaba en el
  teléfono (con cápsulas y con la franja). Si caben todas, nada cambia.
- El panel de descargas se pegaba abajo sin contar el borde del iPhone y, en el teléfono, quedaba encima de la barra de
  pestañas. Ahora lo de adentro queda arriba de la raya del iPhone y, en el teléfono con barra de pestañas, flota encima de
  ella, redondeado completo. Un ajuste propio de la parte `panel` en el tema sigue ganando.

## [0.64.0] - 2026-11-08

### Agregado

- `AppLayout maxMobileTabs`: lo más que van en la barra de pestañas del teléfono y la tableta, contando «Más» (2 o más). Sin
  él, como antes: las que quepan a lo ancho (en un iPad, unas 9). En «Editar la barra» se eligen hasta las que caben junto
  a «Más». También desde el tema: `components.CalcitaMobileTabBar.defaultProps.maxTabs`. Un tope que no sea un entero de 2
  o más truena con su motivo.
- Una entrada del menú puede traer un nombre corto solo para esa barra: `mobileLabelKey` o `mobileLabel` en su `menu.js`. El
  menú lateral y «Más» siguen con el largo.
- `BarActionButton showLabel={BAR_ACTION_LABEL.desktop}`: en la cápsula de la barra va ícono y nombre en escritorio y solo
  el ícono en el teléfono. De fábrica sigue solo el ícono (`BAR_ACTION_LABEL.auto`). También desde el tema
  (`CalcitaBarActionButton`).
- Públicas: `MOBILE_TAB_BAR_HEIGHT` (el alto de verdad de la barra de pestañas, para CSS: crece con la letra y con sus
  renglones), `MOBILE_TAB_BAR_HEIGHT_PIXELS` (60 y 46 px con la letra normal) y `MOBILE_TAB_LABEL_LINES`.
- `CalcitaMobileTabBar tabLabelLines`: `MOBILE_TAB_LABEL_LINES.one` deja el nombre en un renglón con «…» y la barra en 60
  px, como antes.
- Ejemplos: la barra de pestañas con tope de 6, «Avisos» y «Descargas» como nombres cortos, y «Agregar sucursal» con su
  nombre en escritorio. Hecho en Calcita trae las filas nuevas en «Marco y menú». «Vidrio líquido» se llama «Liquid Glass»
  en el menú y en su pantalla, también en español: es el nombre de Apple y no se traduce.

### Arreglado

- Barra de pestañas: un nombre largo se cortaba con «…» en un renglón («Inteligenci…»). Ahora baja hasta a dos renglones y
  solo se corta si no cabe en ellos; los nombres que ya cabían se ven igual. Con la letra «Grande» o «Muy grande» la barra
  crece para que quepan (60 px con la normal, 66 y 73), y el espacio al final de la página y lo que flota encima de la
  barra crecen con ella. Encogida, la cuenta sigue del alto de la cápsula chica con cualquier tamaño de letra.

## [0.63.1] - 2026-11-08

### Arreglado

- Ejemplos, tablero de tareas: la tarjeta «Programa de lealtad para mayoreo» enseñaba su descripción como código
  (`<p>Ideas para <strong>…`). La descripción guarda el HTML del editor con formato y `KanbanBoard` la pinta como texto;
  ahora la pantalla le pasa su texto, con cada párrafo y renglón de lista separado. El buscador también busca en ese texto:
  «strong» ya no encontraba la tarea por una etiqueta.

## [0.63.0] - 2026-11-07

### Agregado

- `createToolkitTheme({glass: {outlinedButton: GLASS_OUTLINED_BUTTON.bordered}})`: el botón con borde lleva un borde de
  verdad, el color de su letra al 70 %, encima del vidrio y también dentro de una tarjeta. De fábrica sigue la cápsula de
  vidrio sin borde (`GLASS_OUTLINED_BUTTON.glass`), que sobre un fondo claro da 1.15 : 1 y se lee como texto suelto; con el
  borde, el más bajo de los colores de Stackcraft da 3.83 : 1 contra la página y el papel. Un valor que no sea `glass` ni
  `bordered` truena con su motivo.
- `AccountMenu`: el panel es la parte `menu` (el `Menu` de MUI), con su clase `CalcitaAccountMenu-menu`. Desde el tema,
  `components.CalcitaAccountMenu.defaultProps.slotProps.menu` le pasa sus props (`anchorOrigin`, `transformOrigin`…) y le
  gana a la colocación de Calcita; `styleOverrides.menu` lo pinta.
- Ejemplos: el configurador de tema trae «Botón con borde» (Vidrio o Con borde), que se ve en toda la app y va al código
  exportado. Hecho en Calcita trae las dos filas nuevas: `glass.outlinedButton` en «Tema y vidrio» y
  `CalcitaAccountMenu · slotProps.menu` en «Marco y menú».

## [0.62.2] - 2026-11-07

### Arreglado

- Menú de la cuenta (y el de ajustes) en tableta: cuando el botón está abajo, el menú se centra sobre él y no se sale de la
  pantalla (MUI lo detiene a 16 px de la orilla). Antes se alineaba con la orilla derecha del botón; en tableta el botón
  flota hacia adentro, junto a la barra de pestañas centrada, y el menú quedaba en medio de la pantalla: a 834 px, a 114 px
  de la orilla; ahora, a 16. En el teléfono se mueve 2 px y en escritorio no cambia. `barMenuPlacementOf` ya trae sus
  pruebas.
- Barra de pestañas encogida (al bajar en la página) en tableta o con el teléfono acostado: la cuenta se va a la esquina
  derecha, como la cápsula chica se va a la izquierda (las dos a 8 px de la orilla). Antes se quedaba metida hacia adentro,
  donde estaba junto a la barra completa: en un iPad de 834 px, a 104 px de la orilla. Con la barra completa y en el
  teléfono parado no cambia nada.
- El armazón del primer arranque avisa en su comentario dos trampas para quien le agregue algo: un texto lleva interlineado
  con número (con `normal` el alto lo decide la fuente y brinca cuando carga la letra propia) y una salida que se desvanece
  lleva `from{opacity:1}` (con solo `to` se va de golpe).
- README y Hecho en Calcita: en una pieza propia, la parte se declara con mayúscula (`piecePart('MiPieza', 'Button', …)`) y
  se usa con minúscula (`button`) en `slots`, `slotProps`, `styleOverrides` y su clase.

## [0.62.1] - 2026-11-07

### Arreglado

- `ServerTable`: `density` también vale con renglones de alto automático (`getRowHeight` con `'auto'` o una
  `stackedColumn`). Ahí el DataGrid no mira el alto de la densidad, manda lo que mide la celda, y la celda no lleva relleno:
  la estándar salía igual de apretada que la compacta (33 px y 6 px entre «⋯», medido en un proyecto). Ahora la densidad le
  pone a cada celda su aire arriba y abajo (8 px la estándar, 16 la cómoda) y, como mínimo, el alto del renglón fijo: una
  línea mide lo mismo con alto fijo que con automático y varias líneas crecen con su aire. La compacta no cambia.
- Ejemplos: «El aire de los renglones» en Hecho en Calcita trae «Varios renglones (alto automático)» para probarlo.

## [0.62.0] - 2026-11-07

### Agregado

- Esqueletos de carga, cada uno con la forma de la pieza que imita: `DefinitionListSkeleton` (los renglones de dato, con
  `rows`, `layout` y `labelWidth` como `DefinitionList`), `DetailHeaderSkeleton` (el encabezado de una ficha: `media` para el
  logotipo, `lines` para los renglones bajo el título, `tabs` para la tira de pestañas, `badges` y `eyebrow`), `TableSkeleton`
  (`rows` y `columns`, para una tabla que no es `ServerTable`) y `DashboardSkeleton` (un tablero, del alto que se le dé).
  Ninguno pinta texto; al lector de pantalla le dicen «Cargando», ya traducido (`texts={{skeleton: {loading}}}` lo cambia).
  Los anchos cambian de renglón a renglón para que parezca texto.
- `SkeletonOverlay`: el esqueleto ENCIMA de algo que tiene que seguir montado mientras carga (un tablero de Tableau empieza
  de cero si se desmonta). Lo de abajo se monta desde el principio con `aria-busy` y el esqueleto se quita con
  `isLoading={false}`, cuando ese algo avisa que está listo. Por omisión tapa con `DashboardSkeleton`; `skeleton` pone otra.
- README y Hecho en Calcita: la frontera. El esqueleto es para esperar información; guardar, enviar o subir conservan su
  rueda.
- El armazón del primer arranque: la silueta del marco (barra, menú y contenido en gris) en el HTML, adentro de `#root`,
  mientras baja la app. Sale a los 250 ms, se va solo cuando React pinta y toma el color del sistema sin escribir
  `color-scheme`. Viene en la plantilla de `calcita new` y, para copiar (también a una vista de Blade), en Hecho en Calcita →
  «Encabezados y tarjetas». Una prueba vigila que la plantilla y los ejemplos traigan el mismo.
- Ejemplos: el detalle y el comprobante del pedido esperan con la forma de la ficha en lugar de una rueda, y la app de
  ejemplos trae el armazón del arranque. En Hecho en Calcita, «Encabezados y tarjetas» trae los esqueletos con una ficha y un
  tablero que tardan en llegar.

## [0.61.0] - 2026-11-07

### Agregado

- `createToolkitTheme({glass: {surfaces: {…}}})`: el vidrio superficie por superficie (`GLASS_SURFACE`): `topBar`,
  `tabBar`, `sideMenu`, `backdrop` (el velo detrás de cajones y ventanas), `drawers`, `dialogs`, `menus` y `cards`. Lo que no
  se diga queda de fábrica (`DEFAULT_GLASS_SURFACES`: todo lo que flota con vidrio, las tarjetas sólidas), así que sin la
  opción todo se ve igual. Una superficie apagada se pinta sólida, como con «Reducir transparencia», sin desenfoque ni
  lente: el tema del proyecto le gana sin `!important` ni selectores más pesados. `surfaces: true` sigue siendo «también las
  tarjetas». Un nombre mal escrito truena al armar el tema.
- `surfaceStylesOf(theme, superficie)` y `hasGlassSurface(theme, superficie)`: algo propio del proyecto (un cajón suyo) se
  pinta de vidrio o sólido igual que la superficie del tema.
- `createToolkitTheme({glass: {selectedTab: GLASS_SELECTED_TAB.accent}})`: la pestaña elegida de `Tabs` del color de la marca,
  con el brillo del botón principal y letra blanca, en lugar de la gota del color del papel (que sobre un papel blanco casi
  no se distinguía). Por omisión, la gota.
- `FilterDrawer`: `closePlacement` (`FILTER_DRAWER_CLOSE_PLACEMENT`) pone la × de cerrar al final del encabezado, donde la
  alcanza el pulgar en el teléfono; también cambia el orden para el lector de pantalla y el tabulador. Para toda la app:
  `CalcitaFilterDrawer: {defaultProps: {closePlacement: 'end'}}`. Por omisión, al principio.
- `ServerTable`: `density` (`TABLE_DENSITY`) pide el aire de los renglones: `compact` (36 px), `standard` (52) o
  `comfortable` (67), los del DataGrid. Hasta hoy la compacta iba fija por dentro y solo se podía cambiar con un alto fijo
  (`getRowHeight`, que recorta los renglones de dos líneas) o con CSS en cada pantalla. Para toda la app:
  `CalcitaServerTable: {defaultProps: {density: 'standard'}}`. Por omisión, la compacta, como siempre; un nombre que no
  existe se queda en la compacta y avisa una vez.
- Ejemplos: el configurador de tema trae un interruptor por superficie y la pestaña elegida (toda la app cambia al picarlos y
  el código exportado los lleva), y el tema de los ejemplos pone la × del cajón de filtros a la derecha. En Hecho en Calcita,
  «La tabla de servidor» trae el aire de los renglones con las tres densidades para probarlas.

### Arreglado

- `ServerTable` con `showGoToPage`: «Página N de M» se ve igual que «Filas por página», que va a su lado. Con vidrio
  llevaba el botón cuadrado de color del «combo box», hecho para los campos en cápsula, y en ese campo chico se veía fuera
  de lugar; ahora lleva la flechita ⌃⌄ de las listas para elegir, sin raya, con la misma letra y color que la paginación de
  MUI (el número en 14 px, y en 16 con el dedo para que el iPhone no haga zoom). Sigue siendo el mismo buscador: se teclea,
  se filtra y abre igual de rápido con miles de páginas.
- `ServerTable`: si «Página N de M» y la paginación no caben juntos, el primero se baja a su propia línea. Antes la
  paginación se encogía, cortaba «Filas por página» y aparecía una barra para deslizarla de lado.
- `AppLayout`: la rayita de «cargando la pantalla» (`isNavigating`, mientras baja la pantalla siguiente) va hasta arriba de
  la página, de orilla a orilla, encima de todo y del color de la marca. Antes iba en la orilla de abajo de la barra: con
  cápsulas casi no se veía y en el teléfono, donde esa barra va escondida, no salía.

## [0.60.1] - 2026-11-07

### Arreglado

- Cada parte de una pieza escribe su clase fija en el HTML, con el nombre de la pieza y el de la parte, como las de MUI:
  `CalcitaRecordCard-titles`, `CalcitaAccountMenu-settings`. Antes solo salía la clase `css-…`, que cambia en cada versión,
  y desde CSS no se le podía atinar a una parte: `:has([class*="CalcitaAccountMenu-settings"])` nunca coincidía. La clase que
  pase la pantalla (`className` o `slotProps`) se suma. Una parte cambiada por `slots` es del proyecto y no la recibe.
- Un `Drawer` de MUI que se abre encima (`variant="temporary"`) ya no queda debajo de la barra de `AppLayout`: la barra va
  en `zIndex.drawer + 1` (encima del menú lateral) y el cajón salía en `drawer`, un punto abajo. Ahora va en `drawer + 2`,
  todavía debajo de los diálogos, para que una confirmación abierta desde el cajón salga por delante. También arregla el
  cajón del menú en el teléfono sin vidrio: la barra le tapaba el logo. El cajón de filtros no cambia (ya iba en `modal`).

## [0.60.0] - 2026-11-07

### Agregado

- `useActiveMenuPath(path)`: una pantalla dice a qué entrada del menú pertenece cuando su dirección no lo dice (un detalle o
  un comprobante que vive en otra raíz que su lista, o que solo se distingue por un número del negocio). El menú lateral,
  el de arriba, la barra de pestañas del teléfono y las migas de `PageHeading` marcan esa entrada; al salir de la pantalla
  se vuelve a marcar por la dirección. Sin la línea, todo igual. `activeMenuItemOf` y `menuBreadcrumbsOf` reciben la
  dirección declarada como tercer dato (opcional) y `useAppMenu()` la entrega en `declaredPath`.
- `DateTimeInput` y `FormDateTimeField`: la nota de abajo (`helperText`) puede ser un elemento con su propio estilo (una
  advertencia en rojo) y el nombre de la zona horaria se queda a su lado, sin teñirse. Antes se juntaba como texto y salía
  «[object Object] · Hora estándar central». Con texto, igual que siempre. En `DateInput`, `TimeInput` y `MonthInput` ya
  funcionaba; ahora sus tipos lo dicen.
- `ActionsMenu`: el botón «⋯» es una parte del tema (`CalcitaActionsMenu`, parte `button`), para darle otro tamaño sin tocar
  las pantallas; por ejemplo, 44 px con el dedo: `button: {'@media (pointer: coarse)': {minWidth: 44, minHeight: 44}}`.
  Vale para el mismo menú en `RecordCard`, el tablero, la bandeja y las columnas de acciones. Por omisión, igual (30 px).
- README: la PWA del generador va sin service worker a propósito (instala en Chrome y Edge con el manifiesto y los íconos).

## [0.59.2] - 2026-11-07

### Arreglado

- `AppLayout` en el teléfono: la barra de pestañas de abajo ya no se sale de la pantalla con nombres largos («Administración
  de clientes»). No se encogía por debajo de lo que miden sus nombres: crecía hasta su tope, contaba más pestañas de las que
  caben y, centrada, se salía por los dos lados (también al angostar la ventana en escritorio). Ahora se queda adentro y
  cada nombre largo se corta con «…». Un proyecto que lo arregló en su tema (`CalcitaMobileTabBar`, parte `bar`,
  `minWidth: 0`) ya puede quitar ese ajuste.
- `Tag` con ícono: el ícono toma el color de su letra. En una etiqueta sin color MUI le ponía un gris fijo de la paleta, y
  con la letra teñida desde `sx` o con una paleta de oscuro cuyos grises van al revés, el ícono casi no se veía. Un ícono que
  trae su propio color (`<CheckIcon color="success" />`) se respeta.

## [0.59.1] - 2026-11-07

### Arreglado

- `SortableTable`: lo que oye quien usa lector de pantalla al mover un renglón dice qué renglón, de qué lugar salió y a cuál
  va («pasó de la posición 2 a la 3 de 4»), al arrastrar con el teclado, al soltar y con «Subir» o «Bajar»; antes solo
  decía el lugar nuevo. Al regresarlo a su lugar mientras se arrastra dice «está otra vez en su lugar» (texto nuevo
  `movingBack`). Los textos propios de un proyecto siguen funcionando: `{{position}}` sigue siendo el lugar nuevo y el de
  antes llega en `{{fromPosition}}`.

## [0.59.0] - 2026-11-06

### Agregado

- `SortableTable` (y `FormSortableField`) trae «Subir» y «Bajar» en cada renglón, para mover sin arrastrar: la regla de
  accesibilidad lo pide (WCAG 2.5.7). Cada clic mueve el renglón un lugar y guarda igual que soltarlo (en un formulario o al
  soltar, con su regreso si el servidor dice que no). El primero no sube y el último no baja; el foco se queda en el botón
  aunque el renglón cambie de lugar (o pasa al de enfrente si llegó a la orilla) y el lector de pantalla dice en qué
  posición quedó. Salen por omisión; `moveButtons={false}` los quita. Partes nuevas en el tema: `moveCell` y `moveButton`.

## [0.58.0] - 2026-11-06

### Agregado

- Puerta nueva `/sortable` (pide `@hello-pangea/dnd`, la misma del tablero kanban): `SortableTable`, una tabla chica donde
  el orden de los renglones es el dato. Se arrastran con el ratón, el dedo o el teclado (espacio, flechas, espacio) y la
  columna «Orden» se renumera 1..n; el que flota conserva el ancho de sus columnas. Si `onReorder` regresa una promesa, se
  guarda al soltar: el orden nuevo se ve al instante, no se mueve otro mientras se guarda y, si truena, el renglón regresa a
  su lugar y el lector de pantalla lo anuncia. Sin promesa, la pantalla pone los renglones nuevos.
- `FormSortableField` (formik): el valor del campo es la lista en su orden. Al soltar, el formulario queda cambiado; el error
  de la lista (una regla de yup o el 422 del servidor) sale abajo de la tabla. Con react-hook-form, `SortableTable` va en un
  `Controller`.
- `moveRow(rows, desde, hasta)` para mover sin arrastrar. Los renglones conservan su tipo en TypeScript.
- Ejemplos: en Sucursales, la pestaña «Ruta de reparto» (el orden en que el camión visita las sucursales abiertas; el
  servidor de mentira pide que la primera esté en la ciudad de la bodega); en Hecho en Calcita, la página «Listas que se
  ordenan» con guardar al soltar (un pedido que ya salió regresa a su lugar) y la ruta en un formulario.

## [0.57.0] - 2026-11-06

### Agregado

- `FilterDrawer`: el campo de fecha se cambia por el calendario de la app (`slots={{dateInput: DateInput}}`, o una vez en el
  tema para todas las listas). Por omisión sigue el del navegador, sin pedir MUI X. El campo recibe lo mismo que `DateInput`
  (name, label, value, onChange, error, helperText, minDate, maxDate).
- Un `dateRange` se acota con `minDate`, `maxDate`, `disablePast` y `disableFuture` (hoy en la zona del producto): el
  calendario no deja escoger fuera y cada extremo acota al otro. Una fecha tecleada fuera de los topes se dice en su campo
  («No puede ser después del 6 nov 2026.») y no deja buscar, igual que un rango al revés. Nada se borra solo.
- Un `custom` con `keys` es un rango propio en un solo campo: guarda en sus dos llaves, cuenta como un filtro, da sus dos
  chips y, con `isBackwards(from, to)`, no deja buscar al revés. `render` recibe además sus `keys` y lo que esté mal en cada
  una (`errors`), ya dicho. Un `custom` sin `keys`, igual que antes.
- `stackPairsBelow`: si el cajón mide menos que eso, cada par («desde» y «hasta», operador y número) va uno arriba del otro
  (también en el teléfono). Sin la opción, lado a lado como antes. `ServerTableFilterDrawer` la pasa, y `drawerProps` lleva lo
  demás del cajón (sus `slots`, `slotProps`…).
- Ejemplos: en Pedidos, el cajón con el calendario de la app, la fecha del pedido sin días en el futuro, la «Hora de compra»
  como rango propio (el servidor filtra por la hora de la tienda) y los pares apilados en el teléfono; en Hecho en Calcita,
  la demo del cajón con topes, un periodo propio de dos meses y sus filas en «Cómo se extiende».

### Corregido

- Una parte que la pantalla cambia por la suya (`slots`) ya no recibe el acomodo de Calcita cuando la parte es un `Stack`
  (`spacing`, `direction`): un `Box` o un `div` lo pintaba como atributo del HTML y React avisaba en la consola. Valía para las
  92 partes de ese tipo en 52 piezas (el cuerpo del cajón de filtros entre ellas). Lo que se le pase en `slotProps` sí le
  llega. OJO: quien cambió una parte por un `Stack` propio y se apoyaba en esa separación tiene que ponerla él.
- Los campos fuera de una `FormSection` (el cajón de filtros, una ventana) leen las variables `--calcita-field-*` como los de
  `FormSection`: el color que el tema del proyecto les pone en oscuro ya les llega. Sin la variable, los mismos tonos de antes.
- Minimalista: las fechas y horas de `/date-pickers` salían transparentes y con la raya de MUI; ahora llevan el mismo relleno
  que los demás campos, sin raya y con el aro de color al escribir.

## [0.56.0] - 2026-11-05

### Agregado

- El panel de descargas dice en qué archivo va un lote: la `request` de `startDownload` recibe `onLabelChange(label)` junto a
  `signal` y `onDownloadProgress`, y el renglón cambia su nombre mientras baja («3 de 11: contrato.pdf») en lugar de agregar
  otro. Una descarga que ya terminó no cambia aunque llegue un aviso tarde. Quien no lo llame, igual que antes.
- `AppLayout`: `menuLabelOverflow` para un nombre del menú que no cabe en su renglón. `MENU_LABEL_OVERFLOW.wrap` lo baja a un
  segundo renglón y se lee completo, en el menú lateral, el cajón del teléfono y «Más» (solo con el menú abierto: encogido
  no se ve). Por omisión `MENU_LABEL_OVERFLOW.ellipsis`, cortado con «…» como antes. También desde el tema
  (`CalcitaAppLayout` o `CalcitaSideMenuEntry` con `labelOverflow`).
- Ejemplos: en Reportes, «Bajar la bitácora mes por mes» (el servidor da un mes por petición; el panel lo enseña como una
  sola descarga que dice en qué mes va y lo guarda en un solo CSV); el menú de los ejemplos ya baja de renglón los nombres
  largos; en Hecho en Calcita, el lote de cinco en Descargas y la opción del menú en Marco y menú.

### Corregido

- El README decía que los campos de una `FormSection` tenían que ir directo, sin Grid ni Stack en medio. Ya no es así: cada
  renglón dibuja su propia línea y pueden ir dentro de lo que la pantalla necesite.

## [0.55.0] - 2026-11-04

### Agregado

- Un paso que todavía no se puede dejar: `nextDisabledReason` en `WizardLayout` y `steps[].nextDisabledReason` en los dos
  `FormWizard` (formik y react-hook-form), con el motivo ya traducido. «Siguiente» se ve apagado, no avanza y el motivo sale
  en un aviso al pasar el cursor o al llegar con Tab (el botón se sigue alcanzando con el teclado); en el teléfono va escrito
  arriba de los botones (parte `nextReason` en el tema). En los `FormWizard` también se apaga «Enviar» en el último paso y,
  con `stepSelection` `checked`, no se salta a un paso de adelante. Sin la opción, como antes.
- `FormSection`: `labelWidth` para lo ancho de la columna de las etiquetas en esa sección: `FORM_LABEL_WIDTH.auto` (el nombre
  se lleva lo que sobre y el campo lo que ocupa: una lista de documentos con su cargador), un ancho de CSS o un número en px.
  Por omisión el 38 % hasta 200 px, como antes; en el teléfono, `auto` va mejor junto con `topOnPhone`. Y `sx`, como las
  demás piezas (antes avisaba que no lo conocía).
- `api.download` acepta `method` y `body`: un archivo que el servidor arma con datos de la pantalla va con POST sin perder el
  avance, el nombre del Content-Disposition ni la revisión del Excel cortado. Por omisión GET, como antes.
- Ejemplos: en Formularios «14. Un expediente: no avanza sin sus documentos»; en la API, la plantilla que se descarga con POST;
  en la solicitud de crédito, el paso «Documentos» no avanza sin los obligatorios y sus nombres largos caben en su renglón.

## [0.54.0] - 2026-11-04

### Agregado

- Subir por trozos con la zona de `/filepond`: `chunkUploads`, `chunkForce`, `chunkSize` (en bytes o `'1 MB'`) y
  `chunkRetryDelays`, con los nombres de FilePond. Con `createPondServer` cada archivo sube con el protocolo de trozos de
  FilePond (el folio con un POST, cada trozo en su PATCH a `patchUrl` + folio, uno detrás de otro, y retomar con un HEAD),
  así que un backend que ya recibía trozos de FilePond no cambia. La barra es honesta: cuenta lo que el servidor ya guardó,
  no dice 100 % hasta que guardó el último trozo y nunca regresa. Un trozo sin respuesta o con 5xx se reintenta; un 4xx se
  enseña en seguida. Sin las opciones nuevas, la zona sube igual que antes.
- `createPondServer`: `patchUrl`, `toProblem` (el error de un backend que no contesta RFC 9457, como en `createApiClient`) y
  `sendRequest` (por dónde viaja cada petición; por omisión `uploadWithProgress`).
- `FileDropzone` de `/filepond`: `pondProps` pasa cualquier otra opción de FilePond (`maxParallelUploads`, sus eventos…). Lo que
  la zona ya maneja gana, y sus eventos corren después de los de la zona.
- El cargador mini por trozos: `createChunkedUpload` arma la función `upload` de `FileUploadInput` y `FormFileUploadField` con el
  mismo protocolo y sus estados de siempre («Procesando» mientras el servidor guarda el último trozo); al renglón llega el folio.
- `uploadWithProgress` acepta `method` (el PATCH de un trozo, el HEAD de retomar); por omisión POST, como antes.
- Ejemplos: en Subir archivos «9. Por trozos, con FilePond» y «10. Por trozos, en el cargador mini»; en la app de ejemplo, «Un
  respaldo grande, por trozos» con su servidor de mentira (medio segundo por trozo, un trozo que falla una vez y el tope de
  20 MB) y lo que va recibiendo.

### Arreglado

- `uploadWithProgress` tronaba con una respuesta sin cuerpo (204, 205, 304), aunque la subida hubiera salido bien.
- `uploadWithProgress` ya no pasa a la pantalla un aviso de avance que llega después de cancelar.

## [0.53.0] - 2026-11-03

### Agregado

- Lo obligatorio, a la vista: `required` pone un asterisco en la etiqueta en los 17 campos de la casa (antes no salía en
  ninguno, y 16 avisaban en la consola que no conocían la opción). El asterisco va en el estilo de la etiqueta: su texto no
  cambia (las pruebas que buscan el campo por su etiqueta lo siguen encontrando) y el lector de pantalla no lo lee; el campo
  lo dice con `required` o, donde el navegador no sabe revisarlo, con `aria-required`. Se cambia desde el tema
  (`'&[data-required]::after'` de la etiqueta) o con el texto `common.form.requiredMark`.
- `ToolkitProvider requiredFromSchema`: los campos de formik leen del esquema de yup qué es obligatorio (también con `.when`
  y con una lista `.min(1)`); lo que la pantalla diga con `required` gana. Por omisión no. El `Formik` de
  `@stackcraftmx/calcita/forms` comparte el esquema con los campos (formik no lo hace); con el de `'formik'`,
  `FormSchemaProvider`. La regla sin React: `isRequiredInSchema`.
- `FormSection labelPlacement` (`FORM_LABEL_PLACEMENT.topOnPhone`): en el teléfono la etiqueta sube arriba del campo; por
  omisión `side`, como antes.
- `DateInput`, `DateTimeInput`, `TimeInput` y `MonthInput`: `format` con nombre (`'DD/MMM/YYYY'` enseña «16/jul/2029»), también
  desde el tema.
- `FormWizard` (formik y react-hook-form) y `WizardLayout`: `hideBackOnFirstStep` no pinta «Anterior» en el primer paso; por
  omisión sale apagado, como antes.
- `Toaster` acepta lo de sonner (`position` con `TOASTER_POSITION`, `duration`, `visibleToasts`, `offset`, `toastOptions`…);
  sin nada, abajo a la izquierda como antes.
- Ejemplos: en Formularios «12. Lo obligatorio, a la vista» y «13. En el teléfono, la etiqueta arriba»; en Fechas «9. El formato
  a su gusto y lo obligatorio»; en Confirmar y avisar «3. Dónde salen los avisos». En la app de ejemplo, los formularios de
  formik con su asterisco desde el esquema, el alta de cliente con la etiqueta arriba en el teléfono y la fecha con el mes en
  letras, y la solicitud de crédito sin «Anterior» en el primer paso.

### Arreglado

- Los campos de formik y de react-hook-form (los 29) pisaban el `onChange` y el `onBlur` que les pasaba la pantalla: el del
  formulario iba después y el de la pantalla nunca corría. Ahora corren los dos, primero el del formulario y luego el de la
  pantalla con el valor nuevo; los tipos ya los aceptan.

## [0.52.1] - 2026-11-03

### Arreglado

- `DateInput`, `DateTimeInput`, `TimeInput` y `MonthInput`: el `format` (y en fecha con hora y en hora, el `ampm`) que la
  pantalla pasa en `pickerProps` se perdía, porque el de la casa iba después y lo pisaba sin avisar. Ahora gana el de la
  pantalla (`pickerProps={{format: 'DD/MMM/YYYY'}}` enseña «16/jul/2029»); sin él, igual que antes.
- README: qué instalar para cada entrada aparte (las fechas piden `@mui/x-date-pickers` y `dayjs`) y que al subir de versión
  basta con volver a prender el servidor de Vite (no hace falta borrar `node_modules/.vite`).

## [0.52.0] - 2026-11-03

### Agregado

- `FormWizard` (formik y react-hook-form) para editar un registro por pasos: `initialStepKey` abre en el paso que diga el
  servidor (una llave que no existe abre el primero y lo avisa en la consola), `orientation` (`WIZARD_ORIENTATION.vertical`:
  un paso debajo del otro, con los campos y los botones dentro del paso abierto), `stepSelection`
  (`WIZARD_STEP_SELECTION.free`: el título de otro paso se pulsa y salta directo; `.checked`: solo si el paso abierto no
  tiene errores; `.none`, lo de siempre) y `onStepChange(stepKey, index)`. `steps[].completed` pone la palomita cuando los
  títulos se pulsan. Sin estas opciones, igual que antes.
- `WizardLayout`: `orientation` y `onStepSelect` (los títulos se vuelven botones); `skippedKeys` y `onSkip` ya no son
  obligatorios (sin `onSkip` no sale «Omitir este paso»). Las reglas puras salen de la puerta principal: `openingStepOf`,
  `stepSelectionActionOf`, `isStepCompleted`.
- `RecordCard` `footerAlign` (`RECORD_CARD_FOOTER_ALIGN`): el footer y «Ver detalle» juntos a la izquierda (`start`) o a la
  derecha (`end`); por omisión `spaceBetween`, como antes.
- CLI: `calcita check:texts --source resources/js`, para el código fuera de `src/` (un Laravel).
- Ejemplos: «11. Editar por pasos» en Formularios; en la solicitud de crédito, «Corregir la solicitud» la abre del servidor en
  el paso que pide la mesa, en vertical y con los títulos que se pulsan; en Encabezados y tarjetas, una tarjeta con el pie a
  la derecha.

## [0.51.1] - 2026-11-03

### Arreglado

- `calcita check:texts` daba verde sin haber revisado nada: en un proyecto con el código fuera de `src/` contestaba «Revisé
  0 llaves… Todo en su lugar». Ahora sin la carpeta del código o sin ningún archivo de textos sale con problema.
- `calcita check:texts` no leía un archivo de textos que reexporta otro con `@/` (node no conoce el alias) y todas sus llaves
  salían como faltantes: ahora `@/` apunta a la carpeta del código, como en Vite (Node 22.15 o más). Si aun así un archivo
  no se lee, se dice cuál y no se comparan llaves (la lista saldría falsa). Lo reexportado por otro archivo de textos cuenta
  una vez y no como repetido.
- Tipos: `BackButton` y `BarActionButton` declaran `sx` (ya lo pasaban a su botón; el editor lo marcaba como de más).

## [0.51.0] - 2026-11-03

### Agregado

- `slots` y `slotProps` en todas las piezas con nombre en el tema, como en MUI: una parte se cambia por otro componente
  (`slots={{avatar: StoreAvatar}}`) o recibe props de más (`slotProps={{root: {elevation: 3}}}`, también como función),
  con el nombre de la parte de styleOverrides. Desde la pantalla o, para toda la app, desde el tema (`defaultProps`).
  `className`, `style` y `sx` se suman a los de Calcita; una pieza dentro de otra igual no toma los de la de afuera (las
  tarjetas de `ServerTable` sí toman los de su tabla: `withPieceSlots(…, {sharedWithParent: true})`). `TextInput` conserva su
  `slotProps` para el `TextField` de MUI.
- Nombre en el tema (y slots) para 16 piezas que no lo tenían: `CalcitaFieldFrame` (root, label), `CalcitaNumberInput`,
  `CalcitaCatalogInput`, `CalcitaDateInput`, `CalcitaDateTimeInput`, `CalcitaTimeInput`, `CalcitaMonthInput`,
  `CalcitaBackButton`, `CalcitaCopyButton`, `CalcitaSecretField`, `CalcitaHelpButton`, `CalcitaRecordCardSkeleton`,
  `CalcitaServerTableFilterDrawer`, `CalcitaBarActionButton` y `CalcitaSubmitButton` (formik y react-hook-form); con las de
  antes son 130 en el README.
- `piecePart`, `usePieceProps`, `withPieceSlots` y `mergedSlotProps` salen de la puerta principal: una pieza propia del
  proyecto con el mismo mecanismo (nombre en el tema, partes, slots).
- Ejemplos: «4. Cambiar una parte de una pieza» en Tema y vidrio.

## [0.50.0] - 2026-11-03

### Agregado

- `createPathIndex`: el índice de direcciones con nombre. Cada módulo publica las suyas (paths.js, o uris.js para el API) y el
  índice las junta con el glob de Vite; se piden por camino (`pathOf('admin:profile:detail', {groupId, userId, tab})`): lo que
  la ruta pide se sustituye, lo que sobra va como consulta y un nombre que no existe (o una parte que falta) truena diciendo
  qué sí hay. `fillPath` llena una ruta suelta.
- `documentBasePath()`: el prefijo con que el servidor sirvió la página, leído de su `<base href>` (`null` sin `<base>`). Con
  `ASSET_URL=./` una sola compilación sirve detrás de cualquier prefijo que decida el servidor (Laravel, un proxy). El proyecto
  de `calcita new` y los ejemplos ya lo usan para el router y `publicUrlOf`; sin `<base>`, todo sigue igual.
- `combineTexts` en el paquete (antes era una copia en los ejemplos y otra en la plantilla del CLI): junta los textos de cada
  módulo por idioma y namespace, suma los objetos de adentro (`validation.fields` de dos módulos) y truena con un texto
  repetido, diciendo cuál y en qué idioma.
- CLI: `calcita check:texts`, que revisa que cada `t('llave')` escrita tal cual exista en todos los idiomas (con el namespace
  de su archivo o el de la llave; los de Calcita también) y que los idiomas tengan las mismas llaves.
- Proyecto nuevo del CLI: ESLint (`pnpm lint`, con `no-undef` y las reglas de los hooks de React) y `pnpm check:texts`;
  `ASSET_URL=./` para archivos relativos a la página.
- `isPlainLeftClick` suelto (el clic normal, sin Cmd/Ctrl/Shift ni el botón de en medio).
- Ejemplos: «7. Direcciones con nombre y lo que se arma solo» en Marco y menú.

### Cambiado

- Ejemplos y plantilla del CLI: `combineTexts` viene de `@stackcraftmx/calcita` (se borraron sus copias). Un proyecto que ya
  tiene su copia puede quedarse con ella.

## [0.49.0] - 2026-11-03

### Agregado

- `stackedColumn` (`/table`): los datos que se leen de corrido en una celda, uno debajo del otro, los que hagan falta (el
  principal en negritas, los demás en gris). Cada dato va solo, si el encabezado de la columna ya dice qué son, o con su
  etiqueta arriba y una nota corta (`{label, value, note}`) si el encabezado nombra al grupo. Un dato vacío no se pinta,
  salvo el principal o uno con etiqueta, que enseñan «—» (texto `table.cells.empty`). Con una columna así la tabla pone los
  renglones a su alto sola. `StackedCell` es la misma celda para un `renderCell` propio. Pieza del tema `CalcitaStackedCell`
  (root, line, label, valueRow, primary, secondary, note).
- `statusColumn`: el estatus desde su diccionario (StatusChip), con filtro de facetas (o sin él, `filter: false`) y, con `t`,
  el ancho de su etiqueta más larga medido en el idioma de la pantalla (`statusColumnWidthOf`, `textWidthOf`).
- `actionsColumn`: el menú «⋯» de cada renglón en su columna, de ancho fijo (`ACTIONS_COLUMN_FIELD` para dejarla fija;
  `DETAIL_COLUMN_FIELD` es el de `detailColumn`).
- `ServerTable` con `renderCard`: la misma lista en tarjetas, con la misma búsqueda, filtros, orden y páginas; un botón
  (tabla o tarjetas) cambia de vista y con `prefix` la vista va en la dirección, reemplazando el historial. `view`,
  `defaultView`, `onViewChange`, `showViewToggle` y `cardSkeleton`. Partes del tema `cards`, `cardsPagination` y
  `viewToggle`. Sueltos: `TableCardsView`, `TableViewToggle`, `useTableView` y `TABLE_VIEW`.
- Ejemplos: «4. Columnas listas y la vista de tarjetas» en Tabla de servidor (una lista de clientes) y Pedidos con su vista de
  tarjetas dentro de la tabla: cambiar de vista ya no pierde lo filtrado (antes las tarjetas iban aparte y sin filtros).

## [0.48.0] - 2026-11-03

### Agregado

- `ActionsMenu`: renglones con `to` (y `replace`), una pantalla de la app con la navegación del proyecto: el clic normal no
  recarga la app y Cmd/Ctrl+clic o el botón de en medio la abren en otra pestaña. `onClick` recibe el evento del clic.
- `RouteTabs`: `replace`. Con `mode="query"` (`?tab=`) las pestañas reemplazan la entrada del historial por omisión: son
  vistas de la misma ficha y «atrás» (y el `BackButton`) salen de ella en vez de pasear por las pestañas. Las de ruta siguen
  dejando su paso.
- La navegación del navegador y la de `#` saben reemplazar: `navigate(destino, {replace: true})` y `<Link replace>` (con
  Cmd/Ctrl+clic siguen abriendo otra pestaña). `isPlainLeftClick` dice si un clic es el normal.
- `ServerTable`: `fixedColumn` acepta una lista (`['actions', 'company']`): cada columna se pega donde termina la anterior y la
  raya va solo en la última. Las que no son la última llevan su `width`; si no, avisa en la consola una vez.
- Textos que no existen: la pantalla sigue enseñando la llave, y ahora Calcita avisa en la consola una vez por idioma y llave
  (el nivel lo pone `setLogLevel`). Con `onMissingText` en `ToolkitProvider` se le avisa al proyecto (Sentry, una prueba). Un
  texto pedido con `defaultValue` es opcional y no avisa.
- `MarkedText`: un texto traducido con palabras resaltadas en una sola llave (`<highlight>…</highlight>`), como `<Trans>` de
  react-i18next sin i18next. No pinta HTML: solo las marcas que se nombran. `parseMarkedText` es la lectura sin React.
- Mensajes de error propios sin tocar el esquema: cada mensaje de `buildYupLocale()` lleva su regla y su campo, y el texto sale
  del primero que exista: el de la pantalla (`messages` en cualquier campo de la casa), el de los textos del proyecto para ese
  campo (`validation.fields.<campo>.<regla>`) o el general. `{{label}}` en los textos dice el nombre del campo.
- Mensajes de un sistema que ya existe: Calcita entiende `{key}`, `{msg}` (el `setLocale` de muchos sistemas con i18next),
  `{message}`, el error entero de react-hook-form y un texto; para otra forma, `readValidationMessage` en `ToolkitProvider`.
  Una forma desconocida ya no se pinta «[object Object]»: sale el mensaje general y se avisa. `useValidationText` para un
  campo propio; `ruleMessageOf`, `normalizedValidationMessage` y `fieldKeyOf` sueltos.
- Reglas: `sameAsFieldRule` (confirmar una contraseña, una CLABE, un correo) y `percentRule` en `/forms` y `/react-hook-form`;
  `postalCodeRule` e `isValidPostalCode` en `/mexico`.
- Ejemplos: «10. Mensajes de error propios» en Formularios, «6. Una palabra resaltada» en Traducciones, dos columnas fijas en
  la tabla de Hecho en Calcita, «Abrir el pedido» con destino en las tarjetas de Pedidos, «Confirme la CLABE» en la solicitud
  de crédito (con su mensaje propio y revisada por el servidor), el descuento entre 0 y 100 % en las condiciones del cliente y
  el inicio con su palabra resaltada.

### Arreglado

- `SelectInput` de una sola opción con un valor que es número (un recordatorio de 60 minutos) tumbaba la pantalla: el cálculo
  de «Elegir todos» corría también sin `multiple`.
- `MaskedInput` no dejaba pasar `messages` al campo de texto.
- Ejemplos: la paginación de las tarjetas de Pedidos ponía la llave como nombre de los «…» (lo encontró el aviso nuevo).

### Cambiado

- Las reglas de `/mexico` (`rfcRule`, `curpRule`, `clabeRule`) traen en su mensaje el nombre de la regla (`rule`), además de
  `key`: la forma de antes sigue igual.

## [0.47.1] - 2026-11-03

### Arreglado

- `ServerTable` en renglones altos: el DataGrid le da a cada celda una altura de línea igual al alto del renglón, y todo
  texto que no trajera la suya quedaba a media celda o hasta abajo (con renglones de 100 px el primer dato bajaba 42 px y el
  segundo se salía de la celda y no se veía). Las celdas ya se centran con flex: la altura de línea vuelve a la del texto.
  En las tablas de siempre no cambia nada a la vista (medido píxel por píxel en Pedidos: solo el punto del estatus, 1 px).
- `ServerTable` con `gridSx`: se combinaba DENTRO del objeto de estilos de la tabla y una llave igual reemplazaba la de la
  tabla entera (pasar `'& .MuiDataGrid-cell': {alignItems: 'flex-start'}` borraba el `display: flex` sin avisar). Ahora va
  después y se combina regla por regla; también el `sx` que llegue en `gridProps`.
- `ServerTable` con `getRowHeight` que regresa `'auto'`: la tabla lo contaba con el alto de siempre y cortaba los renglones
  de abajo. Ahora se mide sola (`autoHeight` del DataGrid); con `maxGridHeight` cuenta cada renglón con el
  `getEstimatedRowHeight` que llegue en `gridProps`.
- La misma trampa del `sx` en `RecordCard`, `RecordCardSkeleton`, `RouteTabs`, `CheckboxGroupInput`, `TransferListInput`,
  `RepeatingFields`, `FileInput`, `FileUploadInput`, `AttachmentsInput`, `ImageInput`, `FileDropzone` y el chip de archivo:
  el `sx` de la pantalla ahora va después del tema del proyecto y se combina regla por regla.

### Agregado

- `sxListOf(sx)`: el `sx` de la pantalla como lista, para ponerlo después del estilo propio sin perder llaves
  (`sx={[{p: 2}, ...sxListOf(sx)]}`).

## [0.47.0] - 2026-11-02

### Agregado

- `RecordCard`: la tarjeta de un registro. Encabezado con avatar (iniciales), folio, título y subtítulo, estatus e
  insignias, botón para abrirlo (`onOpen`) y menú «⋯»; grupos de datos (`groups`, o `content` libre) lado a lado en
  escritorio y uno debajo de otro en el teléfono; dato principal grande (`highlight`); `trailing` para lo que va al final
  del cuerpo y `columns` para fijar el ancho de cada columna (el orden es el que se da: sirve para un orden obligatorio);
  `footer`, `details` que se despliega (`onDetailsToggle`), `header` propio y `children`. Pieza del tema `CalcitaRecordCard`.
- `RecordCardSkeleton`: su esqueleto con la misma forma.
- `ActionsMenu`: submenús (`children`) que se abren dentro del mismo menú con «Regresar» (también con → y ←), títulos de
  sección y separadores (`ACTIONS_MENU_ROW`), ligas (`href`, `download`), explicación por renglón (`description`) y renglones
  propios (`render`). Lo de antes sigue igual.
- Ejemplos: Pedidos con pestañas «Tabla / Tarjetas» (`?view=cards`), cada pedido en su tarjeta con su seguimiento y un menú
  con submenús; «3. Tarjetas de registro» en Encabezados y tarjetas, con un ejemplo de orden fijo.

## [0.46.0] - 2026-11-02

### Agregado

- `FilterDrawer`: la búsqueda en cajón, un panel que sale de un lado (`anchor`, `width`, `title`) con los campos que filtran
  una lista, declarados una vez (`FILTER_FIELD_KIND`: text, select, multiSelect, catalog, checkboxes, numberRange, dateRange,
  comparison y custom). Trabaja sobre un borrador: la lista no se mueve hasta «Buscar»; «Limpiar» vacía el cajón y un rango
  al revés no deja buscar. En el teléfono ocupa todo el ancho. Pieza del tema `CalcitaFilterDrawer`.
- `ServerTableFilterDrawer` (`/table`): el botón «Filtros (N)» con su cajón, conectado a los filtros de la tabla (en la
  dirección, con sus chips). `filterDrawerDefaultsOf`, `filterDrawerKindsOf` y `filterDrawerChipsOf` arman lo que la tabla
  necesita; `comparisonOf` y `comparisonTextOf` leen y escriben un monto con operador (`gte:500`).
- `useTableFilter()` también da `setFilters` (varios filtros en una sola consulta).
- Ejemplos: «3. Búsqueda en cajón» en Tabla de servidor (saliendo de la izquierda) y Pedidos con su botón «Filtros», piezas
  desde y hasta y el total con operador (el servidor de mentira compara con Money).

## [0.45.0] - 2026-11-02

### Agregado

- `HelpCarouselDialog`: la ayuda en carrusel, pasos con imagen o ilustración, título y texto; se avanza con «Siguiente», los
  puntos, las flechas del teclado o deslizando con el dedo; «Listo» en el último; casilla «No volver a mostrar»; sin
  animación con «reducir movimiento». Avisa `onClose(reason, {dontShowAgain})` (`HELP_CLOSE_REASON`) y `onStepChange`.
  Pieza del tema `CalcitaHelpCarouselDialog`.
- `useHelpCarousel({helpKey, version, autoOpen, seen})`: la abre sola la primera vez y por versión; terminarla la recuerda,
  cerrarla antes solo con «No volver a mostrar»; `seen` para lo que ya sabe el servidor del proyecto.
- `HelpButton`: el «?» que vuelve a abrir la ayuda.
- Ejemplos: «6. Ayuda en carrusel» en Marco y menú; Tareas la enseña sola la primera vez, con su «?» en el encabezado.

## [0.44.0] - 2026-11-02

### Agregado

- `RouteTabs`: pestañas donde cada una es una dirección (se comparte la liga, «atrás» regresa a la anterior, se abre en
  otra pestaña del navegador). Por ruta (`tabs[].to`, `exact`) o dentro de una pantalla en la consulta (`mode="query"`,
  `paramName`), con ícono, conteo (`badge`), permiso (`access`, con la regla de ToolkitProvider), apagada u oculta, y
  `onChange`. `useActiveRouteTab` dice cuál está activa para pintar su panel. Usa la navegación conectada (react-router,
  Next o la del navegador). Pieza del tema `CalcitaRouteTabs`.
- Ejemplos: «5. Pestañas por ruta» en Marco y menú; las pestañas de Formularios ya son `RouteTabs`.

## [0.43.0] - 2026-11-02

### Agregado

- `IconBadge`: la insignia, un ícono y un texto corto con el color de lo que significan; con borde, tenue o sin caja
  (`ICON_BADGE_VARIANT`), en dos tamaños, con su explicación al pasar el cursor. Desde un diccionario (`dictionary` y
  `value`) saca texto, explicación, color e ícono. El texto se lee en claro y en oscuro (medido: 5.3 : 1 o más). Pieza del
  tema `CalcitaIconBadge` y clases fijas `ICON_BADGE_CLASSES`.
- `dictionaryEntryOf` acepta `{icon}`: el ícono con que se pinta la entrada en una insignia.
- Ejemplos: «3. Insignias» en Diccionarios de Hecho en Calcita; el detalle de pedido con la forma de pago y el segundo
  intento de entrega como insignias.

### Cambiado

- Los comentarios, los textos y los ejemplos de la cuenta regresiva, «publicar con anticipación» y la lista de
  transferencia usan casos neutros (unas inscripciones, una promoción, quién puede ver un reporte).

## [0.42.0] - 2026-11-02

### Agregado

- `CheckboxGroupInput` y `FormCheckboxGroupField` (formik y react-hook-form): pocas opciones a la vista con su casilla y su
  explicación, en columna o en renglón (`row`), con «Elegir todos» (`selectAll`). Pieza del tema `CalcitaCheckboxGroupInput`.
- `TransferListInput` y `FormTransferListField`: dos columnas, «Disponibles» y «Elegidos», con buscador en cada una,
  «marcar los que se ven», pasar los marcados, pasar todos y doble clic para pasar uno; en el teléfono una debajo de otra.
  Pieza del tema `CalcitaTransferListInput`.
- `SelectInput` con `multiple`: `selectAll` («Elegir todos» con su casilla a medias) y `checkboxes` (una casilla por opción
  en lugar de la palomita); `options[].disabled`.
- `CatalogInput` con `multiple`: `selectAll` (con algo buscado, «Elegir los N que coinciden», y lo buscado se queda para
  seguir eligiendo), `checkboxes` y `limitTags` («+3 más» con el campo sin foco).
- `selectAllStateOf`: la regla de «todos» sin React.
- Ejemplos: secciones 8 y 9 en Formularios de Hecho en Calcita; el alta de cliente con «Elegir todos» en días y estados; en
  «Condiciones del cliente», los avisos de cobranza (casillas) y las sucursales donde puede comprar (transferencia), con el
  servidor de mentira que revisa que cada sucursal del reparto esté entre ellas.

## [0.41.1] - 2026-11-02

### Arreglado

- `NumberInput` (y `FormNumberField`): al entrar con Tab a un monto que llegó sin decimales («50000», que se pinta
  «50,000.00»), lo tecleado se pegaba al final en lugar de reemplazar (salía 50,000,100,000). Al entrar el texto cambia y el
  navegador perdía la selección; ahora, si estaba todo seleccionado, se vuelve a seleccionar. Con un clic no cambia nada.

## [0.41.0] - 2026-11-02

### Agregado

- `FormRepeatingFields` (formik y react-hook-form) y la vista `RepeatingFields`: renglones de campos que se repiten, con su
  número, «Quitar» y «Agregar»; `minRows` (con el mínimo, «Limpiar») y `maxRows`; quitar lo decide la pantalla
  (`removeBlockedReason` con su motivo, `confirmRemove` para lo guardado); el renglón con error en rojo; campos lado a lado
  en escritorio (`columns`) y uno debajo de otro en el teléfono; `rowLabelOf`, `rowActionsOf`, `footer`, `onAdd`,
  `onRemove`. Llaves estables por renglón (`useRowKeys`). Pieza del tema `CalcitaRepeatingFields`.
- Reglas de listas para yup: `uniqueInListRule` (sin repetidos), `orderedInListRule` (en orden, dice entre cuáles va) y
  `listTotalAtMostRule` con `listTotalOf` (la suma con Money contra un tope de otro campo), en `/forms` y
  `/react-hook-form`.
- `/react-hook-form` también pasa `useWatch` y `useFieldArray`.
- Ejemplos: secciones 6 y 7 en Formularios de Hecho en Calcita y la pantalla «Condiciones del cliente» (reparto del crédito
  por sucursal, descuentos por volumen y contactos) con su servidor de mentira.

### Cambiado

- `applyServerProblem` (formik y react-hook-form): el error del servidor en un campo de un renglón que el formulario tiene
  (`contacts.2.email`) va a ese renglón; antes se reducía a `email` y, sin ese campo, iba al aviso de arriba. Lo demás no
  cambia (`splitRowFieldErrors`).

## [0.40.0] - 2026-11-02

### Agregado

- `FileUploadInput` y `FormFileUploadField` (formik y react-hook-form): el cargador mini que SUBE en cuanto se elige, para
  listas de documentos. Estado en una etiqueta (Por cargar, Subiendo N %, Procesando, Cargado, No se cargó), «Cargar» que
  ya cargado dice «Sustituir», bajar el subido (`download`), quitar, cancelar a media subida y abajo el avance en palabras
  (lo que va, la velocidad y lo que falta) o el motivo del error. Al formulario llega solo el id que da el servidor
  (`idOf`); una llave por archivo elegido viaja con la subida. Eventos `onStatusChange`, `onUploaded`, `onUploadFailed`,
  `onCancel` y `onRemove`; lo del negocio junto con `actions`. Pieza del tema `CalcitaFileUploadInput`.
- `FILE_UPLOAD_STATUS` y `transferProgressOf` (la velocidad y lo que falta de una subida).
- `uploadWithProgress` y `uploadMachine` también dan los bytes que van (`transfer`), además del porcentaje; quien ya los
  usaba no cambia nada.
- Ejemplos: «4. El cargador mini» en Subir archivos; la solicitud de crédito pide sus documentos en un paso nuevo (el
  servidor de mentira rechaza un PDF que no lo es y revisa que los ids sean de documentos subidos).

## [0.39.0] - 2026-11-02

### Agregado

- `DateTimeInput` con `minimumMinutesFromNow`: «al menos N minutos después de ahora» (publicar con anticipación), con un
  mínimo que se recorre solo con el reloj mientras la pantalla está abierta (`useCurrentMinute`).
- `instantPlusMinutes`, `earliestInstantFromNow` y `latestInstantOf` para armar mínimos (el fin, al menos N minutos después
  del inicio), y las reglas de yup `minutesFromNowRule` y `minutesAfterRule` con sus mensajes en español e inglés.
- Ejemplos: «Publicar con anticipación» en Fechas y horas; posponer correo a mano, al menos 5 minutos después de ahora (el
  servidor de mentira lo vuelve a revisar).

### Cambiado

- `DateTimeInput` y `TimeInput`: los minutos van de uno en uno (MUI X los trae de 5 en 5); `minutesStep` los sigue
  cambiando.

### Arreglado

- Con vidrio, las columnas de horas y minutos heredaban la palomita de los menús: tapaba el número y lo corría. Ahora el
  elegido va como el día elegido del calendario, centrado y sin palomita; en oscuro ya no sale el número negro sobre el
  naranja (también en el minimalista).
- Ejemplo de la cuenta regresiva: las inscripciones cerraban en 8 segundos y al llegar a la sección ya decía «Cerrada»; ahora
  cierra en 2 minutos, con «Cerrar en 10 segundos» para ver el cierre, y la oferta y sus cajas traen segundos.

## [0.38.0] - 2026-11-02

### Agregado

- Puerta nueva `/rich-text` con Tiptap 3: `RichTextEditor` (estilo, negrita, cursiva, subrayado, tachado, listas, cita,
  código, ligas seguras, alineación, quitar el formato, deshacer y rehacer; `maxLength` con contador; `features` para elegir
  los botones; `toolbarActions`, `onEditorReady` y `extensions` para lo demás), `FormRichTextField` (formik) y `RichTextView`
  (enseña el HTML guardado sin dejar pasar `<script>`, `onclick` ni ligas `javascript:`). Viaja HTML; vacío es `''`.
- `linkUrlOf`, `isSafeLinkUrl` y `normalizedHtmlOf`: qué liga se acepta (https, http, mailto, tel) y el texto vacío.
- Ejemplos: página «Texto con formato» en Hecho en Calcita; la descripción de las tareas con el editor.

## [0.37.0] - 2026-11-01

### Agregado

- Puerta nueva `/mexico` (pide `jsrsasign` solo para abrir la llave de la e.firma; se baja hasta que se usa):
  - `isValidRfc` (forma y fecha; el dígito verificador con `{strict: true}`), `isValidCurp`, `isValidClabe`, `rfcKindOf`,
    los cálculos de cada dígito verificador y las reglas de yup `rfcRule`, `curpRule` y `clabeRule`.
  - `readCertificate` y `certificateStatusOf`: el certificado (.cer) de una e.firma o un sello digital leído en el
    navegador (RFC y CURP propios y del representante, nombre, número de certificado, vigencia).
  - `readCfdi` y `readCfdiFile`: la factura electrónica (CFDI 3.3 y 4.0) leída del XML, con los montos en texto.
  - `CfdiSummary`: el resumen de la factura con su folio fiscal, el aviso si es para otro RFC o si no está timbrada.
  - `verifyEfirmaKey`: abre la llave (.key) con su contraseña en el navegador y comprueba que es la del certificado, con el
    motivo de un «no» (`EFIRMA_KEY_PROBLEM`).
  - `EfirmaFields`: el .cer, el .key y la contraseña, con el certificado a la vista y «Revisar la e.firma» en el navegador;
    con `onVerifyKey` la revisión es del proyecto.
- Ejemplos: página «México: claves, e.firma y facturas» en Hecho en Calcita; módulo «Documentos fiscales» (cargar facturas
  de proveedores sin repetir el folio fiscal, la e.firma de la tienda y archivos de ejemplo para probar); la CLABE de la
  solicitud de crédito revisa su dígito verificador en la pantalla y en el servidor.

## [0.36.0] - 2026-11-01

### Agregado

- `MaskedInput` y su `FormMaskedField` (formik y react-hook-form): campo con máscara que enseña los separadores mientras se
  escribe y manda el valor limpio. `INPUT_MASK` con teléfono, código postal, CLABE, tarjeta, RFC, CURP y folio fiscal; una
  propia con `9`, `A`, `X` y `H`. Pegar con otros separadores funciona y escribir en medio no manda el cursor al final.
  `maskedTextOf`, `rawValueOf`, `isMaskComplete` y `maskPatternOf` sin React.
- `Countdown`, `useCountdown`, `countdownPartsOf` y `countdownClockOf`: la cuenta regresiva hasta un momento, con
  `onComplete` (una vez) y lo que dice al llegar a cero; para un lector de pantalla es un temporizador que no anuncia cada
  segundo.
- `PdfViewerDialog`: un PDF en la hoja de lectura de la casa con el visor del navegador, «Abrir en otra pestaña» y
  «Descargar».
- `CookieNotice` y `useCookieConsent`: el aviso de cookies por versión, recordado en el navegador.
- `TermsAcceptanceDialog`: aceptar los términos de una versión antes de seguir, leyendo hasta el final (o con un PDF).
- Ejemplos: «Documentos y avisos legales» en Hecho en Calcita, «Campos con máscara» en Formularios y «Cuenta regresiva» en
  Fechas y horas; la app de ejemplos trae su aviso de cookies (la política en el visor de PDF) y pide los términos nuevos a
  quien aceptó una versión vieja; el teléfono y la CLABE con máscara en el alta de cliente y la solicitud de crédito; la
  cita dice cuánto falta para empezar.

## [0.35.0] - 2026-11-01

### Agregado

- `CopyButton`: si el navegador no deja copiar, lo dice en rojo («No se pudo copiar…») en lugar de fingir que copió, y
  avisa con `onCopyFailed`. `value` puede ser una función (se arma al picar). La confirmación se queda a la vista mientras
  dura y se anuncia a los lectores de pantalla.
- `tableRowTextOf`: un renglón como texto separado por tabuladores, para que al pegarlo en Excel cada dato caiga en su celda.
- CLI: los proyectos nuevos traen pruebas de pantalla (`pnpm test`, Vitest con jsdom y Testing Library). `openScreen` abre la
  app completa en una dirección con el servidor de mentira (y la sesión de la demostración); vienen las del inicio, la de
  entrar y las del módulo de ejemplo, y `make:module` arma la de cada módulo nuevo.
- Ejemplos: «Ir a la página» en la tabla de pedidos y «Copiar el pedido para pegarlo en Excel» en su detalle.

### Corregido

- «Ir a la página» de `ServerTable` llega a todas las páginas: la lista pinta solo las que se ven (react-window) y abre en la
  página actual. Antes se cortaba en 100 y la 101 solo se alcanzaba tecleando.

### Cambiado

- **`/table` pide `react-window`** (2 o más nuevo), para la lista de «Ir a la página». Un proyecto que ya usa la tabla
  agrega `pnpm add react-window`.

## [0.34.0] - 2026-11-01

### Agregado

- `FileInput` y su `FormFileField` (formik y react-hook-form): un archivo del tamaño de un campo, con «Elegir archivo», el
  elegido en su chip con la × y su ayuda o su error abajo; dentro de una `FormSection` es un renglón. Acepta lo ya guardado
  (`{name, size}`) al editar.
- `AttachmentsInput` y su `FormAttachmentsField`: varios archivos como en un correo, con `maxFiles`, `maxTotalSize`,
  `onRemove`, y `showButton={false}` + `pickerRef` para abrir la ventana desde un botón propio. Un archivo con el mismo
  nombre reemplaza al que estaba. La lista conserva el tipo de lo ya guardado.
- `ImageInput` y su `FormImageField`: una foto con su vista previa (sin subirla), en círculo o recuadro (`IMAGE_SHAPE`),
  con `placeholder` para las iniciales.
- `TemplateDownloadButton`: «Descargar la plantilla» con `href` (un archivo fijo) o `request` (su API, por el panel de
  descargas). `template` en `FileDropzone`, `FileInput` y `AttachmentsInput` lo pone junto a su botón.
- `useFilePicker` (para armar un cargador propio), `screenFiles` (qué pasa y qué no, con su motivo: tipo, peso, cuántos y
  cuánto juntos) y `fileAppearanceOf` (el ícono y el color de cada tipo de archivo).
- Ejemplos: secciones 3 a 7 en «Subir archivos» de Hecho en Calcita; la importación de pagos ofrece su plantilla de Excel,
  el alta de cliente pide la constancia fiscal, el correo adjunta con el clip y la sucursal nueva lleva su foto en el globo
  del mapa.

### Cambiado

- `FileDropzone` usa las mismas piezas que los cargadores nuevos (`useFilePicker`, el chip del archivo); se ve y se porta
  igual.

## [0.33.0] - 2026-11-01

### Agregado

- `/date-pickers`: `DateTimeInput` y `FormDateTimeField` (fecha con hora), `TimeInput` y `FormTimeField` (hora del día) y
  `MonthInput` y `FormMonthField` (mes), con los selectores de MUI X. La fecha con hora viaja como instante en UTC
  (`'2026-11-01T18:30:00Z'`; también lee lo que llega con desfase, `'…-06:00'`) y se ve en la zona del proveedor con su
  nombre abajo (`timeZone` la cambia en un solo campo; `showTimeZone` y `timeZoneLabel` lo quitan o lo cambian). La hora
  viaja `'HH:mm'` de 24 horas y el mes `'AAAA-MM'`. La hora se ve de 24 horas o con a. m. y p. m. según `hourCycle`.
- `CALENDAR_MONTH_FORMAT`, `INSTANT_FORMAT`, `TIME_OF_DAY_FORMAT` y `timeZoneNameOf` (el nombre de una zona como lo dice
  una persona).
- `pickerProps` en los cuatro campos (también en `DateInput`): lo demás del selector de MUI X (`shouldDisableDate`,
  `slots`, `localeText`…); su `onClose` también se llama.
- Ejemplos: página «Fechas y horas» en Hecho en Calcita; las citas eligen la hora con `TimeInput`, el correo pospone hasta
  un día y hora con `DateTimeInput`, y el reporte por mes se filtra entre dos meses con `MonthInput`.

## [0.32.2] - 2026-10-19

### Corregido

- `SessionsCard`: cada sesión era un `<li>` dentro del `<li>` de la lista (HTML no válido; React lo marcaba en la consola
  mientras se programa). Ahora el renglón va como `div` dentro de su `<li>`.

## [0.32.1] - 2026-10-19

### Corregido

- `TextInput` respeta lo que la pantalla pasa en `slotProps` (por ejemplo `htmlInput: {maxLength}`): se pisaba con los
  adornos de la casa y el tope de caracteres se perdía sin avisar. Salió al pasar a Calcita la búsqueda de un sistema que ya
  existía.
- `TextInput` documenta `helperText=""`: sin él, el campo deja su renglón vacío abajo (para que no brinque al salir un error)
  y un botón al lado en el mismo renglón queda más abajo que la caja.

## [0.32.0] - 2026-10-19

### Agregado

- `ToolkitProvider hourCycle`: la hora de 24 horas («15:10», como antes y por omisión) o de 12 con a.m. y p.m. («3:10 p.m.»),
  con `HOUR_CYCLE.twentyFourHours` o `HOUR_CYCLE.twelveHours`. La usan `formatDateTime`, `formatTime` y `useFormatters()`.
  Antes la hora era siempre de 24 horas y un sistema que ya existía no podía conservar la suya.
- Aviso en la consola, mientras se programa, cuando una pieza recibe una opción que no conoce (`Calcita · ServerTable no
  conoce la opción «countNoun» y no la usa…`): en las piezas con nombre en el tema, los componentes que leen sus opciones,
  `detailColumn` y `createToolkitTheme`. Una vez por pieza y opción; en producción no avisa. Salió de pasar las pantallas de
  un sistema que ya existía: opciones con otro nombre se perdían en silencio y la pantalla salía sin esos textos.

### Corregido

- `CalendarHeatmap` ya no truena sin `startsOn` y `endsOn`: sin ellos abarca el último año hasta hoy (en la zona del
  proveedor), y sin `describeValue` el globo de cada día dice solo el número. `days` también se puede omitir.

## [0.31.0] - 2026-10-19

### Agregado

- `DESKTOP_MEDIA_QUERY` y `PHONE_MEDIA_QUERY` se exportan: un ajuste desde el tema que vale solo en escritorio o solo en el
  teléfono usa la misma regla que el marco (teléfono = menos de 900 px de ancho o menos de 500 de alto) y no una copia que
  se le pueda desfasar. Salió de un sistema que ya existía: para alinear la cápsula de la barra con su menú lateral tuvo
  que copiar la regla a mano.

## [0.30.1] - 2026-10-19

### Corregido

- Los campos dentro de `FormSection` vuelven a ser cápsulas, como se aprobaron: en la 0.30.0 salían con esquinas de 12 px.
  Antes la cápsula salía por accidente (el renglón decía 12 y `sx` lo multiplicaba por el radio del tema); ahora se escribe
  tal cual y `--calcita-field-radius` la cambia.
- `createToolkitTheme({fields: {radius}})` con un número se lee en px también dentro de `FormSection` (ahí se multiplicaba
  por el radio del tema: 8 daba 64 px).
- `Wordmark`: la regla de su imagen (alto y `display: block`) le ganaba al estilo propio de la imagen del proyecto; ahora va
  con `:where()` y gana lo del proyecto.

### Agregado

- `AppLayout wordmark={{light, dark}}`: una imagen para cada modo (el logo de color en claro y el blanco en oscuro). Se
  pintan las dos y el modo decide cuál se ve, sin parpadeo.
- README y catálogo: mejor no partir el código a mano (`manualChunks`); medido en un sistema real, 1,171 kB en cada pantalla
  con el reparto a mano y 971 kB sin él. Si aun así se reparte, qué dejar sin asignar.

## [0.30.0] - 2026-10-19

La 0.29.0 no se publicó en npm: la 0.30.0 la incluye completa (las piezas desde el tema, abajo).

### Agregado

- Variables CSS para los valores globales: `--calcita-panel-radius`, `--calcita-menu-radius`, `--calcita-field-radius`,
  `--calcita-glass-blur` y `--calcita-glass-saturate`, cada una con su valor de siempre de respaldo (sin la variable se ve
  igual). Se ponen en CSS suelto (también en la página de un sistema que ya existe), en un contenedor o desde el tema:
  `createToolkitTheme({cssTokens})`. `CSS_TOKENS`, `cssTokenOf` y `cssTokenDeclarationsOf` exportados.
- Catálogo, «Tema y vidrio»: la sección «Cambie el tema en vivo», con el tema de Calcita, el de MUI tal cual y el de otro
  sistema hecho solo con overrides (también sus campos, con `palette.field`), y las variables CSS en deslizadores.

## [0.29.0] - 2026-10-19

### Agregado

- Todas las piezas de Calcita (93) se cambian desde el tema del proyecto, como las de MUI: con su nombre en `components`
  (`CalcitaAppLayout`, `CalcitaServerTable`, `CalcitaMetricCard`, `CalcitaFormSection`…), `styleOverrides` para cada parte y
  `defaultProps`. El orden: el estilo de Calcita, encima el del tema del proyecto y al final el `sx` de la pantalla. Sirve
  también con un tema de MUI que no es de Calcita: un sistema que ya existe deja Calcita con su propia cara. La lista de
  piezas y partes está en el README. `piecePart` y `usePieceProps` (`src/theme/themePieces.js`) son las que lo arman.
  Salió de poner a un sistema que ya existía su tema de antes, tal cual, debajo de Calcita.

### Corregido

- `StatusChip` y `MetricCard` en modo oscuro: el texto (y la cifra) iba en el tono oscuro de su color y casi no se leía
  sobre el fondo oscuro. Ahora va en el tono claro.
- `ServerTable`: el `sx` que la pantalla pasa en `gridProps` ya no lo pisa el de la tabla.
- `SegmentedControl` y los grupos de botones del minimalista ya no usan `!important` para sus esquinas: el tema del
  proyecto las puede cambiar. Se ven igual que antes.

## [0.28.0] - 2026-10-19

### Agregado

- `createToolkitTheme({fields})`: cómo se ven los campos de captura, por modo: el relleno, el relleno con el cursor encima,
  la orilla y la orilla con el cursor encima; y sus esquinas. Vale con vidrio, con el minimalista y dentro de
  `FormSection`. Van en la paleta de cada modo (`palette.field`), así que también se escriben en `colorSchemes`.
  `FIELD_TONES` (los de omisión) y `fieldPaletteOf` exportados. Salió de la prueba en un sistema que ya existía: su gris
  se leía como campo deshabilitado y el tema del proyecto no le podía ganar a `FormSection`.

### Corregido

- Dentro de `FormSection`, en modo oscuro, los campos salían con el gris de claro: la regla de oscuro quedaba anidada debajo
  de un selector que empieza en `html body` y nunca aplicaba. Ahora los tonos van en variables del renglón.

## [0.27.0] - 2026-10-19

### Agregado

- `createToolkitTheme({minimalTones})`: el minimalista con los colores de la marca. Por modo: el fondo de la página
  (`default`), las tarjetas (`paper`), el relleno de campos, grupos y botones sin color (`fill`) y lo que flota, como la
  barra del teléfono (`floating`). Lo que no se pase se queda con el gris de Apple (`MINIMAL_TONES`, exportado). Salió de
  la prueba en un sistema que ya existía: el minimalista cambiaba el fondo del proyecto por los grises de Apple y no había
  forma limpia de escribir encima.

## [0.26.0] - 2026-10-19

Lo que salió al meter Calcita en un sistema que ya existía (una SPA con su propio core, su i18next, su router y su prefijo
en runtime): cada trampa, arreglada.

### Corregido

- En modo oscuro, los ajustes de Calcita le ganaban al `sx` del proyecto (un monograma con el color de la marca salía
  gris). Ahora lo que cambia de modo se escribe una vez con su variable (`--calcita-…`) y la regla de oscuro solo cambia la
  variable (`lightDarkStylesOf`): el `sx` gana en claro y en oscuro. Comparado píxel por píxel: el catálogo se ve igual.

### Agregado

- `AppLayout wordmark`: un logo ancho (la marca con su nombre en una sola imagen) en lugar del logo cuadrado y el nombre.
- Las ligas de la cuenta (`accountMenuItems`) también sin sesión, detrás del engrane, y con `href` a otro sistema.
- El menú: entradas con `href` (liga a otro sistema) y con `icon` (un ícono ya pintado, por ejemplo de iconify);
  `menuItemsWithIconsOf`.
- `addLogSink`: salidas propias del registro (Sentry, Datadog, un endpoint), además de la consola.
- `apiErrorOf(response)`: el mismo `ApiError` del cliente para una respuesta que no pasó por él (la subida con avance).
- El paquete exporta su `package.json`.
- README y catálogo: Calcita en su propio archivo si el proyecto usa `manualChunks` (si no, un círculo con MUI tumba la
  app al abrir).

## [0.25.0] - 2026-10-18

### Agregado

- Sistemas que ya existen: Calcita entra por pedazos (islas de React en una página de PHP, JSP o .NET). Navegación sin
  router con `createHashNavigation()` (pantallas después del `#`, sin recargar ni tocar el servidor) y
  `createBrowserNavigation({basePath})` (la app bajo un prefijo). Un `ToolkitProvider` dentro de otro toma del de afuera lo
  que no le digan y ya no le cambia el idioma a toda la app; cada parte escribe con el suyo (`useFormatters()`,
  `formattersOf`).
- Eventos hacia afuera en los componentes de la casa: `ServerTable` (`onSelectionChange`, `onQueryChange`, `onLoaded`,
  `onLoadError`), `createApiClient` (`onRequest`, `onResponse`, `onError`, y `toProblem` y `mapResponse` para backends que
  contestan a su manera), `AppLayout` (`onMenuCollapse`, `onMobileMenuChange`, `onMobileTabsChange`), las gráficas
  (`defaultView` y `onViewChange`, `CHART_VIEW`), `EventCalendar` (`onDatesChange`, `onViewChange`, `renderEvent`,
  `fullCalendarProps`), `KanbanBoard` (`onAddCard`, `onCardComplete`, `onColumnCollapse`), la bandeja
  (`onSelectionChange`, `onAttachmentClick`, `onExpand`), `MapView` (`onMapClick`, `renderPopup`), `GroupedTimeline`
  (`onGroupToggle`), `CollapsibleSection` (`onExpandedChange`), `SecretField` (`onRevealChange`), `ColorSchemeToggle` y
  `FontSizeToggle` (`onChange`), `AppearanceSettings` (`onFontSizeChange`, `onColorSchemeChange`), `InstallPromptBanner`
  (`onInstallChoice`, `onShowSteps`, `onDismiss`), `RecoveryCodesDialog` (`onCodesSaved`) y las descargas (`onFailed`,
  `onCanceled`).
- Textos propios en cada componente de la casa: `texts` con la forma de su namespace, y `ComponentTexts` para todo lo de
  adentro.
- `ToolkitProvider`: `languages` (los idiomas del proyecto, con su nombre y su locale) y `fileTypes` (tipos de archivo
  propios para las descargas).
- `ServerTable`: elegir renglones y actuar sobre ellos (`selectionActions`, se conservan entre páginas, «todos los que
  coinciden»); `SelectionActions` para lo mismo fuera de la tabla.
- Formularios: varias opciones en la lista y el catálogo (`multiple`), `FormWizard` para react-hook-form y `WizardLayout`.
- `ProfileScreen`: campos y pestañas propias (`extraFields`, `extraTabs`, `hiddenTabs`, `onTabChange`, `onProfileSaved`).
- Gráficas: `LineChart` (una serie o varias, cada una con color y trazo), `ColumnChart` con series agrupadas y
  `ChartTooltip` para las propias.
- `ErrorPage` con botones y contenido propios (`actions`, `extraActions`, `children`, `icon`, `onGoHome`);
  `withAccess(access, routes, {fallback})`; `RouteErrorScreen` con las props de `ErrorPage` y `onError`.
- `MetricCard` con `icon`, `children` y `onClick`.
- Calendario de producto: `EventDetails` (lugar, liga de la reunión, invitados con su respuesta, recordatorio y notas).
- Tablero de producto: tarjetas con etiquetas, responsables, fecha, pendientes, comentarios y adjuntos; columnas que se
  encogen (congelador) y terminar una tarea.
- Bandeja tipo correo: elegir varios, la conversación completa, etiquetas y acciones por mensaje.
- `BarSearch` (la búsqueda de la barra para cualquier pantalla) y `ActionsMenu` (el menú «⋯» de una tarjeta o un renglón).
- `calcita new`: la app detrás de un proxy con prefijo (`ASSET_URL=/ventas`): Vite, el router, el logo, `version.json` y el
  manifiesto con el prefijo.
- Ejemplos: tareas, citas y bandeja como producto (con su servidor de mentira), selección en pedidos, y en el catálogo la
  sección «En un sistema que ya existe».

### Cambiado

- **formik y yup ya no vienen dentro del paquete**: son `peerDependencies` (opcionales) y los instala el proyecto que use
  `/forms` o `/account` (`pnpm add formik yup`). Calcita usa la versión que ya tenga el sistema. `calcita new` ya los pide.
- Las gráficas leen sus colores del tema (`theme.vars` o la paleta): antes estaban escritos como `var(--mui-…)` y se perdían
  con un `cssVarPrefix` propio o sin variables CSS.
- Los formatos dentro de los componentes del paquete usan el proveedor más cercano; los sueltos (`formatDate`…) siguen con
  el de la raíz.

### Corregido

- Las ventanas abiertas con clic ya no muestran el borde azul del navegador alrededor (desde MUI 7.3 el foco cae en la
  ventana).
- La palomita de la opción elegida de una lista caía en otro renglón; un campo de búsqueda mostraba dos «×».
- Con vidrio, un botón con relleno en la barra seguía naranja.
- En el teléfono, con algo elegido la barra de arriba se salía por los dos lados: ahora solo quedan las acciones de lo
  elegido.
- El panel de descargas decía «0 bytes» de los archivos armados en el navegador.

## [0.24.0] - 2026-10-18

### Agregado

- `calcita new`: el proyecto nuevo nace con la actualización sola. Su build deja `version.json` y la versión en
  `VITE_BUILD_ID`, la raíz vigila con `usePublishedBuildWatch` y `ToolkitProvider` recibe su `buildId`. Su README explica
  qué no debe guardar el servidor.
- `usePublishedBuildWatch` acepta `buildId` (la versión de la pestaña). Sin él tomaba la de `ToolkitProvider`, que la raíz
  todavía no tenía en su primera revisión (`AccountProvider` lo pinta hasta tener la sesión): al abrir la app en la
  pantalla de entrar, el aviso no salía.
- `AuthLayout` también pinta el aviso de versión nueva (cápsula flotante): antes solo salía en las pantallas con sesión, y
  quien abría la app sin sesión no se enteraba.

## [0.23.0] - 2026-10-18

### Agregado

- `usePublishedBuildWatch`: la app se entera sola de que se publicó otra versión del front, sin depender del API. El build
  deja `version.json` con su versión y la app lo vuelve a leer al regresar del segundo plano y cada tanto. Si estuvo fuera
  15 minutos o más, se recarga sola; si no, sale el aviso «Hay una versión nueva» con su botón. Resuelve la app anclada al
  inicio del iPhone, que al abrirla retomaba la versión vieja de memoria. Opciones: `checkEveryMinutes`,
  `reloadAfterHiddenMinutes` (null: solo el aviso), `onReload` y `url`. La decisión es pura y se prueba sola
  (`buildWatchActionOf`).
- Ejemplos: su build deja `version.json` y la versión en `VITE_BUILD_ID`, y la raíz vigila con `usePublishedBuildWatch`.

## [0.22.0] - 2026-10-18

### Agregado

- `BarActions`: las cápsulas de UNA pantalla en la barra de arriba, como las barras de herramientas de macOS. La pantalla
  las pone en su código y, con la barra en cápsulas, el marco las sube a la barra (cada `<BarActions>` es su cápsula);
  con la franja entran a la franja; en el teléfono con cápsulas flotan arriba. Se extiende sin tocar el
  framework: cualquier contenido, varias por pantalla con `order`, `sx`, `inlineSx` y `bare` (cuando lo de adentro ya es
  una cápsula).
- En el teléfono con cápsulas, las cápsulas de la pantalla flotan arriba a la derecha y se quedan al bajar, como los
  botones de iOS 26, solo con ícono (la guía de Apple pide íconos antes que texto en las barras). Se ven todas las que
  caben a lo ancho; las que no, van a un menú «⋯» con su nombre (se mide el renglón; con varios grupos cede el último).
  La búsqueda de la tabla también flota: al picar la lupa se estira hasta las demás cápsulas.
- `BarCapsule`: la misma cápsula (vidrio o minimalista) para usarla fuera de la barra.
- `BarActionButton`: el botón de una acción que se acomoda solo: en una cápsula, solo el ícono con su nombre en el
  tooltip; en el menú «⋯», un renglón con su nombre; fuera de `BarActions`, ícono y texto sin relleno. Algo propio
  adentro de `BarActions` sabe dónde quedó con `useBarActionsPlacement` y, dentro del «⋯», cierra el menú con
  `useCloseBarActionsMenu`.
- Con la barra en cápsulas, las `actions` de `PageHeading` suben solas a la barra en su cápsula.
- `ServerTable` acepta `searchInBar`: su búsqueda va arriba, en la barra (sin cápsulas, en el teléfono se queda en la tabla). Sin usar se
  encoge a una cápsula con la lupa y se estira al picarla; con texto se queda abierta y Escape la borra y la cierra
  (`collapseSearchInBar={false}` la deja siempre abierta). La tabla de pedidos de los ejemplos ya la usa.
- «Hecho en Calcita» → «Marco y menú» reescrita para quien llega sin contexto: cada sección dice para qué sirve, enseña el
  código mínimo (comentado paso a paso) y trae su tabla «Cómo se extiende» (opción, qué hace y un ejemplo). La de los
  botones de una pantalla tiene ejemplo vivo: pone sus cápsulas en la barra de la misma app.
- Ejemplos: «Sucursales» trae «Agregar sucursal» con su formulario en una ventana (formik, el error del servidor en su
  campo) y la nueva sale en la lista y en el mapa.

### Cambiado

- Con vidrio, los botones dentro de las cápsulas de la barra van siempre del color del texto, aunque se les ponga color
  (en las barras de Apple los símbolos son de un solo color).
- `DownloadMenu` en una cápsula de la barra es solo el ícono de descarga con su nombre en el tooltip, como las demás
  acciones (antes la píldora «Descargar ▾» se veía como una cápsula dentro de otra); en el «⋯» del teléfono, un renglón
  que abre los formatos.
- La barra de pestañas del teléfono enseña las pestañas que caben a lo ancho (al menos 60 px cada una; acostado, 104) y
  las demás van a «Más»: en una ventana angosta salen menos y los nombres ya no se cortan; en una ancha, más. Antes eran
  siempre 4 y «Más». `mobileTabsOf` acepta cuántas caben (tercer dato; por omisión 5).
- `ServerTable` ya no enseña «Ir a página» por omisión: con las flechas basta en casi todas las tablas. Se prende con
  `showGoToPage`.

### Corregido

- Las migas de pan ya no enseñan la barra gris de desplazamiento en el teléfono: se deslizan como los filtros rápidos
  (sin barra, con la orilla desvanecida donde hay más).
- El minimalista con la barra en cápsulas se separa de las orillas como el vidrio: las cápsulas y el menú lateral ya no
  quedan pegados arriba y a la izquierda.
- La lista desplegable de los formularios (`SelectInput` y los `FormSelectField`) ahora se nombra con su etiqueta: el lector
  de pantalla no decía «Ciudad», solo lo elegido (la lista de MUI es un div y el `for` de la etiqueta no la unía).
- Construir el paquete ya no tumba al servidor de desarrollo de los ejemplos: se construye aparte (`.dist-next/`) y se
  reemplaza archivo por archivo en `dist/` (`scripts/swapBuild.js`). Antes, mientras se construía, las pantallas salían con
  «Algo falló».

## [0.21.0] - 2026-10-18

### Agregado

- En el teléfono con vidrio, «Más» → «Editar la barra»: cada quien elige qué pantallas van en la barra de pestañas (hasta
  4, en el orden del menú), se recuerda en su navegador y «Como venía» regresa a las del proyecto. Solo se puede fijar lo
  que la persona puede ver.
- La barra de arriba en cápsulas, como las ventanas de macOS Tahoe, ya es la de omisión con vidrio y con el minimalista:
  sin franja, la ☰ con el nombre, el menú y la cuenta en cápsulas y el título suelto. Con vidrio, cápsulas de vidrio y el
  contenido pasando por debajo, desenfocado en la orilla (`scrollEdgeStylesOf`); con el minimalista, bloques del tono de
  las tarjetas, también en el teléfono. Con cápsulas, el menú encogido ya no se funde con la barra: la cuenta y los
  ajustes se quedan arriba. La franja se pide con `createToolkitTheme({bar: TOP_BAR.band})`. En los ejemplos se elige en
  el menú de la cuenta y en el configurador de tema, y su código la trae.
- El minimalista con cápsulas también lleva en el teléfono la barra de pestañas de abajo (con «Más», «Editar la barra» y
  la cápsula chica al bajar), sólida y del gris 5 de Apple para que no se pierda sobre las tarjetas. Con la franja sigue
  la barra de arriba con su cajón. La regla vive en un solo lugar (`usesMobileTabBar`) y la siguen los avisos que flotan
  encima de esa barra.

### Corregido

- Ejemplos: los colores, las esquinas y la barra del configurador se guardaban al abrir la página aunque nadie eligiera
  nada, y lo de fábrica de ese día tapaba lo de fábrica nuevo. Ahora se guardan solo cuando la persona los cambia.

## [0.20.0] - 2026-10-18

### Agregado

- Claro u oscuro tiene «Automático» en el menú de la cuenta: sigue lo que diga el equipo (es lo de omisión) y es la forma
  de volver a seguirlo después de picar el botón de la barra, que sigue con dos estados.
- En el teléfono con vidrio, la barra de pestañas se encoge al leer hacia abajo (queda una cápsula chica con la pestaña de
  ahorita y la cuenta más chica) y regresa al subir o al tocarla, como en iOS 26. Con «reducir movimiento» no se mueve.
  `AppLayout` acepta `minimizeTabBarOnScroll={false}` para dejarla fija.
- `isAndroidDevice()`: si la app se abrió en Android, para arrancar ahí con el estilo minimalista (el vidrio es el estilo
  de Apple y el desenfoque pesa en los teléfonos baratos). Los proyectos nuevos con vidrio (`calcita new`) y los ejemplos
  ya lo usan; en los ejemplos, el estilo que elige la persona gana y se guarda solo cuando lo elige.

## [0.19.0] - 2026-10-18

### Agregado

- `TwoStepVerificationCard` acepta `passkeyNotice`: un aviso en el diálogo de crear la llave, antes de que el navegador
  la guarde. La cuenta de demostración lo usa para avisar que la llave queda de verdad en el llavero de la persona
  (iCloud, Google o su gestor) mientras la página la olvida al recargar.

### Corregido

- `formatFileSize` escribe «74 bytes» y «1 byte» (decía «74 byte»: la forma corta de Intl no pone plural).
- Los comentarios de las descargas ya no hablan de axios: describen la petición de la casa (`createApiClient`).

## [0.18.0] - 2026-10-17

### Agregado

- «Hecho en Calcita» en los ejemplos: una página por cada pieza propia del framework, con su ejemplo vivo y su código en
  JavaScript y TypeScript, completo para copiar y pegar: cuenta y seguridad, marco y menú, permisos, servidor, tabla de
  servidor, formularios, confirmar y avisar, encabezados y tarjetas, diccionarios, formatos y dinero, descargas, reportes
  en Excel y CSV, subir archivos, gráficas, mapa, calendario, tablero, bandeja, traducciones, tema y vidrio, errores y
  registro, instalar la app y seguridad web.

### Corregido

- Tipos para TypeScript, encontrados al revisar cada ejemplo con TypeScript estricto:
  - los campos de formik y react-hook-form aceptan las props de su campo (`type`, `prefix`, `options`, `multiline`…)
    y `SubmitButton` las del botón de MUI; `applyServerProblem` acepta el error tal como llega a un `catch`;
  - las columnas de la tabla aceptan `width`, `flex`, `valueFormatter` y `renderCell`, y `fetchPage` recibe la forma
    real de la petición;
  - `composeMenu` y `composePermissionGroups` aceptan lo que regresa `import.meta.glob`;
  - `useConfirmAction`, las políticas de permisos, las gráficas, el tablero, el reintento de CSRF y el conector de la
    cuenta aceptan funciones con los tipos del proyecto;
  - el libro de Excel trae `xlsx.writeBuffer()`, `createToolkitTheme` acepta `light: true` y `useToolkitTranslation`
    se puede llamar sin namespace.

## [0.17.0] - 2026-10-17

### Agregado

- La cuenta completa en `@stackcraftmx/calcita/account`: entrar con su segundo paso, «¿Olvidó su contraseña?», elegir una
  contraseña nueva, Mi perfil y su seguridad. El proyecto solo escribe el conector (las llamadas a su backend):
  `createRestAccountConnector` si el backend sigue el contrato REST, o `createDemoAccountConnector`
  (`/account-demo`) para arrancar sin backend.
- `calcita new` arma la cuenta con su conector: la demostración sin `VITE_API_URL` y el backend REST con ella.
- En los ejemplos, la sección «Hecho en Calcita»: la cuenta, el servidor, las traducciones, la seguridad web, el mapa, el
  calendario, el tablero y la bandeja, cada uno con su código en JavaScript y TypeScript.

### Corregido

- Tipos: `moveCard` y `cardsOfColumn` conservan la forma de las tarjetas del proyecto.

## [0.16.0] - 2026-10-17

### Agregado

- CLI `calcita`: `calcita new` arma un proyecto de Vite con preguntas (menú a un lado o arriba, vidrio, sin vidrio o
  minimalista, claro y oscuro o solo claro, colores, formik o react-hook-form, textos de Calcita o i18next, pantallas de
  entrar y Mi perfil, PWA) y `make:module`, `make:page`, `make:form` y `make:component` agregan piezas con la forma
  de los ejemplos, sin pisar archivos.

## [0.15.0] - 2026-10-17

### Agregado

- Mapa con marcadores (`/maps`, Leaflet con OpenStreetMap), calendario (`/calendar`, FullCalendar), tablero kanban
  (`/kanban`, también con el teclado) y bandeja tipo correo (`InboxLayout`, `MessageList`, `MessageView`).
- En los ejemplos, la sección «Trabajo en equipo»: Sucursales, Calendario de entregas, Tareas y Bandeja.

## [0.14.0] - 2026-10-17

### Agregado

- Seguridad de la cuenta: llaves de acceso (`/passkeys`), verificación en dos pasos con app autenticadora y códigos de
  recuperación, el segundo paso al entrar, las sesiones abiertas y la bitácora de la cuenta.
- En los ejemplos, Mi perfil → Seguridad y el segundo paso al entrar, con servidor de mentira, y una página del catálogo
  sobre cómo evitar XSS.

## [0.13.0] - 2026-10-17

### Agregado

- `createApiClient`: la petición de la casa con el idioma, los errores RFC 9457 como `ApiError`, la sesión vencida, el
  CSRF de Laravel, el tiempo límite, la cancelación y las descargas con avance.
- Versión vieja en la pestaña: `StaleBuildBoundary`, `withChunkRecovery` y `RouteErrorScreen` recargan una vez
  cuando la pantalla que se pide ya no existe; `ErrorPage` con el tipo `newVersion`.

## [0.12.0] - 2026-10-17

### Agregado

- En el catálogo de los ejemplos, el código de cada ejemplo en JavaScript y TypeScript, con botón de copiar, y una página
  de cómo funcionan las traducciones (los textos del paquete, los del proyecto e i18next).

### Corregido

- Los tipos para TypeScript de los avisos (`toastSuccess`…), el `placeholder` de `TextInput` y el avance de las
  descargas.

## [0.11.1] - 2026-10-17

### Corregido

- Un globo de ayuda sin texto ya no enseña la llave: el traductor entiende el texto por omisión (`defaultValue`), como
  i18next.
- El encabezado del panel de descargas y el grupo resaltado de la línea de tiempo tienen fondo con cualquier tema de MUI.

### Quitado

- El filtro de rango de números de la tabla: ninguna columna lo pintaba.

## [0.11.0] - 2026-10-17

### Agregado

- Instalar la app (PWA): invitación abajo al centro, pasos para iPhone, iPad y Firefox de Android, el botón del
  navegador en Chrome y «Instalar la app» en el menú de la cuenta. Sin funcionar sin conexión: eso es de cada proyecto.
- Manifiesto e íconos de Stackcraft en los ejemplos.

## [0.10.0] - 2026-10-17

### Agregado

- Los ejemplos en una imagen de Docker, para probarlos sin instalar Node ni pnpm.
- Script para enseñar la demo por internet con un túnel de Cloudflare.

## [0.9.0] - 2026-10-17

### Agregado

- Proyecto de ejemplos con servidor de mentira: tabla, formularios, avisos, archivos, descargas, métricas, tablero,
  perfiles y permisos, catálogo de componentes y configurador de tema con su código en JS y TS.

## [0.8.0] - 2026-10-17

### Agregado

- Marco de la aplicación: menú lateral que se encoge, menú arriba, barra de pestañas en el teléfono, menú de la cuenta
  con los ajustes, avisos de versión nueva y contadores en el menú.

## [0.7.0] - 2026-10-17

### Agregado

- Tema con claro y oscuro, vidrio líquido según la guía de Apple y estilo minimalista.

## [0.6.0] - 2026-10-17

### Agregado

- Permisos por perfil y por regla, menú que se arma con los permisos y piezas para entrar y cambiar la contraseña.

## [0.5.0] - 2026-10-17

### Agregado

- Subir archivos con avance y cancelación, con dos motores a elegir, y reglas de tipo y peso.

## [0.4.0] - 2026-10-17

### Agregado

- Campos y formularios con formik o react-hook-form, fechas, colores, números exactos y formularios por pasos.

## [0.3.0] - 2026-10-17

### Agregado

- Dinero sin errores de decimales: suma, resta, multiplicación, división y formato por moneda.

## [0.2.0] - 2026-10-17

### Agregado

- Tabla que pagina, filtra y ordena en el servidor, con total real y la búsqueda en la dirección de la página.

## [0.1.0] - 2026-10-17

### Agregado

- Primera versión: proveedor del paquete, textos en español e inglés, formatos, fechas, errores del servidor,
  avisos y confirmaciones, encabezados, etiquetas, métricas, descargas a Excel, gráficas y adaptadores para
  react-router, i18next, Laravel y Next.js.

[0.31.0]: https://github.com/StackCraftMx/calcita/compare/v0.30.1...v0.31.0
[0.30.1]: https://github.com/StackCraftMx/calcita/compare/v0.30.0...v0.30.1
[0.30.0]: https://github.com/StackCraftMx/calcita/compare/v0.29.0...v0.30.0
[0.29.0]: https://github.com/StackCraftMx/calcita/compare/v0.28.0...v0.29.0
[0.28.0]: https://github.com/StackCraftMx/calcita/compare/v0.27.0...v0.28.0
[0.27.0]: https://github.com/StackCraftMx/calcita/compare/v0.26.0...v0.27.0
[0.26.0]: https://github.com/StackCraftMx/calcita/compare/v0.25.0...v0.26.0
[0.25.0]: https://github.com/StackCraftMx/calcita/compare/v0.24.0...v0.25.0
[0.24.0]: https://github.com/StackCraftMx/calcita/compare/v0.23.0...v0.24.0
[0.23.0]: https://github.com/StackCraftMx/calcita/compare/v0.22.0...v0.23.0
[0.22.0]: https://github.com/StackCraftMx/calcita/compare/v0.21.0...v0.22.0
[0.21.0]: https://github.com/StackCraftMx/calcita/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/StackCraftMx/calcita/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/StackCraftMx/calcita/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/StackCraftMx/calcita/compare/v0.17.0...v0.18.0
[0.17.0]: https://github.com/StackCraftMx/calcita/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/StackCraftMx/calcita/compare/v0.15.0...v0.16.0
[0.15.0]: https://github.com/StackCraftMx/calcita/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/StackCraftMx/calcita/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/StackCraftMx/calcita/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/StackCraftMx/calcita/compare/v0.11.1...v0.12.0
[0.11.1]: https://github.com/StackCraftMx/calcita/compare/v0.11.0...v0.11.1
[0.11.0]: https://github.com/StackCraftMx/calcita/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/StackCraftMx/calcita/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/StackCraftMx/calcita/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/StackCraftMx/calcita/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/StackCraftMx/calcita/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/StackCraftMx/calcita/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/StackCraftMx/calcita/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/StackCraftMx/calcita/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/StackCraftMx/calcita/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/StackCraftMx/calcita/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/StackCraftMx/calcita/releases/tag/v0.1.0
