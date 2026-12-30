# __APP_TITLE__

App de React + MUI armada con [Calcita](https://www.npmjs.com/package/@stackcraftmx/calcita) (`calcita new`).

## Arrancar

```bash
pnpm install
pnpm dev
```

//#if auth
Para entrar: «Entrar con la cuenta de ejemplo» (la cuenta de demostración no pide contraseña).

## Conectar la cuenta a su backend

Entrar (con su segundo paso), «¿Olvidó su contraseña?», elegir una contraseña nueva, Mi perfil y su seguridad ya vienen
hechos en Calcita. Lo único de la app es `src/core/accountConnector.js`:

- Sin `VITE_API_URL` trabaja con la cuenta de demostración, en este navegador.
- Con la dirección del API en `.env.local` (`VITE_API_URL=https://api.mi-tienda.com`) usa el backend de verdad. Si el
  backend sigue el contrato REST de Calcita (README de Calcita, «La cuenta completa: conectar su backend»), no hay nada más que
  hacer; si alguna ruta o respuesta es distinta, se cambia solo esa función en `accountConnector.js`.

//#endif
## Cómo está armado

```
src/
  main.jsx            el tema y el router
  app/                el único lugar donde se conecta el framework: proveedores, marco, rutas, tema y textos
  core/               lo que comparten dos o más módulos (se importa de '@/core')
  fakeServer/         el servidor de mentira: datos en memoria con la forma del API de verdad
  modules/<módulo>/   cada módulo en su carpeta: menu.js, routes.js, sus pantallas, su *Api.js, sus *Texts.js y sus pruebas
  testing/            el kit de las pruebas de pantalla: abrir la app en una dirección (openScreen) y los huecos de jsdom
```

- **Un módulo nuevo no edita nada fuera de su carpeta**: el menú, las rutas y los textos se descubren solos.
- **Una pantalla solo habla con el servidor por el `*Api.js` de su módulo.** Hoy esas llamadas van a `src/fakeServer`;
  para conectar el backend de verdad, cada una cambia por su petición con `apiClient` (`src/core/apiClient.js`) y la
  pantalla no se toca.
- **Textos en español e inglés** en los `*Texts.js` de cada módulo; los de los componentes de Calcita (tablas, diálogos,
  validaciones) ya vienen.
- **Imports con el alias `@/`** (= `src/`), declarado en `vite.config.js` y en `jsconfig.json`.

## Pruebas de pantalla

```bash
pnpm test
```

Cada `*.test.jsx` abre la app COMPLETA en una dirección (`openScreen`, en `src/testing`), con el servidor de mentira, y pica
como una persona: busca lo que se ve por su papel y su nombre (`screen.findByRole('heading', {name: 'Bienvenida'})`) y da
clic o escribe con `user`. Pasa por lo mismo que la persona (permisos, menú, textos, avisos). Vienen las del inicio y las del
módulo de ejemplo, y `make:module` arma la de cada módulo nuevo. Corren con Vitest y jsdom (un navegador de mentira): lo que
depende de medir o pintar se revisa en un navegador de verdad.

## Revisar antes de subir

```bash
pnpm lint          # ESLint: una variable que no existe, los hooks de React fuera de orden
pnpm check:texts   # que cada t('llave') exista en todos los idiomas, y avisa de los textos que nadie lee
pnpm check:pieces  # que se use la pieza de Calcita donde hay una de MUI suelta, y que los formularios lleven noValidate
```

Las tres cazan al escribir lo que si no se descubre en la pantalla del cliente («t is not defined», «orders:tabs.documents»,
una lista en blanco). Una llave armada con una variable no se puede revisar así: para esas, Calcita avisa en la consola del
navegador (y `onMissingText` de `ToolkitProvider` se lo dice a su proyecto).

Lo que va así a propósito se anota en `calcita.json`, con su motivo:

```json
{
    "checkPieces": {"exceptions": [{"file": "src/modules/orders/OrderRow.jsx", "piece": "Chip", "reason": "Es el color del producto."}]},
    "checkTexts": {"exceptions": [{"key": "orders:document_*", "reason": "El servidor manda la llave del documento."}]}
}
```

## Publicar una versión nueva

`pnpm build` deja la app en `dist/`, con `version.json` (la versión de esa compilación). La app publicada lo vuelve a leer al
abrirla y cada tanto: si ya hay otra, se recarga sola cuando estuvo fuera 15 minutos o más (una pestaña de ayer, la app
anclada al inicio del iPhone) y, si no, enseña el aviso «Versión nueva» con su botón. Para que funcione, el servidor no
debe guardar `index.html` ni `version.json` (`Cache-Control: no-cache`); los archivos de `dist/assets/` sí, un año.

## Detrás de un proxy con prefijo

Para publicarla en una ruta y no en un subdominio (`miempresa.com/ventas/`), el prefijo se da una vez al construir:

```bash
ASSET_URL=/ventas pnpm build
```

Vite le pone el prefijo a sus archivos y a las rutas de `index.html`, el router lo quita al leer la dirección y las pantallas
siguen escribiendo sus rutas desde la raíz (`/contacts`). Lo de `public/` se pide con `publicUrlOf('favicon.svg')`
(`src/core/publicPaths.js`), nunca escrito desde la raíz. En el servidor, cada dirección bajo el prefijo que no sea un archivo
regresa su `index.html`:

```nginx
location /ventas/ {
    try_files $uri $uri/ /ventas/index.html;
}
```

Con otro prefijo se vuelve a construir… o, si el prefijo lo decide el servidor al servir la página (Laravel con
`config('app.url')`, un proxy con su ruta), se construye una sola vez con archivos relativos y la página trae su `<base>`:

```bash
ASSET_URL=./ pnpm build
```

```html
<base href="/ventas/">   <!-- lo pone el servidor en index.html; el router y publicUrlOf lo leen al abrir -->
```

## Crecer la app con el CLI

```bash
pnpm exec calcita make:module purchase-orders --label-es "Órdenes de compra" --label-en "Purchase orders"
pnpm exec calcita make:page purchase-orders OrderDetail
pnpm exec calcita make:form purchase-orders OrderForm
pnpm exec calcita make:component StatusBadge                  # en src/core
pnpm exec calcita make:component OrderTotals --module purchase-orders
```

Los formularios salen con __FORMS_LIBRARY__ (lo dice `calcita.json`, que guarda lo que se eligió al crear el proyecto).
