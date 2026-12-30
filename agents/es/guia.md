# Calcita: guía para agentes

Para un agente (Claude Code, Codex, Cursor u otro) que arma o cambia pantallas en un proyecto que usa
`@stackcraftmx/calcita`. Esta guía viaja con el paquete: es la de la versión instalada.

## 1. Antes de escribir código

- **Busque la pieza antes de armarla.** El catálogo de cada puerta (`piezas/<puerta>.md`, al lado de esta guía) dice qué
  hay y para qué sirve. Si Calcita ya la tiene, se usa la de Calcita; no se arma otra con MUI suelto. Las que más se
  escapan, y que `check:pieces` revisa:
  - una lista desplegable es `SelectInput` o `FormSelectField`, no `<TextField select>`;
  - una confirmación es `ConfirmDialog`, no un `<Dialog>` con dos botones;
  - un estatus es `StatusChip`, no un `<Chip color="success">`.
- **Las opciones completas de una pieza están en su archivo de tipos.** El renglón «tipos» del catálogo lleva a
  `node_modules/@stackcraftmx/calcita/dist/types/…d.ts`, con cada opción y su explicación.
- **Para copiar un uso que ya funciona, siga el «ejemplo» del catálogo.** Es la demo de Hecho en Calcita de esta versión,
  revisada con TypeScript estricto.
- **El README del paquete** (`node_modules/@stackcraftmx/calcita/README.md`) explica cada puerta más a fondo. El
  `CHANGELOG.md` dice qué cambió en cada versión.
- **Si el proyecto salió de `calcita new`, su README dice cómo está armado:** `src/app`, `src/core`,
  `src/modules/<módulo>` y `src/fakeServer`.

## 2. Lo nuevo se arma con el CLI

El CLI deja cada pieza con la forma del proyecto (su carpeta, su ruta, su menú, sus textos en los dos idiomas, su API y su
prueba). Después se cambia lo que pida el encargo. Con `--yes` no pregunta nada:

```bash
pnpm exec calcita make:module purchase-orders --label-es "Órdenes de compra" --label-en "Purchase orders" --yes
pnpm exec calcita make:page purchase-orders OrderDetail --yes
pnpm exec calcita make:form purchase-orders SupplierForm --yes
pnpm exec calcita make:component OrderTotals --module purchase-orders --yes
```

- **Un módulo nuevo no edita nada fuera de su carpeta.** El menú (`menu.js`), las rutas (`routes.js`) y los textos
  (`*Texts.js`) se descubren solos; no hay una lista central que tocar.
- **La pantalla solo habla con el servidor por el `*Api.js` de su módulo.** En un proyecto nuevo, esas llamadas van al
  servidor de mentira (`src/fakeServer/<módulo>Server.js`); con backend, cada una cambia por su petición con `apiClient`
  y la pantalla no se toca.
- **Lo que comparten dos o más módulos sube a `src/core`** y se importa de `@/core`.

## 3. Reglas de la casa

1. **Una lista que viene del servidor es una `ServerTable`** (`/table`): pagina, filtra y ordena en el servidor.
   - `fetchPage` recibe `{filters, sortOrders, page, pageSize}` y regresa `{rows, total, facets}`.
   - `queryKey` es obligatoria: cambia cuando cambia el conjunto (otra sucursal), no cuando cambian los filtros.
   - Las acciones de un renglón van en `actionsColumn`, el «⋯» de su columna, nunca en un clic sobre todo el renglón.
   - **Antes de usarla, el proyecto instala lo suyo y monta el adaptador de nuqs.** Un proyecto de `calcita new` no lo trae.
     ```bash
     pnpm add @mui/x-data-grid nuqs react-window
     ```
     La tabla guarda su estado en la dirección con nuqs: sus pantallas van dentro de `<NuqsAdapter>` (de
     `nuqs/adapters/react-router/v7`). En un proyecto de `calcita new`, va alrededor del `<Outlet />` de
     `src/app/AppProviders.jsx`. Sin él, la tabla truena al abrir: «nuqs requires an adapter».
     Para las pruebas de pantalla (`pnpm test`), `nuqs` va también en `test.server.deps.inline` de `vite.config.js`, junto
     a `@stackcraftmx/calcita`. Si no, Vitest le da otra copia del router y la prueba truena con «useNavigate() may be
     used only in the context of a <Router> component».
   - Cada puerta dice en su catálogo qué hay que instalar para usarla.
2. **Lo que lleva a otra pantalla es una liga, siempre:** `to` o `href`, también en menús y acciones
   (`{key, label, to}`). Un `onClick` que navega quita abrir en otra pestaña, copiar la dirección y que el lector de
   pantalla lo anuncie como enlace. Lo que no navega (abrir un diálogo, borrar) sí es botón.
3. **Antes de algo que cambia datos, manda un correo o descarga un archivo, se confirma:** `useConfirmAction` y
   `ConfirmDialog`. Si el servidor dice que no, el motivo sale dentro del diálogo.
4. **El estatus y sus etiquetas salen de un diccionario:** `dictionaryEntryOf` con `StatusChip` o `statusColumn`. El color y
   el texto nunca se escriben en el componente.
5. **Ningún texto visible se escribe en el JSX.**
   - Va en el `*Texts.js` del módulo, en español e inglés, y se lee con `useToolkitTranslation('<namespace>')`.
   - Una llave de otro namespace se escribe `t('otro:llave')`.
   - Los textos de las piezas de Calcita ya vienen; se cambian con `ToolkitProvider texts`, en su mismo namespace y con su
     misma llave (`common.upload.invalidType`). En otro lugar nadie los lee y sigue saliendo el de fábrica.
   - **Cómo se escribe:**
     - una idea por texto: qué pasó y, si hace falta, qué hacer;
     - sin tono de plática;
     - sin explicar cómo funciona por dentro;
     - sin nombres técnicos: la persona lee «PDF», no `application/pdf`.

     «Tipo de archivo no válido.», no «Ese archivo no es de los que se pueden subir aquí: revise su extensión». Si un texto
     que ya estaba no cumple esto, no copie su tono.
6. **Los errores del servidor llegan como RFC 9457:**
   - en un formulario, `applyServerProblem` y `FormProblemAlert`: lo de cada campo sale en su campo y lo demás, arriba;
   - fuera de un formulario, `toastProblem` o `problemMessage`.
7. **Formularios con formik + yup** (`/forms`) **o con react-hook-form** (`/react-hook-form`), el que use el proyecto: los
   campos se llaman igual en los dos.
   - El esquema de yup es una función (`buildXSchema()`), no una constante: yup toma sus mensajes al armarlo, y armado al
     importar saldría en inglés.
   - El `<Form>` de formik y el `<form>` de react-hook-form llevan siempre `noValidate`. Sin él, el navegador valida primero,
     saca su globo en su idioma («Please fill out this field») y el esquema no corre.
8. **El dinero se maneja con `Money`** (`/money`): centavos enteros. Nunca se suma un `number` con decimales.
9. **Las fechas viajan en texto:**
   - una fecha, `'2026-11-01'`;
   - un instante, en UTC: `'2026-11-01T18:30:00Z'`.

   Los campos de `/date-pickers` ya hacen la conversión. Para armar un instante a mano en otra zona, `zonedDayjs()`.
10. **Un id nuevo se hace con `newIdentifier()`** (UUID v7).
11. **Imports:**
    - los del proyecto, con `@/` (= `src/`);
    - los de Calcita, por su puerta (`@stackcraftmx/calcita/table`), nunca por `dist/`.
12. **Nada de números ni palabras mágicas:** un valor con significado va en una constante con nombre
    (`const LOADING_HEIGHT_PIXELS = 160;`) o en un diccionario.
13. **Avisos cortos con `toastSuccess`, `toastError` o `toastWarn`.** El `<Toaster />` ya está montado en la raíz: no se monta
    otro.
14. **El estilo:**
    - el de una pantalla, con `sx` y los valores del tema;
    - el de una pieza para toda la app, en el tema (`theme.components.Calcita<Pieza>`, el nombre que dice «tema» en el
      catálogo), no repetido en cada pantalla.

## 4. MUI 7 y MUI 9: escriba lo que sirve en los dos

Calcita funciona con MUI 7 y con MUI 9. Lo de abajo funciona igual en los dos; la otra forma falla en MUI 9 casi siempre
**sin aviso**:

| Así | No así | Qué pasa en MUI 9 |
| --- | --- | --- |
| `<Typography color="textSecondary">` (`textPrimary`, `textDisabled`, `error`…) | `color="text.secondary"` | el texto sale del color normal |
| `<Stack sx={{alignItems: 'center'}}>` | `<Stack alignItems="center">` | se ignora (en Stack, Box, Typography y Grid). `spacing`, `direction` y `useFlexGap` sí van sueltos |
| `slotProps={{htmlInput: {maxLength: 10}}}` en `TextField`; `slotProps={{input: {'aria-label': '…'}}}` en `Checkbox` | `inputProps={…}` | se ignora |
| íconos `…Outlined` (`ErrorOutlined`) | `…Outline` (`ErrorOutline`) | el armado truena: el archivo ya no existe |
| `.MuiChip-outlined.MuiChip-colorPrimary` en reglas del tema | `.MuiChip-outlinedPrimary` | la regla deja de aplicar |
| `sx={{mb: 2}}` | `<Typography paragraph>` | se pierde el espacio |
| en un `Dialog`, ignorar `reason === 'escapeKeyDown'` en `onClose` | `disableEscapeKeyDown` | Esc lo cierra |

Dentro de `sx`, `color: 'text.secondary'` sí vale en los dos.

## 5. Ejemplos cortos

**Una lista del servidor.** La demo completa es la de `actionsColumn` en `piezas/table.md`:

```jsx
import {useMemo} from 'react';
import {dictionaryEntryOf, useToolkitTranslation} from '@stackcraftmx/calcita';
import {ACTIONS_COLUMN_FIELD, ServerTable, actionsColumn, stackedColumn, statusColumn} from '@stackcraftmx/calcita/table';

import {loadClientsPage} from '@/modules/clients/clientsApi.js';

const REGISTRATION_STATUS = {
    approved: dictionaryEntryOf('approved', 'registrationStatus.approved', 'success'),
    rejected: dictionaryEntryOf('rejected', 'registrationStatus.rejected', 'error'),
};

export const ClientsPage = () => {
    const {t} = useToolkitTranslation('clients');
    const columns = useMemo(() => [
        actionsColumn({label: t('table.actions'), actionsOf: (client) => [{key: 'open', label: t('table.open'), to: `/clients/${client.id}`}]}),
        stackedColumn({field: 'business_name', label: t('table.company'), entries: (client) => [client.business_name, client.rfc], flex: 1}),
        statusColumn({field: 'status', label: t('table.status'), dictionary: REGISTRATION_STATUS, t}),
    ], [t]);
    return (
        <ServerTable queryKey="clients" prefix="clients" fetchPage={loadClientsPage} columns={columns}
                     filterDefaults={{contains: '', status: []}} ariaLabel={t('table.title')}
                     fixedColumn={[ACTIONS_COLUMN_FIELD, 'business_name']} />
    );
};
```

**Confirmar antes de actuar:**

```jsx
const cancel = useConfirmAction({
    run: ({subject}) => cancelOrder(subject.id),            // de su *Api.js
    onDone: (response) => toastSuccess(response.message),
});

<Button onClick={() => cancel.open(order)}>{t('order.cancel')}</Button>
<ConfirmDialog {...cancel.dialogProps} tone="error" title={t('order.cancelTitle')} description={t('order.cancelDescription')} />
```

**Un formulario** (lo que arma `make:form`):

```jsx
<Formik initialValues={INITIAL_VALUES} validationSchema={schema} onSubmit={submit}>
    <Form noValidate>
        <Stack spacing={2}>
            <FormProblemAlert />
            <FormTextField name="name" label={t('supplierForm.name')} />
            <SubmitButton sx={{alignSelf: 'flex-start'}}>{t('supplierForm.submit')}</SubmitButton>
        </Stack>
    </Form>
</Formik>
// submit: try { await onSubmit(values); } catch (error) { applyServerProblem(error, {...formikHelpers, values}); }
```

**Los textos de un módulo** (`clientsTexts.js`; los dos idiomas con las mismas llaves):

```js
export const clientsTexts = {
    es: {clients: {table: {title: 'Clientes', company: 'Empresa'}}},
    en: {clients: {table: {title: 'Customers', company: 'Company'}}},
};
```

## 6. Antes de decir «listo»

En un proyecto de `calcita new`:

```bash
pnpm lint          # variables que no existen, hooks fuera de orden
pnpm check:texts   # cada t('llave') existe en los dos idiomas, y qué textos no lee nadie
pnpm check:pieces  # la pieza de Calcita donde quedó una de MUI suelta, y noValidate en cada formulario
pnpm test          # las pruebas de pantalla (abren la app completa con el servidor de mentira)
pnpm build
```

En otro proyecto, las dos revisiones de Calcita se corren con `npx calcita check:texts` y `npx calcita check:pieces`; si el
código no está en `src`, con `--source resources/js`.

Lo que marque `check:pieces` se cambia. Solo si va así a propósito se anota en `calcita.json`, con su motivo: el aviso dice
cómo.

Luego se abre la pantalla con `pnpm dev` y se revisa la consola. En desarrollo, Calcita avisa ahí:
- cuando una pieza recibe una opción que no conoce («MetricCard no conoce la opción «countNoun»»);
- cuando falta un texto.

Un aviso de Calcita es un error del código, no ruido.
