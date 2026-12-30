# Calcita: guide for agents

For an agent (Claude Code, Codex, Cursor or another) that builds or changes screens in a project that uses
`@stackcraftmx/calcita`. This guide ships with the package: it is the one for the installed version. The Spanish version
(`../es/guia.md`) says the same.

## 1. Before writing code

- **Look for the piece before building it.** The catalog of each entry (`pieces/<entry>.md`, next to this guide) says
  what exists and what it is for. If Calcita already has it, use Calcita's; do not build another one with plain MUI. The
  ones that slip through most often, and that `check:pieces` looks for:
  - a dropdown list is `SelectInput` or `FormSelectField`, not `<TextField select>`;
  - a confirmation is `ConfirmDialog`, not a `<Dialog>` with two buttons;
  - a status is `StatusChip`, not a `<Chip color="success">`.
- **The full options of a piece are in its types file.** The «types» line of the catalog points to
  `node_modules/@stackcraftmx/calcita/dist/types/…d.ts`, with every option and its explanation (in Spanish).
- **To copy a usage that already works, follow the catalog «example».** It is the Made with Calcita demo of this version,
  checked with strict TypeScript.
- **The package README** (`node_modules/@stackcraftmx/calcita/README.md`, in Spanish) explains each entry in depth. The
  `CHANGELOG.md` says what changed in each version.
- **If the project came from `calcita new`, its README says how it is organized:** `src/app`, `src/core`,
  `src/modules/<module>` and `src/fakeServer`.

## 2. New things are made with the CLI

The CLI leaves each piece with the shape of the project (its folder, its route, its menu entry, its texts in both
languages, its API and its test). Then you change what the task asks for. With `--yes` it asks nothing:

```bash
pnpm exec calcita make:module purchase-orders --label-es "Órdenes de compra" --label-en "Purchase orders" --yes
pnpm exec calcita make:page purchase-orders OrderDetail --yes
pnpm exec calcita make:form purchase-orders SupplierForm --yes
pnpm exec calcita make:component OrderTotals --module purchase-orders --yes
```

- **A new module edits nothing outside its folder.** The menu (`menu.js`), the routes (`routes.js`) and the texts
  (`*Texts.js`) are discovered on their own; there is no central list to touch.
- **A screen only talks to the server through the `*Api.js` of its module.** In a new project those calls go to the fake
  server (`src/fakeServer/<module>Server.js`); with a backend, each one becomes its request with `apiClient` and the
  screen is not touched.
- **What two or more modules share moves up to `src/core`** and is imported from `@/core`.

## 3. House rules

1. **A list that comes from the server is a `ServerTable`** (`/table`): it paginates, filters and sorts on the server.
   - `fetchPage` receives `{filters, sortOrders, page, pageSize}` and returns `{rows, total, facets}`.
   - `queryKey` is required: it changes when the set changes (another branch), not when the filters change.
   - The actions of a row go in `actionsColumn`, the «⋯» of its column, never in a click on the whole row.
   - **Before using it, the project installs what it needs and mounts the nuqs adapter.** A `calcita new` project does
     not have it.
     ```bash
     pnpm add @mui/x-data-grid nuqs react-window
     ```
     The table keeps its state in the address with nuqs: its screens go inside `<NuqsAdapter>` (from
     `nuqs/adapters/react-router/v7`). In a `calcita new` project, it wraps the `<Outlet />` of
     `src/app/AppProviders.jsx`. Without it, the table crashes when it opens: «nuqs requires an adapter».
     For the screen tests (`pnpm test`), `nuqs` also goes in `test.server.deps.inline` of `vite.config.js`, next to
     `@stackcraftmx/calcita`. Otherwise Vitest gives it another copy of the router and the test crashes with
     «useNavigate() may be used only in the context of a <Router> component».
   - Each entry says in its catalog what must be installed to use it.
2. **What leads to another screen is a link, always:** `to` or `href`, also in menus and actions (`{key, label, to}`). An
   `onClick` that navigates loses opening in another tab, copying the address and being announced as a link by screen
   readers. What does not navigate (opening a dialog, deleting) is a button.
3. **Anything that changes data, sends an email or downloads a file is confirmed first:** `useConfirmAction` and
   `ConfirmDialog`. If the server says no, the reason shows inside the dialog.
4. **Statuses and their labels come from a dictionary:** `dictionaryEntryOf` with `StatusChip` or `statusColumn`. The color
   and the text are never written in the component.
5. **No visible text is written in the JSX.**
   - It goes in the `*Texts.js` of the module, in Spanish and English, and is read with `useToolkitTranslation('<namespace>')`.
   - A key of another namespace is written `t('other:key')`.
   - The texts of the Calcita pieces are already there; they are changed with `ToolkitProvider texts`, in the same namespace
     and with the same key (`common.upload.invalidType`). Anywhere else nobody reads them and the built-in one still shows.
   - **How to write one:**
     - one idea per text: what happened and, if needed, what to do;
     - no chatty tone;
     - no explaining how it works inside;
     - no technical names: the person reads «PDF», not `application/pdf`.

     «File type not valid.», not «That file is not one of those you can upload here: check its extension». If a text that was
     already there does not follow this, do not copy its tone.
6. **Server errors arrive as RFC 9457:**
   - in a form, `applyServerProblem` and `FormProblemAlert`: what belongs to each field shows in its field and the rest,
     on top;
   - outside a form, `toastProblem` or `problemMessage`.
7. **Forms with formik + yup** (`/forms`) **or with react-hook-form** (`/react-hook-form`), whichever the project uses: the
   fields have the same names in both.
   - The yup schema is a function (`buildXSchema()`), not a constant: yup takes its messages when it is built, and built on
     import it would come out in English.
   - The formik `<Form>` and the react-hook-form `<form>` always carry `noValidate`. Without it the browser validates first,
     shows its own bubble in its own language («Please fill out this field») and the schema does not run.
8. **Money is handled with `Money`** (`/money`): whole cents. Never add up a `number` with decimals.
9. **Dates travel as text:**
   - a date, `'2026-11-01'`;
   - an instant, in UTC: `'2026-11-01T18:30:00Z'`.

   The `/date-pickers` fields already do the conversion. To build an instant by hand in another time zone, use
   `zonedDayjs()`.
10. **A new id is made with `newIdentifier()`** (UUID v7).
11. **Imports:**
    - the project's own, with `@/` (= `src/`);
    - Calcita's, through its entry (`@stackcraftmx/calcita/table`), never through `dist/`.
12. **No magic numbers or words:** a value with meaning goes in a named constant
    (`const LOADING_HEIGHT_PIXELS = 160;`) or in a dictionary.
13. **Short notices with `toastSuccess`, `toastError` or `toastWarn`.** The `<Toaster />` is already mounted at the root: do
    not mount another one.
14. **Styling:**
    - the style of a screen, with `sx` and the theme values;
    - the style of a piece for the whole app, in the theme (`theme.components.Calcita<Piece>`, the name the catalog
      shows as «theme»), not repeated on each screen.

## 4. MUI 7 and MUI 9: write what works in both

Calcita works with MUI 7 and with MUI 9. What is below works the same in both; the other way fails in MUI 9 almost always
**without a warning**:

| Like this | Not like this | What happens in MUI 9 |
| --- | --- | --- |
| `<Typography color="textSecondary">` (`textPrimary`, `textDisabled`, `error`…) | `color="text.secondary"` | the text gets the normal color |
| `<Stack sx={{alignItems: 'center'}}>` | `<Stack alignItems="center">` | ignored (in Stack, Box, Typography and Grid). `spacing`, `direction` and `useFlexGap` do go as props |
| `slotProps={{htmlInput: {maxLength: 10}}}` on `TextField`; `slotProps={{input: {'aria-label': '…'}}}` on `Checkbox` | `inputProps={…}` | ignored |
| `…Outlined` icons (`ErrorOutlined`) | `…Outline` (`ErrorOutline`) | the build breaks: the file no longer exists |
| `.MuiChip-outlined.MuiChip-colorPrimary` in theme rules | `.MuiChip-outlinedPrimary` | the rule stops applying |
| `sx={{mb: 2}}` | `<Typography paragraph>` | the spacing is lost |
| in a `Dialog`, ignore `reason === 'escapeKeyDown'` in `onClose` | `disableEscapeKeyDown` | Esc closes it |

Inside `sx`, `color: 'text.secondary'` is fine in both.

## 5. Short examples

**A server list.** The full demo is the `actionsColumn` one in `pieces/table.md`:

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

**Confirm before acting:**

```jsx
const cancel = useConfirmAction({
    run: ({subject}) => cancelOrder(subject.id),            // from its *Api.js
    onDone: (response) => toastSuccess(response.message),
});

<Button onClick={() => cancel.open(order)}>{t('order.cancel')}</Button>
<ConfirmDialog {...cancel.dialogProps} tone="error" title={t('order.cancelTitle')} description={t('order.cancelDescription')} />
```

**A form** (what `make:form` builds):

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

**The texts of a module** (`clientsTexts.js`; both languages with the same keys):

```js
export const clientsTexts = {
    es: {clients: {table: {title: 'Clientes', company: 'Empresa'}}},
    en: {clients: {table: {title: 'Customers', company: 'Company'}}},
};
```

## 6. Before saying «done»

In a `calcita new` project:

```bash
pnpm lint          # variables that do not exist, hooks out of order
pnpm check:texts   # every t('key') exists in both languages, and which texts nobody reads
pnpm check:pieces  # the Calcita piece where a plain MUI one was left, and noValidate on every form
pnpm test          # the screen tests (they open the whole app with the fake server)
pnpm build
```

In any other project, the two Calcita checks run with `npx calcita check:texts` and `npx calcita check:pieces`; if the code is
not in `src`, with `--source resources/js`.

What `check:pieces` points out gets changed. Only if it is like that on purpose is it written down in `calcita.json`, with
its reason: the message says how.

Then open the screen with `pnpm dev` and check the console. In development, Calcita warns there:
- when a piece receives an option it does not know («MetricCard no conoce la opción «countNoun»»);
- when a text is missing.

A Calcita warning is a bug in the code, not noise.
