# Calcita

`@stackcraftmx/calcita` · un framework de React sobre MUI 7 o MUI 9 con el vidrio líquido de Apple. La calcita es el cristal
transparente famoso por doblar la luz, y eso es lo que define al vidrio líquido: su lente.

Arranca un proyecto sin copiar y volver a probar lo de siempre: el marco de la app con menú y permisos, tabla de servidor,
diálogos de confirmación, avisos, descargas, formularios, formatos de número y fecha, errores RFC 9457, reportes en Excel,
la cuenta completa, mapa, calendario, tablero kanban, listas que se ordenan arrastrando, bandeja tipo correo y el tema con
vidrio líquido, interpretado componente por componente según la guía de Apple.

JavaScript con sus tipos generados: se usa igual desde un proyecto en TypeScript. Sirve para un proyecto nuevo y también
para meterlo por pedazos en un sistema que ya existe (ver «En un sistema que ya existe»).

> **Versiones:** desde la 0.72, Calcita funciona con **MUI 7 o con MUI 9**, el que use su proyecto, con React 19 y
> react-router 7. Cada versión se prueba completa con las dos parejas: Material 7.3 con MUI X 8.29, y Material 9.5 con
> MUI X 9.18. Con MUI 9, los navegadores son los que pide MUI 9: Safari 17 (iOS 17), Chrome 117, Edge 121 y Firefox 121. Lo
> que su proyecto cambia al pasar de MUI 7 a MUI 9 está en el CHANGELOG, en la 0.72.0.

## Arrancar un proyecto con el CLI

```bash
pnpm dlx @stackcraftmx/calcita new mi-tienda     # o: npx @stackcraftmx/calcita new mi-tienda
cd mi-tienda
pnpm install
pnpm dev
```

Pregunta cómo lo quiere (Enter acepta lo recomendado): el menú a un lado o arriba; vidrio, sin vidrio o minimalista; claro
y oscuro o solo claro; los colores de Stackcraft, los de MUI o uno propio; formik o react-hook-form; los textos de Calcita o
i18next; las pantallas de entrar, «¿Olvidó su contraseña?» y Mi perfil; si se puede instalar como app (PWA); y la guía de
Calcita para Claude Code, en español o en inglés (ver «Con agentes de IA»). Con `--yes`
no pregunta, y cada respuesta también va como opción (`--forms=react-hook-form`, `--menu-position=top`…;
`calcita --help` las dice todas).

Sale un proyecto de Vite con la forma de los ejemplos: `src/app` (el único lugar donde se conecta el framework),
`src/core` (lo que comparten los módulos), `src/fakeServer` (el servidor de mentira, con la forma del API de verdad) y
`src/modules/<módulo>`, cada uno con su menú, sus rutas, sus pantallas, su API y sus textos en español e inglés, que se
descubren solos. Trae un módulo de ejemplo (Contactos: lista, formulario, errores del servidor en su campo) y
`src/core/apiClient.js` listo para cambiar el servidor de mentira por el de verdad.

Instalar como app (PWA) trae el manifiesto y los íconos, **sin service worker, a propósito**: con eso basta para instalarla
en Chrome y en Edge de escritorio (la guía de Chrome pide HTTPS y el manifiesto con nombre, íconos de 192 y 512 px,
`start_url` y `display`: https://web.dev/articles/install-criteria) y para agregarla a la pantalla de inicio del teléfono.
El service worker es lo único riesgoso de una PWA: si guarda la app en caché, puede seguir sirviendo una versión vieja
después de publicar. Un proyecto que de verdad necesite trabajar sin internet lo agrega él, sabiendo eso.

Para crecerlo, dentro del proyecto:

```bash
pnpm exec calcita make:module purchase-orders --label-es "Órdenes de compra" --label-en "Purchase orders"
pnpm exec calcita make:page purchase-orders OrderDetail        # la pantalla y su ruta en routes.js del módulo
pnpm exec calcita make:form purchase-orders SupplierForm       # con la librería del proyecto (calcita.json)
pnpm exec calcita make:component StatusBadge                   # en src/core, y en su puerta
pnpm exec calcita make:component OrderTotals --module purchase-orders
```

El CLI nunca pisa un archivo que ya existe. Sus plantillas son los archivos tal cual (`cli/templates`), con
`//#if pwa` … `//#endif` en lo que depende de una respuesta.

El proyecto trae pruebas de pantalla (`pnpm test`, Vitest con jsdom y Testing Library): cada una abre la app completa en una
dirección con el servidor de mentira (`openScreen` en `src/testing`) y pica como una persona. Vienen las del inicio, la de
entrar y las del módulo de ejemplo, y `make:module` arma la de cada módulo nuevo.

Y tres revisiones para antes de subir. `pnpm lint` es ESLint: una variable que no existe («t is not defined») se caza al
escribir. Las otras dos son de Calcita y sirven también en un proyecto que no salió del CLI; con el código en otra carpeta,
`--source resources/js` (un Laravel).

**`calcita check:texts`** revisa que cada `t('llave')` escrita tal cual exista en todos los idiomas y que los idiomas tengan
las mismas llaves. Lee `src/**/*Texts.js` y `src/**/texts.js`; uno puede reexportar otro con ruta relativa o con `@/` (aquí
apunta a la carpeta del código, como en Vite; pide Node 22.15 o más). Nunca da un verde falso: sin la carpeta, sin ningún
archivo de textos o con uno que no se pudo leer, sale con problema y no compara llaves.

También avisa de los textos que no lee ni el código ni Calcita, casi siempre uno puesto en el lugar equivocado:

```
  ! profile:upload.invalidType (src/modules/profile/profileTexts.js): Calcita lee «common:upload.invalidType»
```

Es un aviso y no falla; con `--fail-unread`, sí.

**`calcita check:pieces`** revisa que se use la pieza de Calcita donde quedó una de MUI suelta, y dice archivo, renglón y cuál va:

| Si encuentra | Va |
| --- | --- |
| `TextField` con `select` | `SelectInput`, o `FormSelectField` en un formulario |
| `Dialog` que solo confirma: sus textos y dos botones | `ConfirmDialog` |
| `Chip` con el color de un estatus, escrito o de una variable | `StatusChip` con su diccionario |
| `<Form>` de formik, `<form>` o `component="form"` sin `noValidate` | `<Form noValidate>` |

Lo que va así a propósito, y la llave de un texto que manda el servidor, se anotan en `calcita.json` con su motivo. Una
excepción sin motivo, o que ya no hace falta, también sale como problema:

```json
{
    "checkPieces": {"exceptions": [{"file": "src/modules/orders/OrderRow.jsx", "piece": "Chip", "reason": "Es el color del producto."}]},
    "checkTexts": {"exceptions": [{"key": "orders:document_*", "reason": "El servidor manda la llave del documento."}]}
}
```

## Con agentes de IA

Calcita viaja con una guía para que un agente (Claude Code, Codex, Cursor u otro) arme pantallas con sus piezas y sus reglas,
en español y en inglés, dentro del paquete (`node_modules/@stackcraftmx/calcita/dist/agents/`):

- `llms.txt`: el índice, qué leer y dónde;
- `es/guia.md` y `en/guide.md`: cómo se arma una app con Calcita, las reglas de la casa, lo que cambia entre MUI 7 y MUI 9,
  ejemplos cortos y cómo revisar antes de decir «listo»;
- `es/piezas/<puerta>.md` y `en/pieces/<entry>.md`: el catálogo de cada puerta, sacado del código al armar el paquete. De
  cada pieza da qué hace, sus props, su nombre en el tema, sus textos, su archivo de tipos y su demo, y de cada puerta, qué
  hay que instalar para usarla.

Como sale del paquete instalado, siempre es la de su versión. Para Claude Code, `calcita new` pone en el proyecto una guía
corta que apunta ahí (`.claude/skills/calcita/SKILL.md`; pregunta en qué idioma, o `--agent-guide=en|no`). En un proyecto
que ya existe, también uno de Laravel, se pone en la raíz con:

```bash
pnpm exec calcita make:agent-guide        # en español
pnpm exec calcita make:agent-guide en     # en inglés
```

Al subir de versión, si esa guía corta cambió, el comando lo dice: se borra y se vuelve a correr. Otro agente se apunta a
`dist/agents/llms.txt` desde sus propias instrucciones.

La prueba de que sirve está en `evals/agents/`: un agente arma encargos desde cero en un proyecto nuevo, con la guía y sin
ella, y las pruebas de navegador revisan cada resultado.

## Arrancar en un proyecto que ya existe

```bash
pnpm add @stackcraftmx/calcita @mui/material @mui/icons-material @emotion/react @emotion/styled xstate @xstate/react sonner
pnpm add formik yup     # solo si usa /forms o /account
```

Con npm es igual, con `npm install` en lugar de `pnpm add`. Desde la 0.25, formik y yup los pone el proyecto: Calcita usa
la versión que ya tenga, no se casa con una. Cada entrada aparte pide las suyas (la última columna de la tabla de entradas):
sin ellas, el import truena al buscar el archivo y no dice qué falta. Por ejemplo, para las fechas,
`pnpm add @mui/x-date-pickers dayjs`.

Al subir de versión, apague y vuelva a prender el servidor de Vite (`pnpm dev` o `npm run dev`): Vite revisa lo instalado
solo al arrancar, y con el servidor prendido sigue con la copia vieja del paquete y el error se busca en el código propio. No
hace falta borrar `node_modules/.vite`; si de todos modos quiere que lo rehaga, `vite --force`.

```jsx
import {ThemeProvider, createTheme} from '@mui/material/styles';
import {ToolkitProvider, Toaster} from '@stackcraftmx/calcita';

const theme = createTheme(); // el tema lo arma cada proyecto; sin él, los colores por omisión de MUI

export const App = () => (
    <ThemeProvider theme={theme}>
        <ToolkitProvider appName="Mi aplicación">
            <Toaster />
            {/* las pantallas */}
        </ToolkitProvider>
    </ThemeProvider>
);
```

Sin nada más, todo sale en español, con la zona horaria del navegador, montos en pesos y la navegación del navegador.

`<Toaster />` va una sola vez y acepta lo de sonner tal cual (`duration`, `visibleToasts`, `offset`, `toastOptions`…). Por
omisión los avisos salen abajo a la izquierda; si ahí estorban (el pie del menú lateral), `position` los cambia de esquina:
`<Toaster position={TOASTER_POSITION.bottomCenter} />`.

## Lo que se conecta en ToolkitProvider

| Prop | Para qué | Por omisión |
|---|---|---|
| `language`, `onLanguageChange` | idioma activo y a quién avisar cuando se cambia | `es` |
| `languages` | los idiomas que ofrece la app, con su nombre y su locale (`{code: 'pt', label: 'Português', locale: 'pt-BR'}`); sus traducciones van en `texts` | español e inglés |
| `texts` | cambiar textos del paquete, por idioma: `{es: {common: {actions: {back: 'Volver'}}}}` | los del paquete |
| `translate` | un traductor propio, por ejemplo i18next | ninguno |
| `timeZone` | zona en que se pintan las horas | la del navegador |
| `currency` | moneda de los montos (ISO 4217) | `MXN` |
| `hourCycle` | la hora de 24 horas («15:10») o de 12 con a.m. y p.m. («3:10 p.m.»): `HOUR_CYCLE.twentyFourHours` o `HOUR_CYCLE.twelveHours` | 24 horas |
| `appName` | nombre en el título de la pestaña | ninguno |
| `navigation` | el router: `{useNavigate, useLocation, Link}` | la del navegador |
| `canAccess` | quién ve qué (menú, rutas, botones): la regla del proyecto, normalmente `createAccessChecker(...)` | solo lo que no tiene regla |
| `buildId` | la compilación del front que corre en la pestaña, para el aviso de versión nueva | ninguna (sin aviso) |
| `fileTypes` | tipos de archivo propios para las descargas (su ícono y su color), además de Excel, CSV y PDF | los de la casa |
| `onMissingText` | a quién avisarle de un texto que no existe (la pantalla enseña la llave): mandarlo a Sentry, tronar una prueba | un aviso en la consola, una vez por idioma y llave |
| `requiredFromSchema` | los campos de formik leen del esquema de yup qué es obligatorio y ponen su asterisco (ver «Lo obligatorio, a la vista») | no |
| `readValidationMessage` | cómo leer los mensajes de validación de un sistema que ya existe (ver «Mensajes de error propios») | `{key}`, `{msg}`, `{message}` y texto |

Un `ToolkitProvider` dentro de otro (una parte de la app en otro idioma, una vista previa) toma del de afuera lo que no le
digan, y lo de adentro usa el suyo: el más cercano. No le cambia nada al resto de la app. Dentro de un componente,
`useFormatters()` da los formatos (`formatDate`, `formatCurrency`…) con el idioma, la zona y la moneda del proveedor más
cercano; los sueltos usan los del proveedor de la raíz.

**Fuera de un componente** (una función que arma columnas, un diccionario, un aviso): `translateToolkit(namespace, llave,
valores)` y los formatos sueltos (`formatDate`, `formatCurrency`, `formatNumber`…) usan el idioma, la zona y la moneda del
proveedor de la raíz, ya actualizados en la misma pintada en que cambian. Así una función auxiliar no tiene que recibir `t`
ni los formatos por parámetro:

```js
import {formatDate, translateToolkit} from '@stackcraftmx/calcita';

export const columnsOf = () => [
    textColumn({field: 'registered_at', label: translateToolkit('clients', 'columns.registered'), valueFormatter: (value) => formatDate(value)}),
];
```

Dos cuidados: con dos proveedores (dos islas en otro idioma) los sueltos usan el de la raíz; y si la pantalla guarda el
resultado (`useMemo(() => columnsOf(), [])`), ponga el idioma en las dependencias o se queda en el de antes.

Un texto que no existe se pinta con su llave (`clients:columns.registered`) y Calcita lo avisa en la consola una vez; con
`onMissingText` se le avisa al proyecto. Un texto opcional se pide con `defaultValue` (`t('tips.extra', {defaultValue: ''})`)
y no avisa.

**El paginador de MUI habla el idioma de la app.** Un `TablePagination` suelto (debajo de unas tarjetas, una lista que no es
`ServerTable`) dice «Filas por página:», «1–25 de 1,382» y el nombre de cada flecha sin que la pantalla le pase nada: se las
pone `ToolkitProvider`, con el total como lo escribe la app («1,382» y no «1382»). Sin esto salía en inglés y nada avisaba.

- **Otras palabras:** para toda la app, en `texts` (`{es: {table: {pagination: {rowsPerPage: 'Facturas por página:'}}}}`;
  son las mismas del pie de `ServerTable`); en una pantalla, se le pasan al paginador (`labelRowsPerPage`…) y ganan. Lo que
  el tema de la app ya le ponga (`components.MuiTablePagination.defaultProps`) también gana.
- **Va dentro del `ThemeProvider`**, como todo el proveedor: lee de ahí los valores de la app y les suma las palabras. Por
  fuera no las pone y el paginador sale en inglés, como antes. Un `ThemeProvider` con otro tema dentro de la app (una vista
  previa) trae sus propios valores: esa parte lleva su propio `ToolkitProvider`.

Para un texto con una palabra resaltada, una sola llave con marcas y `MarkedText` (como `<Trans>` de react-i18next, sin
i18next). No pinta HTML: solo las marcas que se nombran; lo demás sale como texto.

```jsx
// es: {home: {headline: 'Optimiza tu negocio con <highlight>financiamiento</highlight> inteligente'}}
<MarkedText text={t('home.headline')} marks={{highlight: <Box component="strong" sx={{color: 'primary.main'}} />}} />
```

Con react-router y i18next:

```jsx
import {reactRouterNavigation} from '@stackcraftmx/calcita/react-router';
import {translateWithI18next} from '@stackcraftmx/calcita/i18next';

<ToolkitProvider
    navigation={reactRouterNavigation}
    language={i18n.resolvedLanguage}
    onLanguageChange={(language) => i18n.changeLanguage(language)}
    translate={translateWithI18next(i18n)}
>
```

## Aviso de versión nueva

Una pestaña abierta desde hace horas sigue corriendo el front con que se abrió. Si el servidor anuncia en sus
respuestas qué compilación está publicada, el paquete enseña una franja «Hay una versión nueva» con su botón
«Recargar». No recarga solo: la persona decide cuándo.

```jsx
import {NewBuildNotice, reportPublishedBuild} from '@stackcraftmx/calcita';

// 1. la compilación de esta pestaña (por ejemplo, de una variable de entorno al construir)
<ToolkitProvider buildId={import.meta.env.VITE_BUILD_ID}>

// 2. el cliente HTTP entrega la que anuncia el servidor en cada respuesta (aquí, en un header)
axiosClient.interceptors.response.use((response) => {
    reportPublishedBuild(response.headers['x-frontend-build']);
    return response;
});

// 3. la franja, donde se vea siempre (normalmente dentro del AppBar); sin versión nueva no ocupa lugar
<NewBuildNotice />
```

Con `AppLayout` no hace falta el paso 3: el marco ya lo pone. Con vidrio no es franja sino una cápsula que flota aparte
de la barra (`variant="floating"`): en escritorio, centrada debajo de la barra de arriba; en el teléfono, encima de la
barra de abajo, como el reproductor chico que Apple pone encima de las pestañas.

Sin API que anuncie la versión, o con la app anclada al inicio del iPhone (al abrirla, el iPhone no vuelve a pedir la
página: retoma la que tenía en memoria, aunque haya pasado un día), `usePublishedBuildWatch` se entera sola. El build deja
un archivo con su versión y la app lo vuelve a leer cada vez que regresa del segundo plano y cada tanto. Si estuvo fuera
15 minutos o más, se recarga sola con lo nuevo; si solo salió un momento (a copiar un código del SMS), sale el aviso con su
botón, para no borrar lo que llevaba escrito.

```js
// vite.config.js: la versión va dentro de la app y en dist/version.json
const BUILD_ID = process.env.VITE_BUILD_ID || new Date().toISOString();
export default defineConfig({
    plugins: [react(), {
        name: 'build-version', apply: 'build',
        generateBundle() { this.emitFile({type: 'asset', fileName: 'version.json', source: JSON.stringify({buildId: BUILD_ID})}); },
    }],
    define: {'import.meta.env.VITE_BUILD_ID': JSON.stringify(BUILD_ID)},
});

// en la raíz de la app, una vez (en desarrollo no hay archivo: sin url no hace nada)
usePublishedBuildWatch({url: import.meta.env.PROD ? `${import.meta.env.BASE_URL}version.json` : null, buildId: import.meta.env.VITE_BUILD_ID});
// opciones: checkEveryMinutes (5), reloadAfterHiddenMinutes (15; null = nunca recarga sola), onReload
```

El servidor no debe guardar `version.json` (con `Cache-Control: no-cache`, como el `index.html`).

## Qué trae cada puerta

Cada puerta pide solo sus librerías; un proyecto instala lo que usa.

| Importar de | Trae | Pide además |
|---|---|---|
| `@stackcraftmx/calcita` | proveedor, marco de la app, diálogos, avisos, descargas, encabezados, filtros, chips, métricas, formatos (`useFormatters`), fechas, errores RFC 9457, la petición de la casa (`createApiClient`), la recuperación de versión vieja, la navegación sin router (`createBrowserNavigation`, `createHashNavigation`), la búsqueda de la barra (`BarSearch`), el menú «⋯» (`ActionsMenu`), las acciones de lo elegido (`SelectionActions`), la seguridad de la cuenta (códigos de recuperación, sesiones, bitácora) y la bandeja tipo correo (`InboxLayout`, `MessageList` con selección, `MessageView` con la conversación) | — |
| `@stackcraftmx/calcita/table` | `ServerTable`: paginada, filtrada y ordenada en el servidor, con su estado en la URL; `ServerTableFilterDrawer`, su búsqueda en cajón | `@mui/x-data-grid`, `nuqs`, `react-window` |
| `@stackcraftmx/calcita/forms` | campos de formik (texto, lista de una o varias opciones, número con miles, catálogo, color), formulario por pasos, aviso de arriba, errores del servidor pegados a cada campo | `formik`, `yup` |
| `@stackcraftmx/calcita/react-hook-form` | los mismos campos con los mismos nombres, conectados a react-hook-form, su formulario por pasos y `yupResolver` | `react-hook-form`, `@hookform/resolvers` (y `yup` si valida con yup) |
| `@stackcraftmx/calcita/date-pickers` | fecha, fecha con hora, hora y mes con los selectores de MUI X (`DateInput`, `DateTimeInput`, `TimeInput`, `MonthInput` y su versión de formik); cada uno viaja en texto | `@mui/x-date-pickers` 8 o 9, `dayjs` |
| `@stackcraftmx/calcita/charts` | barras, columnas y líneas (una serie o varias), cada una con su vista de tabla, y `ChartTooltip` para las propias | `recharts` |
| `@stackcraftmx/calcita/timeline` | línea de tiempo por grupos | `@mui/lab` |
| `@stackcraftmx/calcita/excel` | reporte en Excel (Resumen y Datos) y CSV | `exceljs`, que se le pasa al llamarlo |
| `@stackcraftmx/calcita/react-router` | el adaptador de navegación | `react-router` |
| `@stackcraftmx/calcita/i18next` | el adaptador de textos | `i18next` (la instancia del proyecto) |
| `@stackcraftmx/calcita/laravel` | el reintento del 419 de Sanctum | — |
| `@stackcraftmx/calcita/filepond` | `FileDropzone` con FilePond: el mismo uso que la de la puerta principal, más varios archivos, avance por archivo y `createPondServer` | `filepond`, `react-filepond`, `filepond-plugin-file-validate-type`, `filepond-plugin-file-validate-size` |
| `@stackcraftmx/calcita/next` | la navegación de Next.js (App Router) para ToolkitProvider; los componentes ya vienen marcados con `'use client'` y los puros sirven en el servidor | `next` |
| `@stackcraftmx/calcita/money` | `Money`: dinero exacto en centavos enteros, con suma, resta, multiplicación, división, potencia, raíz y su formato con la moneda | — |
| `@stackcraftmx/calcita/rich-text` | el editor de texto con formato (`RichTextEditor`, `FormRichTextField`) y la vista que enseña lo guardado sin dejar pasar código (`RichTextView`); viaja HTML | `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extensions`, `@tiptap/extension-text-align` (3) |
| `@stackcraftmx/calcita/mexico` | RFC, CURP y CLABE con su dígito verificador y sus reglas de yup; la e.firma (`EfirmaFields`: el .cer leído y la llave abierta en el navegador) y la factura (`readCfdi`, `CfdiSummary`) | `jsrsasign` |
| `@stackcraftmx/calcita/passkeys` | llaves de acceso (passkeys): crearlas y firmar con ellas, con los errores del navegador en palabras de la persona | `@simplewebauthn/browser` 14 |
| `@stackcraftmx/calcita/account` | la cuenta completa: `SignInScreen` (con el segundo paso), `ForgotPasswordScreen`, `ResetPasswordScreen`, `ProfileScreen` (con campos y pestañas propias), `AccountSecuritySection`, `AccountProvider` y `createRestAccountConnector` | `@simplewebauthn/browser` 14, `formik`, `yup` |
| `@stackcraftmx/calcita/account-demo` | `createDemoAccountConnector`: la cuenta en el navegador, sin backend (y los códigos TOTP) | — |
| `@stackcraftmx/calcita/maps` | `MapView`: mapa con marcadores del color del tema, el elegido con su globo, se acomoda solo; en oscuro, mosaicos oscuros | `leaflet`, `react-leaflet` 5 |
| `@stackcraftmx/calcita/calendar` | `EventCalendar`: mes, semana, día y lista, con la barra del framework; arrastrar cambia la cita y regresa si el servidor dice que no. `EventDetails`: el detalle de una cita (lugar, liga de la reunión, invitados con su respuesta, recordatorio, notas) | `@fullcalendar/react`, `core`, `daygrid`, `timegrid`, `list`, `interaction` 6.1 |
| `@stackcraftmx/calcita/kanban` | `KanbanBoard`: columnas con tope (y que se encogen, como un congelador) y tarjetas de producto (etiquetas, responsables, fecha, pendientes, terminar) que se arrastran con el ratón, el dedo o el teclado; `moveCard` para ver la movida al instante | `@hello-pangea/dnd` 18 |
| `@stackcraftmx/calcita/sortable` | `SortableTable`: una tabla chica cuyos renglones se arrastran (ratón, dedo o teclado) para ordenarlos, o se mueven con sus botones «Subir» y «Bajar», con su columna «Orden»; guarda al soltar (y regresa el renglón si el servidor dice que no) o en un formulario con `FormSortableField`; `moveRow` para mover desde otra parte | `@hello-pangea/dnd` 18 |

## El tema

`createToolkitTheme()` es opcional (ToolkitProvider funciona con cualquier tema de MUI) y trae el estilo de Stackcraft:
claro y oscuro con variables CSS, letra base de 16 px (con menos, el iPhone hace zoom al entrar a un campo), tamaños que
se ajustan al ancho, transiciones de 220 ms, esquinas de 8 px, botones sin mayúsculas y contorno de foco visible.

```js
const theme = createToolkitTheme();                                   // los colores de Stackcraft
const theme = createToolkitTheme({glass: true});                      // vidrio líquido en lo que flota y en los controles
const theme = createToolkitTheme({colorSchemes: {light: {palette: {primary: {main: '#0B5FFF'}}}, dark: {palette: {…}}}});
const theme = createToolkitTheme({components: {MuiCard: {…}}});        // se SUMA a los ajustes del framework
```

El vidrio es la versión en CSS del Liquid Glass de Apple (60 % de opacidad por omisión). Va en lo que flota sobre el
contenido y en los controles, como pide su guía:

- la barra y el menú lateral, que en escritorio flotan a 8 px de la orilla;
- los menús, las listas de opciones, el calendario, los menús de la tabla, los diálogos, los tooltips, los avisos, el
  panel de descargas, el botón flotante y la barra de pestañas de abajo;
- la «gota» que marca lo elegido en las pestañas y en los botones de opción, que se desliza a la opción nueva;
- botones en píldora que se hunden al apretarlos;
- un lienzo con manchas tenues de color, para que el vidrio tenga algo que desenfocar.

Las tarjetas del contenido se quedan sólidas, para que el texto largo se lea, salvo que el proyecto las pida de vidrio.
Todo se pinta sólido si la persona pidió en su equipo «Reducir transparencia» o «Aumentar contraste». La refracción (el
lente que dobla lo de atrás en la orilla del vidrio) sale en Chrome y sus parientes (Edge, Brave, Arc) con
`GlassLensFilter`, que `AppLayout` y `AuthLayout` ya ponen; Safari y Firefox no pintan ese filtro y ahí el vidrio se queda
esmerilado.

```js
const theme = createToolkitTheme({glass: {opacity: 0.7}});            // más transparente (0 a 1)
const theme = createToolkitTheme({glass: {surfaces: true}});          // también las tarjetas del contenido
```

`surfaces` se puede usar, pero avisa en la consola: cada tarjeta de vidrio desenfoca lo que tiene detrás (pesa más en
equipos modestos) y la guía de Apple pide el contenido sin vidrio. Va bien en una portada o una demostración, no en
pantallas de trabajo.

**Superficie por superficie.** `surfaces` también recibe un objeto con cada superficie que flota (`GLASS_SURFACE`):
`topBar` (la barra de arriba y su orilla), `tabBar` (la barra de pestañas del teléfono), `sideMenu` (el menú lateral),
`backdrop` (el velo detrás de cajones y ventanas), `drawers` (los cajones que salen encima), `dialogs` (las ventanas),
`menus` (lo que se despliega: acciones, la cuenta, listas de `Select`, `Autocomplete`, el calendario, los menús de la
tabla) y `cards` (el contenido). Lo que no se diga queda de fábrica: todo lo que flota con vidrio y las tarjetas sólidas.
Una superficie apagada se pinta sólida, como con «Reducir transparencia» (su color, con el aclarado de oscuro, su orilla
y su sombra), sin desenfoque ni lente, así que el tema del proyecto le gana como a cualquier otra cosa.

```js
// el vidrio solo en lo que flota encima del contenido; lo que se lee, sólido. El velo es lo que más cuesta: desenfoca la
// pantalla entera en cada cuadro mientras entra el panel
const theme = createToolkitTheme({glass: {surfaces: {backdrop: false, drawers: false, dialogs: false, menus: false}}});
// algo propio que obedece a la misma superficie (un cajón del proyecto, igual que los de MUI)
<Box sx={(theme) => surfaceStylesOf(theme, GLASS_SURFACE.drawers)} />
```

Con vidrio, la pestaña elegida de `Tabs` es una gota del color del papel, como el control segmentado de Apple. Sobre un
papel blanco casi no se distingue cuál es; `glass: {selectedTab: GLASS_SELECTED_TAB.accent}` la pinta del color de la marca
con el brillo del botón principal y letra blanca (el color se oscurece lo justo para que se lea, como en el botón).

El botón con borde (`variant="outlined"`) es, con vidrio, una cápsula de vidrio sin borde de color: el filo del vidrio la
dibuja. Sobre un fondo claro ese filo casi no se ve (1.15 : 1) y el botón se lee como texto suelto;
`glass: {outlinedButton: GLASS_OUTLINED_BUTTON.bordered}` le pone un borde de verdad, el color de su letra al 70 % (3.83 : 1
el más bajo con los colores de Stackcraft), encima del vidrio y también dentro de una tarjeta.

La barra de arriba va sin franja, como las ventanas de macOS Tahoe: la ☰ con el nombre, el menú y la cuenta en cápsulas,
y el título suelto. Con vidrio las cápsulas son de vidrio y el contenido pasa por debajo, desenfocado en la orilla para
que todo se lea (`scrollEdgeStylesOf`); con el minimalista son bloques del tono de las tarjetas, también en el teléfono.
Con cápsulas, el menú encogido deja la cuenta arriba en su cápsula, y en el teléfono el minimalista también lleva la
barra de pestañas de abajo (sólida, del gris 5 de Apple). Quien prefiera la franja de lado a lado la pide;
está en el mismo alto y el mismo lugar, así que nada más se mueve. El estilo de Stackcraft sin vidrio sigue con su barra.

```js
const theme = createToolkitTheme({glass: true, bar: TOP_BAR.band});   // la franja; por omisión TOP_BAR.capsules
```

Cada pantalla puede poner sus propias cápsulas en la barra (buscar, agregar, exportar) con `BarActions`: las escribe en
su código donde quiera y, en escritorio con cápsulas, el marco las sube a la barra; con la franja entran a la franja, y en
el teléfono, con cápsulas, flotan arriba a la derecha y se quedan al bajar: las que caben, solo con ícono, y las que no,
en un menú «⋯». En escritorio pasa lo mismo cuando la ventana es angosta o la letra es grande: las últimas que no caben van
al «⋯» con su nombre, como en la barra de una ventana de la Mac, en vez de meterse debajo de la cuenta. Si una pantalla
quiere menos a la vista aunque quepan, `maxVisible={{phone: 3, desktop: 5}}` les pone tope, contando el «⋯» (para toda la
app: `CalcitaBarActions: {defaultProps: {maxVisible: …}}`). Las `actions` de `PageHeading` ya suben solas, y `ServerTable`
sube su búsqueda con `searchInBar`. «Hecho en Calcita» → «Marco y menú» lo enseña vivo.

Si en su producto las acciones son de la pantalla y no de la app, `AppLayout` las deja dentro de cada pantalla en
escritorio: junto al título de `PageHeading`, donde la pantalla puso su `BarActions`, y la búsqueda de la tabla en la
tabla. En el teléfono siguen flotando arriba, a un pulgar. Se pone una vez en el marco, o en el tema
(`CalcitaAppLayout: {defaultProps: {barActionsPlacement: …}}`), y ninguna pantalla se toca. Dentro de la pantalla no se
mide el ancho: se ven todas o, con `maxVisible.desktop`, las del tope y el «⋯».

```jsx
<AppLayout barActionsPlacement={BAR_ACTIONS_PLACEMENT_MODE.inlineOnDesktop} …>   {/* por omisión .bar: en la barra */}
```

Cuando los filtros de una lista ya no caben arriba de la tabla, la búsqueda en cajón: `FilterDrawer` sale de un lado
(`anchor`) con los campos declarados una vez (`FILTER_FIELD_KIND`: texto, una o varias opciones, catálogo, casillas, rango de
números, de fechas, monto con operador o uno propio); lo que se cambia adentro no mueve la lista hasta «Buscar». Con
`ServerTableFilterDrawer` en `toolbarExtra` va conectado a la tabla: botón «Filtros (N)», filtros en la dirección y un chip
por filtro (`filterDrawerDefaultsOf`, `filterDrawerKindsOf`, `filterDrawerChipsOf`). Un monto viaja como `gte:500`
(`comparisonOf` lo separa en el backend o en la pantalla).

Las fechas del cajón usan el calendario del navegador, así el cajón no obliga a instalar MUI X. Una app que ya trae
`/date-pickers` pone el suyo para que el cajón y sus formularios se vean igual: `slots={{dateInput: DateInput}}` en un
cajón (desde la tabla, `drawerProps`), o una vez en el tema para todas las listas. Un rango de fechas se acota con
`minDate`, `maxDate`, `disablePast` y `disableFuture`: el calendario no deja escoger fuera y cada extremo acota al otro. Si
alguien teclea una fecha fuera de los topes o un rango al revés, su campo lo dice y «Buscar» no busca; nada se borra solo.
Un `custom` con `keys` es un rango propio en un solo campo: guarda en sus dos llaves, cuenta como un filtro, da sus dos chips
y, con `isBackwards`, tampoco deja buscar al revés. Su `render` recibe todo el borrador (`values`, `setValue`), sus `keys` y
lo que esté mal en cada una (`errors`), ya dicho. En un cajón angosto, `stackPairsBelow` pone cada par uno arriba del otro.

Lo que exige la pantalla (un filtro obligatorio, una pareja valor y operador) va en `schema` (yup) o en `validate`, con las
llaves de los filtros. El aviso sale debajo de su campo como en un formulario: al cambiar ese campo o al picar «Buscar», que
entonces no busca; al abrir el cajón o con «Limpiar» no sale nada en rojo.

```jsx
<ServerTableFilterDrawer fields={FIELDS}
                         schema={Yup.object({currency: Yup.string().required()})}
                         validate={(values) => (values.buyer ? {} : {buyer: 'Escoja el comprador'})} />
```

Un campo que depende de otro (una cascada: la sucursal de la región escogida) se limpia desde el campo de arriba con
`setValue(llave, '', {touched: false})`. Queda como no tocado, aunque la persona ya lo hubiera usado, y su aviso no sale
en rojo hasta «Buscar»: el rojo es de lo que tocó la persona, no de lo que acomodó la pantalla. Sin la opción, `setValue`
cuenta como tocado, como siempre.

```jsx
{
    name: 'region', label: 'Región', kind: FILTER_FIELD_KIND.custom,
    render: ({value, setValue}) => (
        <SelectInput label="Región" value={value} options={REGIONS}
                     onChange={(region) => {
                         setValue('branch', '', {touched: false});  // la sucursal de antes ya no es de esta región
                         setValue('region', region);
                     }} />
    ),
},
```

```jsx
import {DateInput, TimeInput} from '@stackcraftmx/calcita/date-pickers';

const FIELDS = [
    {name: 'paid', label: 'Fecha de pago', kind: FILTER_FIELD_KIND.dateRange, minDate: '2026-01-01', disableFuture: true},
    {
        name: 'hours', label: 'Hora de compra', kind: FILTER_FIELD_KIND.custom, keys: {from: 'hour_from', to: 'hour_to'},
        isBackwards: (from, to) => to < from,
        render: ({values, setValue, keys: [fromKey, toKey], errors}) => (
            <>
                <TimeInput label="Desde" value={values[fromKey]} onChange={(time) => setValue(fromKey, time)} />
                <TimeInput label="Hasta" value={values[toKey]} onChange={(time) => setValue(toKey, time)} error={errors[toKey]} />
            </>
        ),
    },
];

<ServerTableFilterDrawer fields={FIELDS} width={460} stackPairsBelow={420} drawerProps={{slots: {dateInput: DateInput}}} />
// o para todas las listas: createTheme({components: {CalcitaFilterDrawer: {defaultProps: {slots: {dateInput: DateInput}}}}})
```

La × de cerrar va al principio del encabezado. En el teléfono el cajón ocupa casi toda la pantalla y el pulgar no
alcanza esa esquina: `closePlacement={FILTER_DRAWER_CLOSE_PLACEMENT.end}` la pasa al final (también en el orden del lector de
pantalla y del tabulador). Para toda la app, en el tema: `CalcitaFilterDrawer: {defaultProps: {closePlacement: 'end'}}`.

```jsx
<BarActions label="Buscar en pedidos" order={1}>
    <IconButton aria-label="Buscar" onClick={openSearch}><SearchRoundedIcon /></IconButton>
</BarActions>
<BarActions label="Acciones de pedidos" order={2}>                       {/* otro grupo, otra cápsula */}
    {/* en la cápsula, solo el ícono con su nombre en el tooltip */}
    <BarActionButton label="Agregar pedido" icon={<AddRoundedIcon />} onClick={openNew} />
</BarActions>
<BarCapsule aria-label="Zoom">…</BarCapsule>                              {/* la misma cápsula, fuera de la barra */}
```

En la cápsula, `BarActionButton` va solo con su ícono, como pide la guía de Apple. Con
`showLabel={BAR_ACTION_LABEL.desktop}` lleva ícono y nombre en escritorio, donde sobra lugar y dos íconos solos se
confunden («Descargar» y «Filtrar»), y solo el ícono en el teléfono. Para toda la app, en el tema:
`CalcitaBarActionButton: {defaultProps: {showLabel: 'desktop'}}`. Desactivado, en la barra se ve del color de los demás
botones a la mitad, para que se note también sobre una franja oscura; `disabledSx={{opacity: 0.7}}` lo cambia en un botón
y `CalcitaBarActionButton: {defaultProps: {disabledSx: …}}` en todos.

En Android conviene arrancar con el minimalista: el vidrio es el estilo de Apple (allá se ve ajeno) y el desenfoque pesa
en los teléfonos baratos. `isAndroidDevice()` lo dice; con Next, desde el servidor, se le pasa la identificación del
navegador: `isAndroidDevice({userAgent: headers.get('user-agent')})`. Sirve para elegir un estilo, no para seguridad.

```js
const theme = isAndroidDevice() ? createToolkitTheme({look: THEME_LOOK.minimal}) : createToolkitTheme({glass: true});
```

Los campos de captura (con vidrio, con el minimalista y dentro de `FormSection`) traen el gris de relleno de Apple. Para que
se vean como los de su sistema: `fields`, por modo, con el relleno (`fill`), el relleno con el cursor encima (`hoverFill`),
la orilla (`border`) y la orilla con el cursor encima (`hoverBorder`); y sus esquinas (`radius`). Lo que no se pase se queda
como lo trae el estilo (`FIELD_TONES`). Van en la paleta de cada modo (`palette.field`): cambian solos con el modo y también
se pueden escribir en `colorSchemes`.

```js
createToolkitTheme({glass: true, fields: {radius: 8, light: {fill: '#FFFFFF', hoverFill: '#FFFFFF', border: '#C4CDD5'}}});
```

Para cambiar el relleno solo en ciertos campos (los bloqueados, o todos en oscuro con el color de la marca), el tema del
proyecto pone la variable `--calcita-field-fill` (y `--calcita-field-hover-fill`, `--calcita-field-edge`,
`--calcita-field-hover-edge`) en el campo o en algo que lo contenga: todos los campos de Calcita la leen, los de
`FormSection` y los sueltos (un cajón de filtros, una ventana). Ponerle un `backgroundColor` al campo no siempre gana, porque
las reglas de Calcita llevan selectores largos; con la variable manda la definición más cercana.

```js
MuiOutlinedInput: {styleOverrides: {root: ({theme}) => theme.applyStyles('dark', {'--calcita-field-fill': '#1E3A5F', '--calcita-field-hover-fill': '#1E3A5F'})}}
```

El minimalista separa las superficies por su tono con los grises de Apple. Para pintarlo con los colores de la marca:
`minimalTones`, por modo, con el fondo de la página (`default`), las tarjetas (`paper`), el relleno de campos, grupos y
botones sin color (`fill`) y lo que flota, como la barra del teléfono (`floating`). Lo que no se pase se queda con el gris
de Apple (`MINIMAL_TONES`). Ojo: con el minimalista el fondo sale de aquí y no de la paleta.

```js
createToolkitTheme({
    colorSchemes: {light: {palette: brandLight}, dark: {palette: brandDark}},
    look: THEME_LOOK.minimal,
    minimalTones: {light: {default: '#EEF4FF', fill: '#DCE6F5'}, dark: {default: '#101827', paper: '#1A2333'}},
});
```

Para lo que el proyecto quiera hacer flotar (los botones encima de un mapa, una barra de acciones): `GlassPanel`, que es
de vidrio si el tema lo trae y una tarjeta con sombra si no. Para algo propio: `sx={(theme) => glassStylesOf(theme)}` e
`isGlassTheme(theme)`. Cada ajuste vive en su archivo (`src/theme/components/MuiButton.js`…).

Un `Drawer` de MUI que se abre encima (`variant="temporary"`, el de omisión) va en `zIndex.drawer + 2`: la barra de
`AppLayout` va en `drawer + 1` para quedar encima del menú lateral, y sin esto la barra tapaba el cajón. Va debajo de los
diálogos (`zIndex.modal`), así que una confirmación abierta desde el cajón sale por delante.

Todas las piezas de Calcita se cambian desde el tema del proyecto igual que las de MUI: con su nombre en `components`,
`styleOverrides` para cada parte y `defaultProps`. El orden, de abajo hacia arriba: el estilo de Calcita, encima el del
tema del proyecto y al final el `sx` que pase la pantalla. Los números se leen como en MUI (`borderRadius: 4` son 4 px).
Toda pieza que pinta una caja recibe `sx` directo, con las tres formas de MUI (objeto, función del tema o lista): va en su
parte `root`, en un campo va en el campo (como en `TextField`) y en un diálogo en su raíz (como en `Dialog`). Las que no lo
reciben no pintan una caja propia: los proveedores, los permisos (`Can`, `RequireAccess`), el texto suelto (`MarkedText`,
`DictionaryText`), los ajustes de apariencia (secciones sueltas dentro del menú) y `ServerTable`, cuya cuadrícula tiene
`gridSx`.
Sirve con `createToolkitTheme` y con cualquier tema de MUI (el que ya tenía un sistema, tal cual): así un sistema puede
dejar Calcita con su propia cara, parte por parte.

Además, como en MUI, cada parte con nombre se puede **cambiar por otro componente** (`slots`) o **recibir props de más**
(`slotProps`), con el nombre de la parte de la tabla de abajo; desde la pantalla o para toda la app desde el tema:

```jsx
<RecordCard slots={{avatar: StoreAvatar}} slotProps={{titles: {component: 'header'}}} … />
createTheme({components: {CalcitaRecordCard: {defaultProps: {slotProps: {root: {elevation: 3}}}}}});
```

Cada parte escribe también su **clase fija** en el HTML, con el nombre de la pieza y el de la parte, como las de MUI
(`MuiAccordion-region`): `CalcitaRecordCard-titles`, `CalcitaAccountMenu-settings`. Sirve para atinarle desde CSS a una
parte y no a todas las de su tipo; por ejemplo, solo al panel del menú de la cuenta:
`'.MuiPopover-paper:has(.CalcitaAccountMenu-settings)': {…}`. Las clases `css-…` cambian en cada versión: no se usan.
Una parte cambiada por `slots` es del proyecto y no la recibe (como tampoco recibe el estilo de Calcita).

`className`, `style` y `sx` de `slotProps` se suman a los de Calcita; una pieza dentro de otra igual no toma los `slots` de la
de afuera. Una parte propia no recibe el estilo de Calcita ni, si la parte es un `Stack`, su acomodo (`spacing`,
`direction`): eso lo pone ella; lo que la pantalla le dé en `slotProps` sí le llega. `TextInput` es la excepción: su `slotProps` es el del `TextField` de MUI (`input`, `htmlInput`…). Una pieza propia
del proyecto se arma con lo mismo: `piecePart`, `usePieceProps` y `withPieceSlots`. Como en MUI, la parte se declara con
mayúscula y se usa con minúscula: `piecePart('MiPieza', 'Button', Button)` se nombra `button` en `slots`, `slotProps`,
`styleOverrides` y su clase (`MiPieza-button`).

El `sx` de la pantalla se **combina regla por regla** con el de la pieza, no la reemplaza: en la tabla,
`gridSx={{'& .MuiDataGrid-cell': {alignItems: 'flex-start'}}}` cambia solo la alineación y la celda conserva lo demás.
Para hacer lo mismo en un componente propio: `sx={[{p: 2}, ...sxListOf(sx)]}` (una lista de sx, como pide MUI; nunca
`{p: 2, ...sx}`, que pierde la llave entera cuando las dos traen la misma).

<details>
<summary>Las piezas, con su nombre en el tema y sus partes</summary>

| Nombre en el tema | Partes |
| --- | --- |
| `CalcitaAccountMenu` | `button`, `avatar`, `menu`, `header`, `name`, `settings` |
| `CalcitaAccountSecurity` | `title`, `form` |
| `CalcitaActionsMenu` | `button`, `item`, `itemIcon` |
| `CalcitaActivityLog` | `itemIcon` |
| `CalcitaAppearanceSettings` | `selectSection`, `section`, `sectionLabel`, `option`, `divider` |
| `CalcitaAppLayout` | `skipLink`, `brand`, `brandLogo`, `brandText`, `brandName`, `brandCaption`, `titleArea`, `phoneTitle`, `desktopTitle`, `railBrand`, `railLogo`, `collapseButton`, `root`, `scrollEdge`, `bar`, `toolbar`, `menuButton`, `spacer`, `tools`, `progress`, `body`, `drawer`, `main`, `phoneSlot`, `content`, `phoneDrawer` |
| `CalcitaAttachmentsInput` | `root`, `actions`, `button`, `list`, `fileChip`, `limits` |
| `CalcitaAuditTrailDialog` | `description` |
| `CalcitaAuthLayout` | `root`, `tools`, `body`, `brand`, `logo`, `brandName`, `card`, `description`, `content`, `footer` |
| `CalcitaBackButton` | `root` |
| `CalcitaBarActionButton` | `button`, `iconButton`, `menuItem` |
| `CalcitaBarActions` | `group` |
| `CalcitaBarCapsule` | `root` |
| `CalcitaBarList` | `row`, `chart` |
| `CalcitaBarSearch` | `field` |
| `CalcitaCalendarHeatmap` | `header`, `toggle`, `tableArea`, `dateCell`, `valueCell`, `descriptionCell`, `gridArea`, `grid`, `monthLabel`, `week`, `dayLabel`, `cell`, `legend`, `legendLess`, `legendCell`, `legendMore` |
| `CalcitaCatalogInput` | `field` |
| `CalcitaCfdiSummary` | `root`, `header`, `amounts`, `concepts` |
| `CalcitaChart` | `tableArea`, `legend`, `legendItem`, `legendLine`, `legendSwatch`, `reference`, `referenceLine` |
| `CalcitaChartTooltip` | `root` |
| `CalcitaCheckboxGroupInput` | `root`, `selectAll`, `option` |
| `CalcitaCollapsibleSection` | `root`, `accordion`, `summary`, `titleArea`, `collapsedTitle`, `expandedTitle`, `details` |
| `CalcitaColorInput` | `swatch`, `nativeInput` |
| `CalcitaColorSchemeToggle` | `button` |
| `CalcitaColumnChart` | `chart` |
| `CalcitaConfirmDialog` | `problem`, `actions` |
| `CalcitaContentDialog` | `header`, `title`, `closeButton`, `body` |
| `CalcitaCookieNotice` | `root`, `text`, `actions` |
| `CalcitaCopyButton` | `button` |
| `CalcitaCountdown` | `root` |
| `CalcitaDateInput` | `picker` |
| `CalcitaDateRangeFilter` | `chip`, `panel`, `actions` |
| `CalcitaDateTimeInput` | `picker` |
| `CalcitaDefinitionList` | `root`, `entry`, `label`, `value` |
| `CalcitaDemoTotpCode` | `root`, `code` |
| `CalcitaDetailHeader` | `root`, `titleArea`, `title`, `badges`, `actions` |
| `CalcitaDownloadManager` | `doneIcon`, `failedIcon`, `canceledIcon`, `cancelButton`, `progress`, `cancelIcon`, `item`, `itemText`, `itemStatus`, `itemActions`, `panel`, `header`, `title`, `list` |
| `CalcitaDownloadMenu` | `button` |
| `CalcitaEfirmaFields` | `root`, `certificate`, `verify` |
| `CalcitaEmptyState` | `root`, `icon` |
| `CalcitaErrorPage` | `root`, `actions` |
| `CalcitaEventCalendar` | `toolbar`, `navigation`, `title`, `calendar` |
| `CalcitaEventDetails` | `row`, `rowContent`, `titleRow`, `toneDot`, `linkRow`, `link`, `guestsTitle`, `guest`, `guestAvatar`, `guestName`, `notes`, `actions` |
| `CalcitaFieldFrame` | `root`, `label` |
| `CalcitaFileDropzone` | `root`, `fileArea`, `fileChip`, `hint`, `actions`, `helper`, `limits`, `extra` |
| `CalcitaFileInput` | `root`, `button`, `fileChip`, `empty` |
| `CalcitaFileUploadInput` | `root`, `fileName`, `status`, `button`, `helper` |
| `CalcitaFilterChips` | `root`, `header`, `clearButton` |
| `CalcitaFilterDrawer` | `header`, `body`, `footer`, `dateInput` |
| `CalcitaFontSizeToggle` | `button` |
| `CalcitaFormProblemAlert` | `root` |
| `CalcitaFormRow` | `root`, `label`, `control` |
| `CalcitaFormSection` | `root`, `title`, `card`, `footer` |
| `CalcitaFullPageLoader` | `root` |
| `CalcitaGlassPanel` | `root` |
| `CalcitaGoToPage` | `root`, `field` |
| `CalcitaGroupedTimeline` | `group`, `groupHeader`, `groupButton`, `groupTitle`, `expandIcon`, `timeline`, `opposite`, `connector`, `content`, `entryTitle` |
| `CalcitaHeaderFilter` | `button`, `badge`, `panel` |
| `CalcitaHeaderTools` | `divider`, `root` |
| `CalcitaHelpButton` | `root` |
| `CalcitaHelpCarouselDialog` | `media`, `content`, `dots`, `actions` |
| `CalcitaIconBadge` | `root`, `icon`, `label` |
| `CalcitaImageInput` | `root`, `preview`, `image`, `placeholder`, `actions` |
| `CalcitaInboxLayout` | `labelDot`, `folder`, `folderIcon`, `folderCount`, `root`, `folders`, `foldersHeader`, `labelsTitle`, `listPane`, `phoneTabs`, `phoneTabBadge`, `listHeader`, `list`, `detail`, `backButton` |
| `CalcitaInstallAppSetting` | `root` |
| `CalcitaInstallInstructions` | `steps` |
| `CalcitaInstallPromptBanner` | `root`, `alert` |
| `CalcitaKanbanBoard` | `completeButton`, `tags`, `titleRow`, `doneIcon`, `cardTitle`, `meta`, `due`, `dueIcon`, `dueText`, `checklist`, `checklistIcon`, `comments`, `commentsIcon`, `attachments`, `attachmentsIcon`, `assignees`, `root`, `collapsedColumn`, `collapsedTitle`, `hidden`, `column`, `columnHeader`, `columnTitle`, `quickAdd`, `dropZone`, `card`, `cardActions`, `cardContent`, `empty` |
| `CalcitaLanguageToggle` | `button` |
| `CalcitaLineChart` | `chart` |
| `CalcitaMapView` | `popupText`, `root` |
| `CalcitaMessageList` | `empty`, `selectedAvatar`, `item`, `actions`, `starButton`, `itemButton`, `avatarSlot`, `avatarButton`, `avatar`, `body`, `text`, `topRow`, `unreadDot`, `sender`, `threadCount`, `date`, `subject`, `labels` |
| `CalcitaMessageView` | `header`, `headerText`, `recipients`, `body`, `empty`, `labels`, `attachments`, `divider`, `collapsed`, `collapsedAvatar`, `collapsedText`, `collapsedSender`, `collapsedDate` |
| `CalcitaMetricCard` | `root`, `action`, `header`, `icon`, `label`, `value`, `caption`, `extra`, `trend` |
| `CalcitaMobileTabBar` | `tab`, `tabIconPlaceholder`, `tabLabel`, `root`, `bar`, `minimized`, `account`, `sheetHeader` |
| `CalcitaModalWaiting` | `root`, `title`, `body`, `text` |
| `CalcitaMonthInput` | `picker` |
| `CalcitaMultiSelectFilter` | `list`, `option` |
| `CalcitaNewBuildNotice` | `floating`, `icon`, `message`, `reloadButton`, `banner` |
| `CalcitaNumberInput` | `field` |
| `CalcitaPageBreadcrumbs` | `root`, `link`, `current` |
| `CalcitaPageHeader` | `root`, `subtitle`, `action` |
| `CalcitaPageHeading` | `root`, `breadcrumbs`, `titleRow`, `title`, `actions`, `description` |
| `CalcitaPasswordChecklist` | `title`, `list`, `item`, `hidden` |
| `CalcitaPdfViewerDialog` | `actions`, `frame` |
| `CalcitaPeriodRangeSelector` | `field`, `select`, `root` |
| `CalcitaPermissionMatrix` | `permission`, `checkbox`, `group`, `groupHeader`, `groupTitle`, `grid` |
| `CalcitaPondDropzone` | `root`, `helper`, `summary`, `limits`, `actions`, `extra` |
| `CalcitaProfileHeader` | `root`, `cover`, `body`, `avatar`, `text`, `name`, `chips`, `actions` |
| `CalcitaProfileScreen` | `sectionTitle`, `form`, `preferences` |
| `CalcitaQuickFilters` | `root`, `caption`, `chip`, `chipLabel`, `chipCount` |
| `CalcitaRecordCard` | `root`, `header`, `avatar`, `titles`, `status`, `body`, `group`, `fact`, `highlight`, `footer`, `details` |
| `CalcitaRecordCardSkeleton` | `root` |
| `CalcitaDefinitionListSkeleton` | `root` |
| `CalcitaDetailHeaderSkeleton` | `root` |
| `CalcitaTableSkeleton` | `root` |
| `CalcitaDashboardSkeleton` | `root` |
| `CalcitaSkeletonOverlay` | `root`, `cover` |
| `CalcitaRecoveryCodesDialog` | `codes`, `actions` |
| `CalcitaRepeatingFields` | `root`, `row`, `rowHeader`, `rowContent`, `addButton`, `helper` |
| `CalcitaRichTextEditor` | `root`, `toolbar`, `content`, `footer` |
| `CalcitaRichTextView` | `root` |
| `CalcitaRouteTabs` | `root`, `tab`, `badge` |
| `CalcitaScrollableRow` | `root` |
| `CalcitaSecondStepForm` | `actions` |
| `CalcitaSecretField` | `field` |
| `CalcitaSectionCard` | `root`, `header`, `title` |
| `CalcitaSegmentedControl` | `root` |
| `CalcitaSelectInput` | `option`, `optionText` |
| `CalcitaSelectionActions` | `bar`, `count`, `clear`, `phoneCount`, `phoneActions` |
| `CalcitaServerTable` | `cards`, `cardsPagination`, `viewToggle`, `toolbar`, `summary`, `customHeader`, `count`, `countRow`, `selectionNotice`, `error`, `card`, `grid`, `pagination` |
| `CalcitaServerTableFilterDrawer` | `button` |
| `CalcitaSessionsCard` | `item`, `itemIcon`, `itemHeader`, `actions` |
| `CalcitaSettingsMenu` | `divider` |
| `CalcitaSideMenu` | `scrollArrow`, `root`, `brand`, `brandLogo`, `brandText`, `brandName`, `brandCaption`, `railTop`, `listArea`, `list`, `section`, `sectionTitle`, `sectionTitleText`, `footer`, `railBottom` |
| `CalcitaSideMenuEntry` | `button`, `icon`, `iconPlaceholder`, `text`, `badge`, `expand` |
| `CalcitaSignInForm` | `footer` |
| `CalcitaSignInScreen` | `alert` |
| `CalcitaSortableFilterHeader` | `title`, `root`, `sortButton`, `sortIndicator`, `clearButton` |
| `CalcitaSortableTable` | `root`, `container`, `table`, `head`, `headerRow`, `headerCell`, `body`, `row`, `handleCell`, `handle`, `positionCell`, `cell`, `moveCell`, `moveButton`, `empty`, `helperText`, `announcer` |
| `CalcitaStackedCell` | `root`, `line`, `label`, `valueRow`, `primary`, `secondary`, `note` |
| `CalcitaStatusChip` | `root`, `dot`, `label`, `chip` |
| `CalcitaSubmenuActionsMenu` | `badge` |
| `CalcitaSubmitButton` | `root` |
| `CalcitaTabBarEditor` | `root`, `header`, `title`, `list`, `itemIcon`, `footer` |
| `CalcitaTableToggle` | `root`, `button` |
| `CalcitaTag` | `root` |
| `CalcitaTemplateDownloadButton` | `root` |
| `CalcitaTermsAcceptanceDialog` | `content`, `frame`, `footer` |
| `CalcitaTextInput` | `field` |
| `CalcitaTimeInput` | `picker` |
| `CalcitaTopMenu` | `link`, `root` |
| `CalcitaTransferListInput` | `root`, `list`, `actions` |
| `CalcitaTwoStepVerification` | `qr`, `secret`, `secretCode`, `header`, `headerTitle`, `headerText`, `menuIcon` |
| `CalcitaWizardLayout` | `stepper`, `phoneSteps`, `actions`, `nextReason` |
| `CalcitaWordmark` | `root`, `mode` |

</details>

Para cambiar de un jalón los valores globales, sin tocar pieza por pieza, Calcita los lee de variables CSS. Cada una trae su
valor de siempre de respaldo: sin ella se ve igual.

| Variable | Qué cambia | De fábrica |
| --- | --- | --- |
| `--calcita-panel-radius` | las esquinas de lo que flota grande y las tarjetas grandes (menú lateral, diálogos, la sección de un formulario) | 20px (16px en el minimalista) |
| `--calcita-menu-radius` | las esquinas de menús, listas desplegables, globos y avisos | 12px |
| `--calcita-field-radius` | las esquinas de los campos de captura | 12px (10px en el minimalista; cápsula dentro de `FormSection`, y el de varios renglones, 12px) |
| `--calcita-glass-blur` | el desenfoque del vidrio | 20px |
| `--calcita-glass-saturate` | cuánto aviva el vidrio los colores de atrás | 180% |

```css
:root { --calcita-panel-radius: 6px; --calcita-glass-blur: 12px; }   /* también en la página de un sistema que ya existe */
```

```js
createToolkitTheme({cssTokens: {panelRadius: 6, glassBlur: 12}});    // las mismas, declaradas por el tema (un número va en px)
```

Los colores de los campos son variables de MUI (`--mui-palette-field-fill`, `--mui-palette-field-border`…; ver `fields`).
Lo que se pinta flotando al final de la página (menús, ventanas) toma las de `:root`, no las de un contenedor.

```js
createTheme({
    components: {
        CalcitaStatusChip: {defaultProps: {variant: 'chip'}},
        CalcitaFormSection: {styleOverrides: {card: {borderRadius: 4}}},
        CalcitaSegmentedControl: {styleOverrides: {root: {'& .MuiToggleButton-root': {textTransform: 'uppercase'}}}},
    },
});
```

Para un ajuste solo en escritorio o solo en el teléfono, las mismas reglas que usa el marco: `DESKTOP_MEDIA_QUERY` y
`PHONE_MEDIA_QUERY` (teléfono es angosto, menos de 900 px, o bajito, menos de 500 px de alto: un teléfono acostado).

```js
import {DESKTOP_MEDIA_QUERY} from '@stackcraftmx/calcita';

// la barra sin el espacio de la izquierda, solo en escritorio
createToolkitTheme({components: {CalcitaAppLayout: {styleOverrides: {toolbar: {[DESKTOP_MEDIA_QUERY]: {paddingLeft: 0}}}}}});
```

## El marco de la app, el menú y los permisos

`AppLayout` es el marco de las plantillas de MUI: la barra a todo lo ancho, con el logo y el nombre de la app; debajo,
el menú lateral por secciones, que la ☰ encoge a solo íconos (y lo recuerda). La barra trae el título de la página
cuando el grande sale de la vista, el tamaño de letra, el idioma, claro u oscuro y la cuenta (Mi perfil, lo que agregue
el proyecto y Salir). Con `menuPosition="top"` el menú va dentro de la barra. En el teléfono, la hamburguesa abre el menú
en un cajón y los ajustes se juntan detrás de un engrane. Con vidrio, en el teléfono las secciones van en una barra de
pestañas abajo que se encoge al leer hacia abajo y regresa al subir, como en iOS 26 (`minimizeTabBarOnScroll={false}` la
deja fija). Van las que el `menu.js` marca con `mobileTab: true`, y en «Más» → «Editar la barra» cada quien elige las suyas
(se recuerda en su navegador; «Restablecer» regresa a las del proyecto). Van tantas como quepan a lo ancho sin cortar su
nombre; las demás, en «Más». `maxMobileTabs` pone un tope contando «Más» (en un iPad caben unas 9): `maxMobileTabs={6}`.

El nombre de una pestaña baja hasta a dos renglones y la barra crece con el tamaño de letra para que quepan (60 px con la
letra normal, 66 con «Grande» y 73 con «Muy grande»). Una entrada con nombre largo puede traer uno corto solo para la barra:
`mobileLabelKey` (o `mobileLabel`) en su `menu.js`; el menú lateral y «Más» siguen con el largo. Con
`CalcitaMobileTabBar: {defaultProps: {tabLabelLines: MOBILE_TAB_LABEL_LINES.one}}` va en un renglón con «…» y la barra se
queda en 60 px. Para acomodar algo suyo encima de la barra, `aboveMobileTabBarOf(8)` da los estilos de una vez (8 px
arriba de la barra, parada y acostada, con el borde del iPhone): `sx={{position: 'fixed', ...aboveMobileTabBarOf(8)}}`.
Para una cuenta propia, `MOBILE_TAB_BAR_HEIGHT.portrait` es su alto de verdad en CSS (`MOBILE_TAB_BAR_HEIGHT_PIXELS`, los
60 y 46 px de la letra normal) y `PHONE_LANDSCAPE_MEDIA_QUERY` es la regla del teléfono acostado.

```js
export function buildMenuItem() {
    return {to: '/reports', labelKey: 'reports:menu.label', mobileLabelKey: 'reports:menu.tabLabel', mobileTab: true};
}
```

Claro u oscuro tiene tres opciones en el menú de la cuenta: Claro, Oscuro y Automático, que sigue lo que diga el equipo y
es lo de omisión. El botón de la barra fija claro u oscuro; Automático es la forma de volver a seguir al equipo.

Una marca que es una palabra larga va en `wordmark` (a 24 px de alto, en lugar del logo cuadrado y el nombre). Una entrada
del menú puede llevar a otro sistema (`href`) y traer su ícono ya pintado (`icon`) en lugar del componente (`Icon`).

Un nombre del menú que no cabe se corta con «…». Con `menuLabelOverflow={MENU_LABEL_OVERFLOW.wrap}` baja a un segundo
renglón y se lee completo («Administración de clientes»): en el menú lateral, en el cajón del teléfono y en «Más». También
desde el tema, para todo el proyecto: `components.CalcitaAppLayout.defaultProps.menuLabelOverflow`.

El menú no se escribe en una lista central: cada módulo trae su `menu.js` y `composeMenu` los junta, los ordena y deja
solo los que la sesión puede ver (también dentro de los submenús).

Una hija puede tener su propio submenú, en cualquier nivel («Ajustes › Facturación › Datos fiscales»). Si la pantalla
abierta es una nieta, el menú la marca, abre los dos grupos y las migas llevan todos los niveles. En el menú lateral se
abre con un escalón más. Encogido, en el teléfono y en el menú de arriba, se abre dentro del mismo menú flotante, con
«‹ Regresar» arriba.

```js
// modules/orders/menu.js
export const order = 10;
export const access = {ability: 'orders.view'};          // o {role}, {anyOf}, {policy: 'sameOrganization'}, {check}
export function buildMenuItem() {
    return {
        to: '/orders', labelKey: 'orders:menu.label', sectionKey: 'app:sections.operation', Icon: ReceiptLongIcon,
        badge: 3,                                                          // opcional
        children: [{to: '/orders/returns', labelKey: 'orders:menu.returns', access: {ability: 'returns.view'}}], // opcional
    };
}
```

```jsx
const canAccess = createAccessChecker({abilities: session.abilities, roles: session.roles, policies, context: {session}});
const menuItems = composeMenu(import.meta.glob('@/modules/*/menu.js', {eager: true}), {canAccess});

<ToolkitProvider canAccess={canAccess}>
    <AppLayout logo={<Logo />} menuItems={menuItems} user={session.user} profilePath="/me" onSignOut={signOut}
               headerActions={<MiBoton />} sidebarFooter={<MiTarjeta />} accountMenuItems={[{to: '/billing', label: 'Facturación'}]}>
        …
    </AppLayout>
</ToolkitProvider>
```

El menú de la cuenta abre hacia abajo si su botón está arriba y, si está abajo (junto a la barra de pestañas del teléfono),
hacia arriba y centrado sobre el botón, sin salirse de la pantalla. Un marco propio que lo quiera en otro lado lo dice desde
su tema, con la parte `menu`, que es el `Menu` de MUI: lo que pase ahí le gana a la colocación de Calcita.

```js
components: {CalcitaAccountMenu: {defaultProps: {slotProps: {menu: {
    anchorOrigin: {vertical: 'top', horizontal: 'right'}, transformOrigin: {vertical: 'bottom', horizontal: 'right'},
}}}}}
```

En cada pantalla, `PageHeading` pone el título, la descripción y los botones, y arma las migas solo desde el menú
(Inicio › Sección › Pantalla). `PageHeader` es el encabezado centrado de una portada y `DetailHeader` el de un registro.
Para explicar una pantalla la primera vez que se entra, la ayuda en carrusel: `HelpCarouselDialog` (pasos con imagen o
ilustración, título y texto; Siguiente, los puntos, las flechas o deslizando) y `useHelpCarousel({helpKey, version})`, que
la abre sola la primera vez y por versión, hasta que se termina o se marca «No volver a mostrar» (`seen` para lo que ya sabe
el servidor del proyecto); `HelpButton` es el «?» que la vuelve a abrir.

Para listas donde una tabla se queda corta, `RecordCard`: arriba quién es (avatar con iniciales, folio, nombre) con su
estatus, insignias, botón para abrirlo y menú «⋯»; en el cuerpo sus datos en grupos (`groups`, o `content` libre) y el dato
principal grande; abajo lo que va a todo lo ancho y «Ver detalle», que despliega más (`footerAlign` los junta a la
izquierda o a la derecha; por omisión «Ver detalle» va en la otra orilla). El orden es el que se da y nada se
reacomoda solo: para un orden obligatorio, `trailing` pone el estatus al final y `columns` fija el ancho de cada columna.
`RecordCardSkeleton` es su esqueleto. El menú «⋯» (`ActionsMenu`) acepta secciones, separadores, ligas, renglones propios y
submenús (`children`), que se abren dentro del mismo menú con «Regresar». Un renglón con `to` es una pantalla de la app: va
con la navegación del proyecto, así el clic normal no recarga la app y Cmd/Ctrl+clic o el botón de en medio la abren en otra
pestaña (`href` es para lo de afuera). `onClick` recibe el evento del clic.

**Esqueletos de carga.** Mientras llega la información, la forma gris de lo que va a llegar, en lugar de una rueda: el ojo
ya sabe dónde caerá cada cosa y el cambio de pestaña no deja un hueco. Cada uno imita a su pieza: `DefinitionListSkeleton`
(los renglones de dato, con `rows`, `layout` y `labelWidth` como `DefinitionList`), `DetailHeaderSkeleton` (el encabezado de
una ficha: `media` para el logotipo, `lines` para los renglones bajo el título y `tabs` para la tira de pestañas),
`TableSkeleton` (`rows` y `columns`, para una tabla que no es `ServerTable`: esa ya trae su espera), `DashboardSkeleton`
(un tablero, del alto que se le dé) y `RecordCardSkeleton`. `SkeletonOverlay` lo pone **encima** de algo que tiene que
seguir montado mientras carga (un tablero de Tableau empieza de cero si se desmonta) y se quita con `isLoading={false}`
cuando el propio tablero avisa que está listo. Ninguno pinta texto; al lector de pantalla le dicen «Cargando», ya traducido.

La frontera: el esqueleto es **solo para esperar información**. Una acción en curso (guardar, enviar, subir) conserva su
rueda: ahí el dato ya existe y lo que corre es el guardado; una forma gris diría «esto todavía no llega», y no es cierto.

```jsx
if (status === 'loading') {
    return (<><DetailHeaderSkeleton media lines={2} tabs={5} /><DefinitionListSkeleton rows={6} /></>);
}
<SkeletonOverlay isLoading={!isReady} sx={{height: 640}}><tableau-viz src={url} /></SkeletonOverlay>
```

Para las secciones de un registro, `RouteTabs`: pestañas donde cada una es una dirección (se comparte la liga a una
pestaña); por ruta (cada pestaña su página, y «atrás» regresa a la anterior) o en la consulta (`mode="query"`, `?tab=pagos`,
con `useActiveRouteTab` para pintar el panel), con ícono, conteo y permiso por pestaña. Las de la consulta son vistas de la
misma ficha: por omisión reemplazan la entrada del historial, así «atrás» y el `BackButton` salen de la ficha en vez de pasear
por sus pestañas (`replace={false}` lo apaga; en las de ruta, `replace` lo prende). Las tres navegaciones de Calcita (la del
navegador, la de `#` y la de Next) y react-router saben reemplazar. Junto al título de un registro van su
estatus (`StatusChip`) y sus insignias (`IconBadge`): un ícono y un texto corto con el
color de lo que significan («Envío asegurado», «Pago con tarjeta»), con borde, tenue o sin caja. Mejor desde un diccionario:
la entrada trae su ícono (`dictionaryEntryOf(value, keyPrefix, color, {icon})`) y la insignia saca de ahí texto,
explicación, color e ícono (`<IconBadge dictionary={PAYMENT_METHOD} value={order.payment_method} />`).

La misma regla protege las rutas (`withAccess(access, routes)` de `/react-router`: quien no puede ve «sin permiso», o la
página propia que se pase en `{fallback}`) y
los botones (`<Can access={…}>`, `useCan`). El framework no sabe de roles: RBAC por permisos o roles y ABAC por políticas
con nombre o reglas escritas ahí mismo, como cada proyecto las necesite. Lo que se pinta no protege nada: el backend
vuelve a revisar cada petición. `ErrorPage` trae las pantallas de 404, 403 y 500, y se extiende sin tocarla: botones
propios junto a los de la casa (`extraActions`) o en su lugar (`actions`), algo debajo del texto (`children`), otro ícono y
`onGoHome`.

El marco avisa cuando la persona encoge el menú (`onMenuCollapse`), abre el menú del teléfono (`onMobileMenuChange`) o elige
sus pestañas (`onMobileTabsChange`), para guardar esas preferencias en el servidor del proyecto si se quiere; sus textos se
cambian con `texts`.

## La tabla de servidor (`/table`)

`ServerTable` pagina, filtra y ordena en el servidor (`fetchPage` recibe `{filters, sortOrders, page, pageSize}` y regresa
`{rows, total, facets}`); con `prefix` su estado va en la dirección. Lo que piden casi todas las listas de administración
viene listo:

```jsx
import {ACTIONS_COLUMN_FIELD, ServerTable, actionsColumn, stackedColumn, statusColumn} from '@stackcraftmx/calcita/table';

const columns = [
    actionsColumn({label: 'Acciones', actionsOf: (row) => [{key: 'open', label: 'Abrir', to: `/clientes/${row.id}`}]}),
    stackedColumn({field: 'business_name', label: 'Empresa', entries: (row) => [row.business_name, row.rfc, row.regime]}),
    stackedColumn({field: 'created_at', label: 'Fechas', entries: (row) => [                       // con etiqueta
        {label: 'Alta', value: formatDate(row.created_at)}, {label: 'Último cambio', value: formatDate(row.updated_at)},
    ]}),
    statusColumn({field: 'status', label: 'Estado', dictionary: REGISTRATION_STATUS, t}),           // el ancho, medido
];

<ServerTable prefix="clientes" fetchPage={fetchClients} columns={columns} ariaLabel="Clientes"
             fixedColumn={[ACTIONS_COLUMN_FIELD, 'business_name']}                               // fijas al deslizar
             renderCard={(row) => <RecordCard title={row.business_name} … />} />                 // también en tarjetas
```

- `stackedColumn`: los datos que se leen de corrido en una celda, uno debajo del otro, los que hagan falta (el primero en
  negritas, los demás en gris). Cada dato va solo, si el encabezado ya dice qué son, o con su etiqueta arriba
  (`{label, value, note}`) si el encabezado nombra al grupo. Un dato vacío no se pinta, salvo el principal o uno con
  etiqueta, que enseñan «—» (`texts={{cells: {empty: '- - -'}}}` lo cambia). Los renglones toman su alto solos;
  `getRowHeight` también acepta `'auto'`. `StackedCell` es la misma celda para un `renderCell` propio.
- `statusColumn`: el estatus desde su diccionario, con filtro de facetas y, con `t`, el ancho de su etiqueta más larga.
- `actionsColumn`: el «⋯» de cada renglón en su columna, de ancho fijo.
- `density`: el aire de los renglones (`TABLE_DENSITY`): `compact` (36 px, de fábrica), `standard` (52) o `comfortable`
  (67), los del DataGrid. En la compacta, entre el «⋯» de un renglón y el del siguiente quedan 6 px: con el dedo se pica el
  de al lado. Para toda la app, una vez en el tema: `components: {CalcitaServerTable: {defaultProps: {density: 'standard'}}}`.
  También con renglones de alto automático (`'auto'`, o una `stackedColumn`), que toman el alto de su contenido: ahí la
  densidad le pone a cada celda su aire arriba y abajo (8 px la estándar, 16 la cómoda) y, como mínimo, el alto del renglón
  fijo; un renglón de una línea mide lo mismo con alto fijo que con automático. Un alto fijo con número (`getRowHeight`)
  recortaría lo que no cabe.
- `fixedColumn` acepta una lista: cada una se pega donde termina la anterior (las que no son la última llevan `width`).
- `renderCard`: la misma lista en tarjetas, con la misma búsqueda, filtros, orden y páginas; un botón cambia de vista y con
  `prefix` la vista va en la dirección (`?clientes_view=cards`). `view`, `defaultView`, `onViewChange` y `showViewToggle`
  para decidirlo desde la pantalla. Debajo de las tarjetas van las páginas en burbujas; con
  `cardsPagination={TABLE_CARDS_PAGINATION.table}`, el mismo pie de la tabla («Filas por página», el conteo y, con
  `showGoToPage`, «Ir a la página»).
- `gridSx` se combina con los estilos de la tabla regla por regla; `gridProps` pasa lo demás al DataGrid.
- `listKey`: la tabla anota su dirección (búsqueda, filtros, orden, página y vista) cada que cambia, para que el detalle
  regrese a la lista tal como estaba (abajo). `useRememberListUrl` queda para las listas que no son `ServerTable` (sus
  filtros los mueve el router).
- `searchDelay`: cuánto espera la búsqueda a que se deje de teclear antes de consultar (350 ms por omisión); más en listas
  pesadas.
- El orden se anuncia: el encabezado de la columna ordenada lleva `aria-sort` («ascending» o «descending») y el lector de
  pantalla dice por cuál columna va y en qué sentido.

Regresar a la lista tal como estaba: la tabla anota su dirección con `listKey` y el `BackButton` del detalle, con la misma
llave, regresa a ella. Por omisión regresa por el historial del navegador; como liga (`mode`) se abre en otra pestaña, se
copia su dirección y el lector de pantalla la anuncia como enlace. Sin nada anotado (llegaron por una liga) va a
`fallbackTo`.

```jsx
<ServerTable prefix="clientes" listKey="clientes" … />                                   // en la lista
<BackButton mode={BACK_BUTTON_MODE.link} listKey="clientes" fallbackTo="/clientes"       // en el detalle
            label="Regresar a los clientes" />
components: {CalcitaBackButton: {defaultProps: {mode: BACK_BUTTON_MODE.link}}}           // o, para toda la app, en el tema
```

## Listas que se ordenan (`/sortable`)

Para una lista chica donde el orden de los renglones es el dato (qué se surte primero, en qué orden pasa la ruta, qué se
hace antes): `SortableTable` es una tabla cuyos renglones se arrastran con el ratón, el dedo o el teclado (espacio, flechas,
espacio), o se mueven un lugar con sus botones «Subir» y «Bajar», con la columna «Orden» 1..n que se renumera sola. Pide `@hello-pangea/dnd`, la misma del tablero kanban. La tabla
de servidor no sirve para esto: en MUI X, ordenar renglones arrastrando es de su versión de paga; esta lista va completa en
el navegador.

```jsx
import {FormSortableField, SortableTable, moveRow} from '@stackcraftmx/calcita/sortable';

// guardar al soltar: si la promesa truena (el servidor dijo que no), el renglón regresa solo a su lugar
<SortableTable rows={orders} ariaLabel="Orden de surtido" getRowLabel={(order) => order.folio}
               columns={[{field: 'folio', headerName: 'Pedido', width: 120}, {field: 'customer', headerName: 'Cliente', flex: 1}]}
               onReorder={async ({rows}) => {
                   await api.put('/packing', rows.map((order, index) => ({order_id: order.id, priority: index + 1})));
                   setOrders(rows);
               }} />

// en un formulario de formik: el valor del campo es la lista en su orden; al soltar, el formulario queda cambiado
<FormSortableField name="stops" ariaLabel="Ruta de reparto" columns={columns} />
// al guardar: values.stops.map((stop, index) => ({branch_id: stop.id, stop: index + 1}))
```

- `onReorder` recibe los renglones ya en su orden nuevo (`rows`), el id del que se movió y de dónde a dónde (desde 0). Si no
  regresa nada, la pantalla pone los renglones nuevos. Si regresa una promesa, la tabla enseña el orden nuevo al instante,
  no deja mover otro mientras se guarda y, si truena, lo regresa a su lugar y el lector de pantalla lo anuncia.
- El error de la lista (una regla de yup sobre el arreglo, o el 422 del servidor con `applyServerProblem`) sale abajo de la
  tabla. Con react-hook-form: `SortableTable` dentro de un `Controller` (`rows={field.value}`,
  `onReorder={({rows}) => field.onChange(rows)}`).
- Las columnas: `width` fijo, o `flex` y `minWidth` para repartirse el espacio libre; abajo de su mínimo, la tabla se desliza
  de lado (en el teléfono). `renderCell(row, {position})` para una celda a la medida. Los renglones conservan su tipo en
  TypeScript.
- Cada renglón trae «Subir» y «Bajar» en la última columna: la regla de accesibilidad pide poder mover sin arrastrar
  (WCAG 2.5.7, para quien no puede sostener y mover el ratón o el dedo). Cada clic mueve un lugar y guarda igual que soltar;
  el foco se queda en el botón aunque el renglón cambie de lugar. `moveButtons={false}` los quita.
- `moveRow(rows, desde, hasta)` mueve desde otra parte de la pantalla (un menú «Mandar al final»). `showPosition={false}`
  quita la columna «Orden»; `disabled` la deja de solo lectura; `texts` y el tema (`CalcitaSortableTable`) cambian lo demás.

## Eventos y textos de cada componente

Cada componente de la casa avisa hacia afuera todo lo que pasa adentro (`onSelect`, `onChange`, `onViewChange`,
`onMenuCollapse`, `onCardComplete`, `onDatesChange`…) y nunca llama un servidor propio: el proyecto decide qué hacer. Así se
mide, se guarda una preferencia en el servidor del proyecto o se conecta un sistema viejo sin tocar Calcita.

Cada texto también se cambia desde afuera: el componente recibe `texts` con la forma de su namespace en los textos del
paquete (`src/locales/es.js`), y `ComponentTexts` los cambia para todo lo que va adentro (un módulo con su propio
vocabulario):

```jsx
<ServerTable texts={{count: {records_one: '{{total}} pedido', records_other: '{{total}} pedidos'}}} … />

<ComponentTexts namespace="table" texts={{emptyState: {title: 'Sin pedidos'}}}>
    <OrdersModule />
</ComponentTexts>
```

Una opción que la pieza no conoce no se pierde en silencio: mientras se programa, la consola avisa una vez por pieza y opción
(`Calcita · ServerTable no conoce la opción «countNoun» y no la usa…`). Sirve sobre todo al pasar pantallas de un sistema que
ya existe, donde las opciones traen otros nombres (`countNoun` es `countLabel`; el `label` de la columna de detalle es
`ariaLabelOf`). En producción no avisa: Vite y Next cambian `process.env.NODE_ENV` al construir la app, y una página sin
empaquetador se toma como producción.

## En un sistema que ya existe

Calcita entra por pedazos en un sistema hecho en PHP, JSP o .NET, sin reescribirlo: cada pedazo es una «isla» de React en
un `<div>` de la página vieja, con su propio `ToolkitProvider`.

- **Sin router:** `createHashNavigation()` pone las pantallas después del `#` (`/app.php#/ventas`): cambiar de pantalla no
  recarga, atrás y adelante funcionan y recargar no le pide nada nuevo al servidor viejo. Con la app bajo un prefijo y sin
  router, `createBrowserNavigation({basePath: '/portal'})`.
- **Su tema de MUI tal cual:** Calcita lee los colores del tema, con o sin variables CSS y con el prefijo que traiga
  (`cssVarPrefix`).
- **Varias islas, cada una con lo suyo:** dos islas pueden ir en idiomas y monedas distintas; `useFormatters()` escribe con
  los de su isla.
- **Un backend que contesta a su manera:** `createApiClient({toProblem, mapResponse})` convierte sus errores a RFC 9457
  (Laravel manda `{message, errors}`) y desenvuelve sus respuestas (`{data: …}`); `onError` recibe cada error en un lugar.
  Una subida con avance (`uploadWithProgress`) regresa la respuesta tal cual: `apiErrorOf(response)` da el mismo `ApiError`.
- **Su marca y su menú:** un logo ancho (`wordmark`) en lugar del cuadrado y el nombre; entradas del menú con liga a otro
  sistema (`href`) o con un ícono ya pintado (`icon`, por ejemplo de iconify); y las ligas de la cuenta (`accountMenuItems`)
  salen también sin sesión, detrás del engrane («Regresar al sistema»).
- **Su `sx` gana:** lo que el proyecto pinte con `sx` les gana a los ajustes de Calcita en claro y en oscuro.
- **Su registro:** `addLogSink` manda cada anotación también a su reporte (Sentry, Datadog, su endpoint).
- **Mejor no parta el código a mano** (`manualChunks`): con las pantallas cargadas al abrirse (rutas perezosas), Vite arma
  solo los archivos que se comparten y lo pesado de una pantalla (la tabla de MUI X, FilePond, formik y yup) baja solo ahí.
  Medido en un sistema real: con el reparto a mano bajaban 1,171 kB en cada pantalla; sin él, 971 kB, ya con su tabla y su
  formulario nuevos. Asignar un paquete a un archivo fijo le gana a la carga perezosa y lo baja en todas las pantallas.
  Si aun así reparte a mano, Calcita va en su propio archivo (junto con lo demás de `node_modules` arma un círculo con MUI y
  la app truena al abrir: «reading 'isValidElementType'») y lo que solo usan algunas pantallas se queda sin asignar:

```js
const LAZY_ONLY = ['filepond', '/@mui/x-', '/nuqs/', '/formik/', '/yup/', '/@stackcraftmx/calcita/dist/DataTable/',
    '/@stackcraftmx/calcita/dist/table.js', '/@stackcraftmx/calcita/dist/forms'];
if (LAZY_ONLY.some((part) => id.includes(part))) return undefined;   // que siga a la pantalla que lo usa
if (id.includes('@stackcraftmx/calcita')) return 'calcita';
```

```jsx
const hashNavigation = createHashNavigation();       // una vez, fuera de los componentes

document.querySelectorAll('[data-calcita="sales"]').forEach((element) => {
    createRoot(element).render(
        <ThemeProvider theme={legacyTheme}>
            <ToolkitProvider language={element.lang || 'es'} navigation={hashNavigation}>
                <SalesOfTheDay onOpen={() => element.dispatchEvent(new CustomEvent('calcita:open-sales', {bubbles: true}))} />
            </ToolkitProvider>
        </ThemeProvider>,
    );
});
```

## Detrás de un proxy con prefijo

Para publicar la app en una ruta y no en un subdominio (`miempresa.com/ventas/`), el prefijo se da una vez al construir,
`ASSET_URL=/ventas`, la misma línea del `.env` del servidor. El proyecto que arma `calcita new` ya lo trae:

1. `vite.config.js`: `base` con el prefijo; Vite se lo pone a sus archivos y a las rutas de `index.html`;
2. el router con el mismo prefijo (`createBrowserRouter(routes, {basename})`): las pantallas siguen escribiendo sus rutas
   desde la raíz;
3. lo de `public/` y `version.json` con `import.meta.env.BASE_URL` (una dirección escrita desde la raíz se rompe detrás del
   proxy) y el manifiesto con rutas relativas;
4. el servidor: cada dirección bajo el prefijo que no sea un archivo regresa su `index.html`.

```nginx
location /ventas/ {
    try_files $uri $uri/ /ventas/index.html;
}
```

Si el prefijo lo decide el servidor al servir la página (Laravel con `config('app.url')`, un proxy con su ruta), se construye
UNA vez con archivos relativos (`ASSET_URL=./`) y la página trae `<base href="/ventas/">`: `documentBasePath()` lo lee al
abrirla (`null` si no hay `<base>`) y el proyecto de `calcita new` ya lo usa para el router y `publicUrlOf`.

## Direcciones con nombre y textos que se juntan solos

Cuando una pantalla lleva a la de otro módulo (el detalle de un cliente regresa a la lista de donde salió), cada módulo
publica sus direcciones en su archivo y un índice las junta; se piden por nombre, sin importar el otro módulo:

```js
// src/app/appPaths.js — el glob tiene que ser un texto literal: Vite lo resuelve al compilar
export const {pathOf} = createPathIndex(import.meta.glob('@/modules/**/paths.js', {eager: true}));

pathOf('admin:profile:detail', {groupId: 2, userId: 7675, tab: 'documentos'})   // '/admin/user/detail/2/7675?tab=documentos'
```

Lo que la ruta pide (`:userId`) se sustituye y lo que sobra va como consulta; un nombre que no existe o una parte que falta
truena y dice qué sí hay. Las direcciones del API de cada módulo, igual: `createPathIndex(glob, {exportName: 'uris'})`.
`fillPath(ruta, partes)` llena una suelta.

Los textos de cada módulo se juntan con `combineTexts`: por idioma y namespace, los objetos de adentro se suman
(`validation.fields` de dos módulos) y un texto repetido entre módulos truena en vez de pisarse.

## La petición de la casa

Todo lo que habla con el servidor pasa por un cliente, armado una vez por proyecto con `fetch` del navegador (sin axios):

```js
import {createApiClient} from '@stackcraftmx/calcita';

export const api = createApiClient({
    baseUrl: '/api/v1',
    csrf: {refreshPath: '/auth/csrf-token'},          // Laravel Sanctum: la cookie XSRF-TOKEN y el reintento del 419
    onUnauthenticated: () => navigate('/sign-in'),    // un 401 a media consulta
});

const orders = await api.get('/orders', {params: {page: 2}, signal});
await api.post('/orders', {customerId: 7});
const {blob, fileName} = await api.download('/orders/export', {onDownloadProgress});
// un archivo que el servidor arma con datos de la pantalla (una plantilla con de quién es): POST con su cuerpo
const template = await api.download('/documents/template', {method: 'POST', body: {companyId: 7}, onDownloadProgress});
```

- Cada petición lleva el idioma vigente (`Accept-Language`): el servidor responde sus mensajes ya traducidos.
- Un error es siempre un `ApiError`: el problema RFC 9457 del servidor con su mensaje ya traducido, su status, su
  `requestId` para soporte y los errores por campo de un 422 (los formularios los ponen en su campo). Sin red es la misma
  forma (status 0); cancelar no es un error.
- Cada respuesta le avisa al aviso de versión nueva qué compilación está publicada (header `X-Frontend-Build`).
- Un Excel que llegó cortado no se entrega (también en una descarga con POST).

Para que la descarga siga mientras la persona trabaja, `startDownload` la pone en el panel de descargas (`DownloadManager`,
montado una vez en la raíz) con su avance, su cancelación y el motivo si falla. El panel va pegado abajo con lo de adentro
arriba de la raya del iPhone y, en el teléfono con barra de pestañas, flota encima de ella. Un lote de varios archivos que cuenta como
**una** descarga dice en cuál va con `onLabelChange`, en el mismo renglón:

```js
startDownload({
    label: t('files.label'),
    request: async ({signal, onDownloadProgress, onLabelChange}) => {
        for (const [position, file] of files.entries()) {
            onLabelChange(t('files.progress', {position: position + 1, total: files.length, name: file.name}));
            // …baja el archivo con {signal, onDownloadProgress}
        }
        return {blob, fileName};   // el lote ya armado en uno solo
    },
});
```

Si se publica otra versión con la pestaña abierta, la pantalla que no se había abierto pide un archivo que ya no existe.
`withChunkRecovery` (de `/react-router`) recarga una vez y `RouteErrorScreen` dice «Hay una versión nueva» con su botón;
sin router de datos, `recoverFromStaleChunk` en el `.catch()` del import y `StaleBuildBoundary` alrededor de las pantallas.

## La cuenta completa: conectar su backend

Entrar (con el segundo paso), «¿Olvidó su contraseña?», elegir una contraseña nueva, Mi perfil (sus datos, seguridad y
preferencias) y la seguridad de la cuenta (llaves de acceso, app autenticadora, códigos de recuperación, sesiones abiertas y
bitácora) vienen hechos en `@stackcraftmx/calcita/account`. El proyecto **solo escribe el conector**: las llamadas a su
backend. Pide `@simplewebauthn/browser` (las llaves de acceso).

```jsx
import {AccountProvider, ProfileScreen, SignInScreen, createRestAccountConnector} from '@stackcraftmx/calcita/account';

// 1. el conector: si el backend sigue el contrato de abajo, es una línea
const accountConnector = createRestAccountConnector(apiClient);

// 2. el proveedor, por fuera de ToolkitProvider (le pasa la regla de permisos de quien está dentro)
<AccountProvider connector={accountConnector}>
    {(canAccess) => <ToolkitProvider canAccess={canAccess} …>…</ToolkitProvider>}
</AccountProvider>

// 3. las pantallas, en sus rutas
{path: '/sign-in', element: <SignInScreen forgotPasswordPath="/forgot-password" logo={<AppLogo />} />}
{path: '/forgot-password', element: <ForgotPasswordScreen signInPath="/sign-in" />}
{path: '/reset-password', element: <ResetPasswordScreen signInPath="/sign-in" />}   // el enlace del correo: ?token=…
{path: '/profile', element: <ProfileScreen />}
```

`useAccount()` da `{session, refreshSession, signOut}` para la barra y las pantallas propias.

**Sin backend todavía:** `createDemoAccountConnector()` de `@stackcraftmx/calcita/account-demo` (todo en el navegador,
con la verificación en dos pasos funcionando con su teléfono de verdad). Con `toQrImageUrl` sale el QR de la app; el
proyecto que arma `calcita new` usa la demostración mientras no tenga `VITE_API_URL` y el REST en cuanto la tiene (la
demostración ni siquiera viaja en lo construido).

**Si el backend es distinto:** se cambia la ruta en `paths` o solo la función que no coincida; TypeScript (o el editor,
con el JSDoc) avisa si una función no regresa lo que piden las pantallas (`AccountConnector`).

```js
const accountConnector = {
    ...createRestAccountConnector(apiClient, {paths: {session: '/me'}}),
    signIn: async ({email, password, remember}) => {
        const response = await apiClient.post('/login', {username: email, password, remember});
        return {secondStep: response.mfa_required ? {methods: ['totp']} : null};
    },
};
```

El contrato REST (`ACCOUNT_REST_PATHS`; llaves en snake_case, errores RFC 9457 con `errors` por campo):

| Petición | Manda | Responde |
|---|---|---|
| `GET /auth/session` | — | `{user: {id, name, email, subtitle, phone}, roles, abilities, labels}`; 401 si nadie está dentro |
| `POST /auth/sign-in` | `{email, password, remember}` | `{second_step: {methods: ['passkey', 'totp', 'recovery_code']} \| null}` |
| `POST /auth/second-step` | `{method: 'totp' \| 'recovery_code', code}` | 204; 401 con `remaining_attempts`, 423 `account_locked` |
| `GET /auth/second-step/passkey-options` | — | las opciones de WebAuthn para firmar |
| `POST /auth/second-step/passkey` | `{credential}` | 204 |
| `POST /auth/sign-out` | — | 204 |
| `POST /auth/forgot-password` | `{email}` | 204, exista o no el correo |
| `POST /auth/reset-password` | `{token, new_password}` | 204 |
| `PUT /account` | `{name, phone}` | `{message?}` |
| `PUT /account/password` | `{current_password, new_password}` | 204 |
| `GET /account/security` | — | `{is_enabled, enabled_at, passkeys: [{id, name, created_at, last_used_at}], totp: {is_enabled, enabled_at}, recovery_codes_remaining}` |
| `POST /account/security/totp` | — | `{secret, qr_image_url}` |
| `POST /account/security/totp/confirm` | `{code}` | `{security, recovery_codes?}` |
| `DELETE /account/security/totp` | `{password}` | `{security}` |
| `GET /account/security/passkeys/registration-options` | — | las opciones de WebAuthn para crear |
| `POST /account/security/passkeys` | `{name, credential}` | `{security, recovery_codes?}` |
| `DELETE /account/security/passkeys/{id}` | `{password}` | `{security}` |
| `POST /account/security/recovery-codes` | `{password}` | `{security, recovery_codes}` |
| `GET /account/sessions` | — | `[{id, browser, platform, is_mobile, started_at, network, is_current}]` |
| `POST /account/sessions/close-others` | — | `{closed}` |
| `GET /account/activity` | — | `[{id, kind, occurred_at, device, network}]` |

Las opciones y la firma de WebAuthn viajan tal cual: las arma y las revisa la librería del servidor (py_webauthn,
@simplewebauthn/server, web-auth/webauthn-lib). Lo que quita protección pide la contraseña; `recovery_codes` se enseña una
sola vez. `kind` de la bitácora es uno de `ACCOUNT_EVENT_KIND`.

## Seguridad de la cuenta (las piezas sueltas)

Las mismas piezas de la cuenta completa, para armar pantallas propias:
- En `/forms`, `TwoStepVerificationCard`: llaves de acceso, app autenticadora y códigos de recuperación. Lo que quita
  protección pide la contraseña. El proyecto conecta las acciones con su API; la tarjeta no sabe del servidor.
- En `/forms`, `SecondStepForm`: el segundo paso al entrar (llave, código de la app o de recuperación), con los intentos
  que quedan.
- `RecoveryCodesDialog`: los códigos se enseñan una vez y no se cierra sin «Ya los guardé»; se copian o se bajan en .txt.
- `SessionsCard`: dónde está abierta la cuenta y «cerrar la sesión en los demás equipos». `ActivityLog`: la bitácora.
- En `/passkeys`, `createPasskey` y `signWithPasskey`: el navegador pide la huella, el rostro o el PIN.

Contra XSS: los textos del servidor se pintan como texto (nunca `dangerouslySetInnerHTML`), `safeInternalPath` solo deja
seguir direcciones de la app en `?next=`, la sesión va en una cookie HttpOnly (sin tokens en `localStorage`) y el CSRF con
la cookie doble de Sanctum. Los ejemplos lo enseñan en Componentes → Seguridad, y la verificación funciona con su
teléfono de verdad en Mi perfil → Seguridad.

## Entrar, Mi perfil y los permisos (el template)

Lo que piden todos los sistemas, listo para conectar a su API:

- `AuthLayout`: la pantalla de entrar, con el logo, una tarjeta al centro y el idioma y claro u oscuro arriba (con
  vidrio, la tarjeta es de vidrio sobre el lienzo de color).
- En `/forms`, `SignInForm`, `ForgotPasswordForm` y `ChangePasswordForm`. Los errores del servidor salen en su lugar.
  «¿Olvidó su contraseña?» no dice si el correo existe, a propósito. La contraseña nueva trae su lista de reglas, que se
  va palomeando (`DEFAULT_PASSWORD_POLICY`: 12 caracteres, minúscula, mayúscula y número; cada proyecto pone la suya).
- `ProfileHeader`: portada, avatar con iniciales, nombre y perfil. `AppearanceSettings`: tamaño de letra, idioma y claro
  u oscuro, los mismos del engrane del teléfono.
- `PermissionMatrix`: los permisos de un perfil por grupo, con «todos» y cuántos tiene. Cada módulo declara los suyos en
  su `menu.js` y `composePermissionGroups` los junta: no hay lista central.
- `MetricCard` con `trend`: cuánto cambió contra el periodo anterior, en verde si es bueno y en rojo si es malo.

```jsx
<AuthLayout logo={<Logo />} title={t('auth:signIn.title')} description={t('auth:signIn.subtitle')}>
    <SignInForm onSubmit={(values) => api.signIn(values)} forgotPasswordPath="/forgot-password" />
</AuthLayout>

// modules/orders/menu.js
export const permissions = [
    {key: 'orders.view', labelKey: 'orders:permissions.view', descriptionKey: 'orders:permissions.viewDescription'},
    {key: 'orders.cancel', labelKey: 'orders:permissions.cancel'},
];

// la pantalla de perfiles
const groups = composePermissionGroups(import.meta.glob('@/modules/*/menu.js', {eager: true}), t);
<PermissionMatrix groups={groups} value={profile.abilities} onChange={setAbilities} />
```

Los ejemplos lo traen armado: entrar (con «Entrar como…» para los tres perfiles de prueba), «¿olvidó su contraseña?»,
elegir una contraseña nueva, Mi perfil (sus datos, seguridad y preferencias), Perfiles y permisos (al guardar los de su
propio perfil, el menú cambia en ese momento) y un tablero con tarjetas, gráficas y los últimos pedidos.

## Next.js (App Router)

El paquete ya viene marcado para Next: los componentes llevan `'use client'` y lo puro (formatos, `Money`, permisos,
menú, diccionarios) no lleva marca, así que también corre en los componentes de servidor. Lo que se conecta:

```jsx
// app/layout.jsx (servidor)
<html lang="es" suppressHydrationWarning>
    <body>
        <InitColorSchemeScript attribute="class" />            {/* claro u oscuro antes de pintar, sin brinco */}
        <AppRouterCacheProvider>                               {/* @mui/material-nextjs/v16-appRouter */}
            <AppProviders>{children}</AppProviders>             {/* 'use client': tema, ToolkitProvider y AppLayout */}
        </AppRouterCacheProvider>
    </body>
</html>

// AppProviders.jsx ('use client')
<ToolkitProvider navigation={nextNavigation} …>              {/* de @stackcraftmx/calcita/next */}
```

- El servidor calcula con las piezas puras y le pasa TEXTO al cliente (`money.toJSON()`): lo que cruza del servidor al
  navegador tiene que ser JSON.
- Zona y moneda del servidor con `configureToolkit({timeZone, currency})` una vez (son de toda la app; sin eso, en un
  contenedor la zona es UTC). El idioma NO: cambia por persona y vive en el cliente.
- Los `menu.js` se descubren con `require.context` (Next no tiene `import.meta.glob`).
- El «Regresar» de `BackButton` no sabe a dónde regresa (Next no guarda el índice del historial que pone react-router):
  regresa a la última lista anotada o a `fallbackTo`.


## Formularios

Cada campo tiene su vista suelta en la puerta principal (`TextInput`, `SelectInput`, `NumberInput`, `CatalogInput`,
`ColorInput`; sirven sin formulario; `SelectInput` y `CatalogInput` aceptan varias opciones con `multiple`) y su conexión: a formik en `/forms` y a react-hook-form en `/react-hook-form`, con
los mismos nombres. Cambiar de librería es cambiar el import.

```jsx
import {Form, Formik, FormNumberField, FormProblemAlert, FormTextField, SubmitButton, Yup, applyServerProblem} from '@stackcraftmx/calcita/forms';

<Formik initialValues={{name: '', credit_limit: ''}} validationSchema={schema}
        onSubmit={async (values, helpers) => {
            try { await api.save(values); } catch (error) { applyServerProblem(error, {...helpers, values}); }
        }}>
    <Form noValidate>
        <FormProblemAlert />
        <FormTextField name="name" label="Nombre" />
        <FormNumberField name="credit_limit" label="Límite de crédito" prefix="$" />   {/* viaja '50000.00' */}
        <SubmitButton>Guardar</SubmitButton>
    </Form>
</Formik>
```

formik y yup los instala el proyecto (`pnpm add formik yup`); `Formik`, `Form` y `Yup` también se pueden importar de
`@stackcraftmx/calcita/forms`, que es la misma copia (el `Formik` de Calcita es el de formik con el esquema a la vista de los
campos, para lo obligatorio). `FormWizard` parte un formulario en pasos, con pasos opcionales (hay uno para formik y otro para
react-hook-form); los ejemplos traen los dos. `hideBackOnFirstStep` no pinta «Anterior» en el primer paso (por omisión sale
apagado, como antes).

Un paso que todavía no se puede dejar (faltan documentos obligatorios) lo dice con `steps[].nextDisabledReason`, ya traducido:
«Siguiente» se ve apagado y no avanza, y el motivo sale en un aviso al pasar el cursor o al llegar con Tab; en el teléfono va
escrito arriba de los botones. En el último paso se apaga el de enviar, y con `stepSelection` `checked` tampoco se salta a un
paso de adelante. Con `null`, como siempre. `WizardLayout` suelto lo recibe como `nextDisabledReason` (en el último paso el
botón de enviar es suyo: apáguelo usted).

```jsx
const missing = DOCUMENTS.filter(({field, required}) => required && !values[field]).length;
const steps = [
    {key: 'documents', label: 'Documentos', content: <DocumentsSection />,
     nextDisabledReason: missing > 0 ? `Faltan ${missing} documentos obligatorios` : null},
    …
];
```

En un paso largo (una tabla de 25 renglones), bajar hasta el fondo para avanzar o regresar cansa: `actionsPlacement`
(`WIZARD_ACTIONS_PLACEMENT`) pone los botones arriba de los campos (`top`) o arriba y abajo (`both`); por omisión, abajo
(`bottom`), como siempre. Con las dos, cada botonera es un grupo con su nombre («Botones del paso, arriba» y «…, abajo»,
`common.wizard.actionsTop` / `actionsBottom`), cada «Siguiente» apagado lleva su propio motivo y el aviso del servidor sale una
sola vez, junto a los de abajo. En vertical, «arriba» es dentro del paso abierto, bajo su título. Para todos los asistentes,
una vez en el tema: `components: {CalcitaWizardLayout: {defaultProps: {actionsPlacement: 'both'}}}`.

```jsx
<FormWizard steps={steps} submitLabel="Enviar solicitud" actionsPlacement={WIZARD_ACTIONS_PLACEMENT.both} />
```

El `onChange` y el `onBlur` que la pantalla le pase a un campo de formik o de react-hook-form también corren, después de los
del formulario y con el valor nuevo: `<FormSelectField name="kind" … onChange={(kind) => loadRatesFor(kind)} />`. Antes los
del formulario los pisaban sin avisar.

Para editar un registro de varios pasos (se entra a corregir un dato suelto, no a recorrer todo), el mismo `FormWizard`:

```jsx
<FormWizard steps={steps} submitLabel="Guardar cambios"
            initialStepKey={review.stepKey}                   // abre en el paso que dice el servidor
            orientation={WIZARD_ORIENTATION.vertical}         // un paso debajo del otro, con sus campos adentro
            stepSelection={WIZARD_STEP_SELECTION.free}        // los títulos se pulsan: salta directo (o .checked: solo sin errores)
            onStepChange={(stepKey) => setSearchParams({step: stepKey})} />
```

Con los títulos que se pulsan, la palomita de un paso la pone la pantalla (`steps[].completed`): «antes» ya no quiere decir
«hecho». Al enviar, el formulario regresa al primer paso con error, como siempre. Sin estas opciones se porta igual que
antes. `WizardLayout` suelto acepta lo mismo (`orientation`, `onStepSelect`); `skippedKeys` y `onSkip` ya no son obligatorios.

Para que el formulario se vea como los de Apple (Ajustes, la hoja «Nuevo evento» de Calendario), los campos van dentro de
una `FormSection`: cada uno se vuelve un renglón, con la etiqueta a la izquierda y el valor a la derecha, sin la caja de
MUI. Son los mismos campos, sin cambiarles nada; las listas llevan su ⌃⌄ y la fecha va en una cápsula. `FormRow` es el
renglón suelto para lo demás (un interruptor, un texto).

```jsx
import {FormRow, FormSection} from '@stackcraftmx/calcita';

<FormSection title="Contacto" footer="Con el correo le avisamos de cada pedido.">
    <FormTextField name="name" label="Nombre" placeholder="Nombre y apellidos" />
    <FormTextField name="email" label="Correo" type="email" />
    <FormRow label="Avisos por correo"><Switch /></FormRow>
</FormSection>
```

Los campos pueden ir directo dentro de la `FormSection` o dentro de lo que la pantalla necesite (un Grid de dos columnas, un
Stack, un componente propio): cada renglón dibuja su propia línea arriba y la de hasta arriba la esconde la tarjeta.

En el teléfono la etiqueta se lleva el 38 % del renglón y un nombre largo se parte en tres renglones: con
`labelPlacement={FORM_LABEL_PLACEMENT.topOnPhone}` la etiqueta sube arriba del campo por debajo de `sm`, y en pantallas más
anchas sigue a la izquierda. Por omisión `side`, como antes. Para todos los formularios, una vez en el tema:
`components: {CalcitaFormSection: {defaultProps: {labelPlacement: 'topOnPhone'}}}`.

La columna de las etiquetas mide el 38 % del renglón hasta 200 px. Una lista de documentos lleva nombres largos y a la derecha
solo los botones del cargador: con `labelWidth={FORM_LABEL_WIDTH.auto}` el nombre se lleva lo que sobre y el campo solo lo que
ocupa. También acepta un ancho (`'320px'`, `'50%'` o un número en px). Va por sección: las demás de la pantalla no cambian.
En el teléfono lo que sobra es poco: con `auto`, mejor junto con `labelPlacement={FORM_LABEL_PLACEMENT.topOnPhone}`.
Como las demás piezas, `FormSection` acepta `sx`.

```jsx
<FormSection title="Expediente" labelWidth={FORM_LABEL_WIDTH.auto} labelPlacement={FORM_LABEL_PLACEMENT.topOnPhone}>
    {DOCUMENTS.map(({field, label}) => <FormFileUploadField key={field} name={field} label={label} upload={uploadDocument} />)}
</FormSection>
```

### Lo obligatorio, a la vista

Un campo con `required` lleva un asterisco en su etiqueta, en los 17 campos de la casa (texto, número, listas, catálogo,
color, casillas, transferencia, máscara, las cuatro fechas, archivos, imagen, adjuntos y texto con formato). El asterisco va
en el estilo de la etiqueta y no como texto: la etiqueta sigue diciendo lo mismo (así la siguen encontrando
`getByLabel('Nombre', {exact: true})` y `getByLabelText('Nombre')`) y el lector de pantalla no dice «asterisco»; el campo
dice que es obligatorio con `required` (como en MUI) o, donde el navegador no sabe revisarlo, con `aria-required`.

Con formik, el asterisco puede salir del mismo esquema de yup que revisa el formulario, sin marcar cada campo a mano:

```jsx
<ToolkitProvider requiredFromSchema>   {/* una vez, en la raíz */}
```

Cuenta lo que yup describe como no opcional (`.required()`, `.defined()`) y una lista con `.min(1)`; las condiciones
(`.when`) se resuelven con los valores de ese momento. Lo que la pantalla diga con `required` gana. formik no les comparte el
esquema a sus campos: el `Formik` de `@stackcraftmx/calcita/forms` lo hace solo; con el de `'formik'`, envuelva los campos en
`<FormSchemaProvider schema={schema}>`. Con react-hook-form el esquema queda dentro del resolver: ahí cada campo lleva su
`required`. La regla sin React: `isRequiredInSchema(schema, 'contacts.2.email', values)`.

Como en MUI, `required` también lo revisa el navegador al enviar si el `<Form>` no lleva `noValidate`: póngaselo para que solo
revise yup (en el idioma de la app). El asterisco se cambia desde el tema (`label: {'&[data-required]::after': {…}}` de
`CalcitaFieldFrame` y `CalcitaFormRow`) o con el texto `common.form.requiredMark`.

### Mensajes de error propios (sin tocar el esquema)

Los mensajes de `buildYupLocale()` son llaves que se traducen al pintarse, y cada uno lleva **su regla y su campo**. Cuando
el negocio pide un mensaje muy específico no hace falta tocar el esquema ni los mensajes de Calcita. El primero que exista
gana:

1. el de la pantalla, en el campo: `<FormTextField name="rfc" messages={{matches: 'El RFC lleva 12 o 13 caracteres'}} />`;
2. el de los textos del proyecto para ese campo y esa regla, en todas las pantallas:
   `{es: {validation: {fields: {rfc: {matches: 'El RFC lleva 12 o 13 caracteres'}}}}}` (dentro de una lista,
   `contacts[2].email` busca `contacts.email`);
3. el general de Calcita (o el del esquema: `.required({key: 'clientes:rfcObligatorio'})`).

Los textos pueden decir el nombre del campo: `{{label}}` (el de `.label('RFC')` del esquema o, si no, la etiqueta del campo).

**Un sistema que ya existe** con su propio `setLocale` de yup: Calcita entiende sola `{key, values}`, `{msg, values}` (la de
muchos sistemas con i18next), `{message: 'texto'}`, el error entero de react-hook-form y un texto ya escrito. Para otra
forma, una función en el proveedor; los esquemas viejos entran sin reescribirse:

```jsx
<ToolkitProvider readValidationMessage={(error) => (error?.codigo ? {key: `legado:${error.codigo}`, values: error.datos} : undefined)}>
```

Una forma que no entiende no se pinta como «[object Object]»: sale el mensaje general y se avisa en la consola. Un campo
propio del proyecto usa lo mismo con `useValidationText({label, messages})`.

Reglas listas, con su mensaje en el idioma activo: `sameAsFieldRule('password', {otherLabel: 'la contraseña'})` (confirmar
una contraseña, una CLABE o un correo), `percentRule({max: 30})` y, en `/mexico`, `postalCodeRule()` junto a `rfcRule()`,
`curpRule()` y `clabeRule()`.

### Campos con máscara

`MaskedInput` (y `FormMaskedField` en `/forms` y `/react-hook-form`) es el campo de texto de la casa con una máscara: mientras
se escribe se ven los separadores («555 123 4567») y al formulario llega el valor limpio («5551234567»). Pegar un número con
otros separadores también sirve. Las de siempre vienen con nombre en `INPUT_MASK` (`phone`, `postalCode`, `clabe`, `card`,
`rfc`, `curp`, `uuid`); una propia es un patrón donde `9` es un dígito, `A` una letra, `X` letra o dígito y `H` hexadecimal
(`mask="AAA-9999"`). El RFC y la CURP solo se filtran y se pasan a mayúsculas mientras se escriben.

```jsx
<FormMaskedField name="phone" mask={INPUT_MASK.phone} label="Teléfono" placeholder="555 123 4567" />
<FormMaskedField name="clabe" mask="clabe" label="CLABE" />
```

### Fechas y horas

Cuatro campos en `/date-pickers`, con los selectores de MUI X. Cada uno viaja en texto con una sola forma y se ve en el
idioma de la persona; la pantalla no convierte nada:

| Campo (suelto · formik) | Para qué | Viaja |
|---|---|---|
| `DateInput` · `FormDateField` | una fecha de calendario (un nacimiento, una entrega) | `'2026-11-01'` |
| `DateTimeInput` · `FormDateTimeField` | un momento que pasa una vez (un envío programado, una cita) | `'2026-11-01T18:30:00Z'`, en UTC |
| `TimeInput` · `FormTimeField` | una hora del día sin fecha (un horario) | `'09:30'`, de 24 horas |
| `MonthInput` · `FormMonthField` | el mes de un reporte o de un cierre | `'2026-11'` |

La fecha con hora se ve en la zona del proyecto (`ToolkitProvider timeZone`) con el nombre de la zona abajo («Hora estándar
central»), para que nadie dude en qué hora está escribiendo; `timeZone` la cambia en un solo campo (la hora de una
sucursal) y el momento que viaja es el mismo. La hora sale de 24 horas o con a. m. y p. m. según `ToolkitProvider
hourCycle`, y viaja igual. Lo que el selector de MUI X acepta y aquí no tiene nombre va en `pickerProps`; ahí también
`format` y `ampm` ganan a los de la casa. `format` también va directo (`<DateInput format="DD/MMM/YYYY" />` enseña
«16/jul/2029»; con el mes en letras no hay dudas entre día y mes), la ayuda del campo vacío sale del mismo formato
(«DD/MMM/AAAA») y lo que viaja no cambia. Piden `pnpm add @mui/x-date-pickers dayjs`.

```jsx
import {FormDateTimeField, FormMonthField, FormTimeField} from '@stackcraftmx/calcita/date-pickers';

<FormDateTimeField name="visitAt" label="Fecha y hora" disablePast />
<FormTimeField name="opensAt" label="Abre a las" minTime="07:00" maxTime="21:00" />
<FormMonthField name="billingMonth" label="Se cobra en" disableFuture />
```

Con react-hook-form, el campo suelto va dentro de un `Controller` (la puerta de fechas no pide react-hook-form).

Los minutos van de uno en uno (MUI X trae de 5 en 5); `minutesStep` los cambia. Para algo que se publica con
anticipación y dura un mínimo (una promoción, una venta especial), el inicio lleva `minimumMinutesFromNow` (el mínimo se recorre
solo con el reloj mientras la pantalla está abierta) y el fin `minDateTime={instantPlusMinutes(startsAt, 30)}`; en yup,
las mismas reglas con su mensaje. El servidor vuelve a revisar: entre llenar el formulario y guardarlo pasa el tiempo.

```jsx
import {FormDateTimeField, instantPlusMinutes, minutesAfterRule, minutesFromNowRule} from '@stackcraftmx/calcita/date-pickers';

const schema = Yup.object({
    startsAt: Yup.string().required().test(minutesFromNowRule(5)),
    endsAt: Yup.string().required().test(minutesAfterRule('startsAt', 30)),
});

<FormDateTimeField name="startsAt" label="Empieza" minimumMinutesFromNow={5} />
<FormDateTimeField name="endsAt" label="Termina" minDateTime={instantPlusMinutes(values.startsAt, 30)} />
```

Para armar a mano un momento en otra zona («mañana a las 18:00 en México»), `zonedDayjs()` da el dayjs de Calcita con
las zonas ya puestas, sin importar sus complementos de su lado. Se llama cada vez que se usa: Calcita no los deja puestos
al importar.

```js
import {INSTANT_FORMAT, zonedDayjs} from '@stackcraftmx/calcita/date-pickers';

zonedDayjs().tz('2026-11-23 18:00', 'America/Mexico_City').utc().format(INSTANT_FORMAT);  // '2026-11-24T00:00:00Z'
```

### Renglones que se repiten

`FormRepeatingFields` (de formik y de react-hook-form, con el mismo uso) pinta una lista del formulario: cada renglón con
su número y «Quitar», y «Agregar» al final. `minRows` (por omisión 1: con el mínimo, «Quitar» limpia el renglón) y
`maxRows`; si un renglón se puede quitar lo decide la pantalla (`removeBlockedReason` da el motivo, `confirmRemove` pide
confirmar uno guardado). En escritorio los campos de un renglón van lado a lado (`columns`) y en el teléfono uno debajo de
otro. Las reglas de listas marcan el error en SU renglón:

```jsx
import {FormNumberField, FormRepeatingFields, Yup, listTotalAtMostRule, orderedInListRule, uniqueInListRule} from '@stackcraftmx/calcita/forms';

const schema = Yup.object({
    prices: Yup.array().of(Yup.object({
        min_quantity: Yup.string().required()
            .test(uniqueInListRule('prices', 'min_quantity'))      // «Ya está en el renglón 2»
            .test(orderedInListRule('prices', 'min_quantity')),    // «Debe ir entre 10 (renglón 1) y 50 (renglón 3)»
    })),
    split: Yup.array().test(listTotalAtMostRule('amount', (values) => values.credit_limit)),  // con Money, sin floats
});

<FormRepeatingFields name="prices" label="Precios por volumen" emptyRow={{min_quantity: '', unit_price: ''}} maxRows={6}
                     renderRow={({nameOf}) => (<>
                         <FormNumberField name={nameOf('min_quantity')} label="Desde (piezas)" decimals={0} />
                         <FormNumberField name={nameOf('unit_price')} label="Precio" prefix="$" />
                     </>)} />
```

### Elegir varios

Tres formas, según cuántas opciones hay, y cada una con su versión de formik y de react-hook-form:

| Pieza | Para qué | Opciones de varias |
|---|---|---|
| `CheckboxGroupInput` · `FormCheckboxGroupField` | pocas opciones a la vista (los canales de aviso) | `selectAll`, `row`, `options[].description` |
| `SelectInput` · `FormSelectField` con `multiple` | una lista corta (los días) | `selectAll`, `checkboxes` |
| `CatalogInput` · `FormCatalogField` con `multiple` | un catálogo largo con buscador (los estados) | `selectAll` (con algo buscado, «Elegir los N que coinciden»), `checkboxes`, `limitTags` |
| `TransferListInput` · `FormTransferListField` | elegir muchos viendo qué quedó de cada lado (compradores, sucursales) | `availableTitle`, `chosenTitle`, `searchable`, `listHeight` |

«Elegir todos» lleva su casilla a medias cuando hay algunos elegidos y no cuenta las opciones apagadas (`disabled`). La
lista de transferencia va fuera de una FormSection: necesita el ancho completo.

Un 422 del servidor en `contacts.2.email` llega a ese renglón (`applyServerProblem`). Con formik, el error de toda la lista
(el tope) sale cuando los renglones ya no tienen errores: formik guarda los dos en el mismo lugar; para verlo mientras se
escribe va un resumen en vivo en `footer` con `listTotalOf`.

## Subir archivos

Dos zonas para soltar archivos con el mismo uso: la de la puerta principal, con puro MUI (un archivo), y la de
`/filepond` (varios archivos, animaciones, avance por archivo). Cambiar de una a otra es cambiar el import. Las dos solo
eligen; la pantalla sube con `uploadWithProgress` (el avance real de la subida) y sigue la subida con `uploadMachine`.

```jsx
import {FileDropzone, buildUploadActors, uploadMachine, uploadWithProgress} from '@stackcraftmx/calcita';

<FileDropzone value={file} onChange={setFile} accept="excel" maxSize="10 MB" busy={isUploading}
              actions={<Button onClick={() => send({type: 'UPLOAD', input: {file}})}>Importar</Button>} />
```

`accept` acepta nombres (`'excel'`, `['pdf', 'image']`) o lo de siempre del input (`'.xlsx,.xls'`); `maxSize` va en bytes
o con unidades (`'10 MB'`, en base 1000 como el navegador).

Para otros acomodos, con las mismas reglas y los mismos avisos:

| Pieza (suelta · formik y react-hook-form) | Para qué | Al formulario llega |
|---|---|---|
| `FileInput` · `FormFileField` | un archivo del tamaño de un campo (la constancia, el contrato) | el `File`, lo ya guardado (`{name, size}`) o `null` |
| `AttachmentsInput` · `FormAttachmentsField` | varios, como en un correo: «Adjuntar» y un chip por archivo | la lista (nuevos y guardados) |
| `ImageInput` · `FormImageField` | una foto con su vista previa, en círculo o recuadro | el `File`, la dirección de la guardada o `null` |
| `TemplateDownloadButton` | «Descargar la plantilla» (un archivo fijo con `href` o su API con `request`) | — |

Los cuatro cargadores aceptan `template` para poner «Descargar la plantilla» junto a su botón, y `AttachmentsInput` suma
`maxFiles` y `maxTotalSize`. El motivo de un archivo rechazado sale junto al campo, en rojo, hasta el siguiente intento; con
`onReject` la pantalla decide qué hacer. Para armar uno propio (una tarjeta, un botón en la barra) está `useFilePicker`, que da
el input, abrir la ventana, soltar encima y la revisión: el motivo sale en un aviso o, con `rejectionInField`, llega en
`rejectionText` para pintarlo junto a su campo.

```jsx
import {AttachmentsInput, FileInput} from '@stackcraftmx/calcita';

<FileInput label="Constancia fiscal" value={file} onChange={setFile} accept="pdf" maxSize="2 MB"
           template={{href: '/plantillas/constancia.pdf'}} />
<AttachmentsInput value={files} onChange={setFiles} accept={['pdf', 'image']} maxFiles={5} maxTotalSize="10 MB" />
```

### El cargador mini: sube en cuanto se elige

Los de arriba solo eligen y el archivo viaja con el formulario. `FileUploadInput` (y `FormFileUploadField` de formik y de
react-hook-form) SUBE el archivo en cuanto se elige, en su renglón: para una lista de documentos (lo que pide una solicitud,
el expediente de un cliente). Enseña su estado (Por cargar, Subiendo 40 %, Procesando, Cargado, No se cargó), «Cargar» que ya
cargado dice «Sustituir», bajar el subido y quitarlo, y abajo el avance en palabras o el motivo del error. Al formulario
llega solo el id que da el servidor (`''` mientras sube): `Yup.string().required()` pide el documento.

```jsx
import {FormFileUploadField} from '@stackcraftmx/calcita/forms';

<FormFileUploadField name="identification_file_id" label="Identificación oficial" accept={['pdf', 'image']} maxSize="5 MB"
                     upload={(file, {signal, onUploadProgress, idempotencyKey}) => documentsApi.upload(file, {signal, onUploadProgress, idempotencyKey})}
                     download={(fileId, transferOptions) => documentsApi.download(fileId, transferOptions)} />
```

`upload` es la subida del proyecto (`uploadWithProgress`, axios o su cliente) y `idOf` dice qué guardar de la respuesta (por
omisión `result.id`). Lo del negocio (Aprobado, Falta información) va junto al estado con `actions`, y `onStatusChange`
dice en qué va cada renglón para contar «2 de 3 cargados».

### Por trozos, con FilePond

Para archivos grandes o servidores que solo reciben por trozos: la zona de `/filepond` con `createPondServer` sube cada
archivo con el protocolo de trozos de FilePond (un POST da el folio, cada trozo va en su PATCH a `patchUrl` + folio, uno
detrás de otro, y un HEAD dice hasta dónde llegó para retomar). Las opciones llevan los nombres de FilePond, así que un
backend que ya recibía trozos de FilePond no cambia.

```jsx
import {FileDropzone, createPondServer} from '@stackcraftmx/calcita/filepond';

const backupServer = createPondServer({
    url: '/upload',
    patchUrl: '/upload?patch=',
    headers: {Authorization: `Bearer ${token}`, 'X-Upload-Context': JSON.stringify({branch: 'Querétaro'})},
    // un backend que contesta {message, errors} en lugar de RFC 9457: la tarjeta enseña el title
    toProblem: (body) => ({title: body.message, detail: body.message, errors: body.errors}),
});

<FileDropzone value={file} onChange={setFile} server={backupServer} apiRef={pondApi}
              chunkUploads chunkForce chunkSize="1 MB" chunkRetryDelays={[500, 1000, 3000]}
              pondProps={{maxParallelUploads: 1}} />
```

- La barra es honesta: cuenta lo que el servidor ya guardó y no dice 100 % hasta que guardó el último trozo (hay servidores
  que esperan medio segundo por trozo). Nunca regresa, ni cuando un trozo se reintenta.
- Un trozo sin respuesta o con 5xx se reintenta con las esperas de `chunkRetryDelays` (`null` o `[]`, sin reintentos); un 4xx
  es el servidor diciendo que no y su motivo sale en la tarjeta en seguida. Con el botón de reintentar de la tarjeta, sigue
  desde el último trozo completo, con el mismo folio.
- `chunkSize` va en bytes o con unidades, como `maxSize` (por omisión 5 MB, el de FilePond); `chunkForce` manda por trozos
  también lo chico.
- El `server` puede llegar después (armarlo al oprimir «Subir»): mientras no está, los archivos se eligen y se quitan como
  siempre, y los trozos se prenden cuando llega.
- Los headers van en las tres peticiones y por trozos viajan en UTF-8 (el nombre del archivo también): páselos como texto
  normal. Un sistema que los convertía a mano para una versión vieja de FilePond (`unescape(encodeURIComponent(...))`) ya no
  debe hacerlo: convertidos dos veces, los acentos llegan rotos.
- `sendRequest` cambia por dónde viaja cada petición (su cliente, o uno de mentira para probar sin servidor); por omisión es
  `uploadWithProgress`, que ahora también acepta `method`.
- `pondProps` pasa cualquier otra opción de FilePond tal cual. Lo que la zona ya maneja gana (los tipos y pesos, los textos,
  el candado de `disabled`/`busy`), y sus eventos (`onupdatefiles`, `onprocessfile`, `onwarning`, `onerror`, `beforeAddFile`)
  corren después de los de la zona.

El cargador mini también sube por trozos: `createChunkedUpload` arma la función `upload` de `FileUploadInput` y
`FormFileUploadField` con el mismo protocolo, las mismas opciones (`patchUrl`, `chunkSize`, `chunkRetryDelays`, `headers`,
`toProblem`, `sendRequest`) y sus estados de siempre. Con el último byte enviado la barra llega a 100 % y el renglón dice
«Procesando» hasta que el servidor guardó el último trozo; al renglón llega el folio como id.

```jsx
import {FileUploadInput, createChunkedUpload} from '@stackcraftmx/calcita';

const uploadBackup = createChunkedUpload({url: '/upload', patchUrl: '/upload?patch=', chunkSize: '1 MB',
    toProblem: (body) => ({title: body.message, detail: body.message, errors: body.errors})});

<FileUploadInput label="Respaldo de la base" value={backupId} onChange={setBackupId} upload={uploadBackup} />
```

Todo va por trozos (uno chico, en un solo trozo). Si solo los grandes deben ir así, la pantalla elige:
`upload={(file, options) => (file.size > LIMITE ? uploadBackup : subidaNormal)(file, options)}`.

## Documentos, avisos legales y cuenta regresiva

- `PdfViewerDialog`: un PDF en una ventana con el visor del navegador (sin librerías), con «Abrir en otra pestaña» y
  «Descargar» siempre a la vista (en el iPhone el visor dentro de la página enseña solo la primera hoja). `src` es la
  dirección o el archivo (un Blob de su API).
- `CookieNotice`: el aviso de cookies abajo, hasta que se acepta ESA versión en el navegador; no bloquea la pantalla.
  `useCookieConsent` para pintar uno propio.
- `TermsAcceptanceDialog`: aceptar los términos antes de seguir; pide leerlos hasta el final, marcar la casilla y «Acepto»,
  y no se cierra con Escape. Quién aceptó qué versión lo registra su API en `onAccept` (la ventana espera y, si falla, dice
  el motivo).
- `Countdown`: «02:14:30» hasta un momento, con días cuando faltan, lo que dice al llegar a cero y `onComplete`;
  `useCountdown` da las partes para pintarla a su manera.

```jsx
<CookieNotice version="2026-11" policyHref="/legal/cookies" />
<TermsAcceptanceDialog open={!session.terms.accepted} version={session.terms.current} onAccept={({version}) => api.acceptTerms(version)}
                       onDecline={signOut}>
    <TermsText />
</TermsAcceptanceDialog>
<Countdown until={registration.closes_at} onComplete={reloadRegistration} completedText="Cerradas" />
```

## Texto con formato

`@stackcraftmx/calcita/rich-text` trae el editor con Tiptap: estilo (texto, título, subtítulo), negrita, cursiva,
subrayado, tachado, listas, cita, código, ligas, alineación, quitar el formato y deshacer, con contador si hay `maxLength`.
Viaja HTML; vacío es `''` (así `required()` funciona). Las ligas solo con https, http, mailto o tel (un dominio suelto se
completa con https://). `RichTextView` enseña lo guardado pasándolo por el mismo esquema del editor: un `<script>`, un
`onclick` o una liga `javascript:` no llegan a la página.

```jsx
import {FormRichTextField, RICH_TEXT_FEATURE, RichTextView} from '@stackcraftmx/calcita/rich-text';

<FormRichTextField name="notes" label="Notas" maxLength={2000}
                   features={[RICH_TEXT_FEATURE.bold, RICH_TEXT_FEATURE.bulletList, RICH_TEXT_FEATURE.link]} />
<RichTextView value={order.notes} />
```

Para lo que la barra no trae: `toolbarActions` (botones propios), `onEditorReady` (el editor de Tiptap) y `extensions`
(extensiones de Tiptap del proyecto). Pesa unos 420 kB (134 kB comprimido) y solo se baja en las pantallas que lo usan.

## México: RFC, CURP, CLABE, e.firma y facturas

`@stackcraftmx/calcita/mexico` trae lo que casi cualquier sistema en México pide (pide `jsrsasign` solo para abrir la llave):

- `isValidRfc`, `isValidCurp`, `isValidClabe`: la forma, que la fecha exista y el dígito verificador (el del RFC, con
  `{strict: true}`). En yup, como reglas con su mensaje: `Yup.string().test(clabeRule())`.
- `readCfdi(xmlText)` / `readCfdiFile(file)`: la factura (CFDI 3.3 y 4.0) leída del XML, con los montos en texto para
  `Money`; `null` si no es factura. `CfdiSummary` la enseña, con el aviso si no es para su RFC o si no está timbrada.
- `EfirmaFields`: el .cer, el .key y la contraseña. El certificado se lee en el navegador (`readCertificate`: RFC, CURP, nombre,
  número de certificado, vigencia) y avisa si venció o es de otro RFC. «Revisar la e.firma» abre la llave con su contraseña y
  comprueba que es la del certificado, también en el navegador (`verifyEfirmaKey`, con jsrsasign, que se baja hasta que se
  usa: la llave del SAT va cifrada con 3DES y el navegador no lo trae), y dice el motivo de un «no». Con `onVerifyKey` la
  revisión la hace su API. Calcita no manda la llave a ningún lado.

```jsx
import {CfdiSummary, EfirmaFields, clabeRule, readCfdiFile} from '@stackcraftmx/calcita/mexico';

const cfdi = await readCfdiFile(file);  // null si no es factura
<CfdiSummary cfdi={cfdi} expectedReceiverRfc={company.rfc} />
<EfirmaFields value={efirma} onChange={setEfirma} expectedRfc={company.rfc} />   {/* revisa la llave en el navegador */}
```

Revisan la forma y leen los archivos; si el RFC existe, si la factura sigue vigente y si la llave abre lo dice su servidor.

## Dinero sin problemas de decimales

En JavaScript `0.1 + 0.2` da `0.30000000000000004`. `Money` guarda los montos en centavos enteros (como el Money de PHP
con bcmath y el de Go con int64), así que las sumas siempre cuadran al centavo:

```js
import {MONEY_ROUNDING, Money} from '@stackcraftmx/calcita/money';

const total = Money.fromString(order.total).plus(Money.fromNumber(order.shipping)); // del API, en texto o número
const withTax = total.times('1.16');                                               // redondea una vez, al centavo
const perPayment = total.dividedBy(3, {rounding: MONEY_ROUNDING.halfEven});        // redondeo bancario
total.format();  // "$1,234.50", en el idioma y la moneda de ToolkitProvider
total.amount();  // "1234.50", lo que se le manda al API
```

Los decimales salen de la moneda (`MXN` 2, `JPY` 0, `KWD` 3) y se pueden cambiar con `{currency, decimals}`. Truena en
vez de perder centavos: un texto que no es número, decimales de más, mezclar monedas o usar `+` y `>` en lugar de
`plus` e `isGreaterThan`.

## Desarrollo del paquete

Se trabaja con Node 22 y pnpm, las dos versiones fijadas en el paquete: `nvm use` toma la de `.nvmrc`, Volta la toma
sola de `package.json`, y Corepack (viene con Node 22) baja la versión de pnpm que dice `packageManager`.

```bash
nvm use
pnpm install
pnpm test        # pruebas sin navegador (node --test)
pnpm run build   # dist/ con un archivo por módulo y sus tipos en dist/types
pnpm run check   # pruebas, build, cada componente pintado con el tema por omisión de MUI, el CLI, un proyecto en TypeScript y los ejemplos
pnpm run check:a11y  # accesibilidad: axe en cada pantalla de los ejemplos (necesita Chrome instalado)
pnpm run examples  # construye el paquete y abre los ejemplos sin backend en http://localhost:5173
```

`pnpm run check:a11y` construye el paquete y los ejemplos y les pasa [axe-core](https://github.com/dequelabs/axe-core) con
las reglas de WCAG 2.0 y 2.1, niveles A y AA (las mismas que usa la documentación de Playwright): cada pantalla con los tres
estilos del tema (sin vidrio, con vidrio y minimalista), en claro y oscuro, y los momentos que solo existen al abrir algo
(el menú de la cuenta, el menú encogido, las acciones dentro de la pantalla, el teléfono). Corre también antes de publicar:
con una sola falla, `npm publish` se detiene. `A11Y_REPORT=fallas.json` escribe además cada falla en JSON. Lo que axe no puede decidir (el contraste sobre
vidrio) se cuenta y se dice, pero no detiene nada; y lo automático no encuentra todo: el teclado y el lector de pantalla
se prueban a mano.

`pnpm run build` también arma la guía para agentes (`dist/agents/`, ver «Con agentes de IA»). Su catálogo en inglés sale de
`agents/en/translations.json`: si cambia la primera oración del comentario de arriba de un archivo, o se agrega una pieza,
el build se detiene y dice qué oración falta traducir (y cuáles sobran).

Los ejemplos ([examples/](examples/README.md)) usan el paquete ya construido, como un proyecto nuevo: tabla de servidor,
formulario, avisos, descargas y Excel, y métricas, con datos inventados en memoria. No viajan a npm.

## Probar sin instalar nada

Con Docker, los ejemplos se construyen y se sirven en una imagen; no hace falta Node ni pnpm:

```bash
docker compose up -d examples   # construye y arranca: http://localhost:8095
docker compose down             # lo apaga
```

Es la versión de producción (archivos construidos, servidos por nginx sin permisos de administrador), no el servidor de
desarrollo. `EXAMPLES_PORT=8100 docker compose up -d examples` cambia el puerto.

### Enseñarlo por internet (túnel de Cloudflare)

`scripts/tunnel.sh` publica los ejemplos con un túnel de Cloudflare. El token va en `tunnel/.cloudflared.token` (una
línea, fuera de git) y la dirección pública y su destino se configuran en el panel de Cloudflare; el destino es el puerto
de Docker (`http://localhost:8095`), no el servidor de desarrollo, que se rompe cada vez que cambian sus dependencias.

```bash
pnpm run tunnel:start    # arranca y dice la dirección pública y a dónde apunta
pnpm run tunnel:status   # ¿corre? y las dos direcciones responden
pnpm run tunnel:stop     # lo apaga (solo el suyo, nunca el cloudflared de otro proyecto)
```

## Licencia

[FSL-1.1-MIT](LICENSE) (Functional Source License): se puede usar, copiar, modificar y poner en producción gratis, en
cualquier proyecto y empresa, también comercial. Lo único que no se permite es ofrecer Calcita (o algo que la sustituya)
como producto o servicio comercial que compita con ella. Dos años después de publicada, cada versión pasa sola a MIT.
