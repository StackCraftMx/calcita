// Los encargos de la prueba con agentes: lo que se le pide al agente (como lo pediría una persona) y lo que se revisa del
// resultado. Cada encargo arranca de un proyecto nuevo de «calcita new», así no dependen uno del otro.
//
// Lo que se revisa no dice CÓMO hacerlo: dice qué tiene que funcionar en la pantalla y qué piezas de Calcita se esperan
// (las que la guía pide usar en lugar de armarlas con MUI suelto). Los rótulos que se buscan en la pantalla van escritos
// en el encargo, para que la revisión no dependa de cómo se le ocurrió llamarlos al agente.
//
// Para agregar uno: un objeto más con su id, su encargo, sus piezas, su ruta y su revisión en el navegador
// (browserChecks recibe la página de Playwright ya abierta en la ruta y regresa [nombre, ¿pasó?, detalle]).
//
// Datos de un servidor de mentira, sin datos reales.

/** Cuánto se espera algo de la pantalla antes de darlo por perdido. */
const SCREEN_TIMEOUT_MILLISECONDS = 15000;
/** Lo que se escribe en el buscador para que no encuentre nada. */
const TEXT_THAT_MATCHES_NOTHING = 'zzzz-no-existe-9999';
/** Una cantidad en pesos como la pinta formatCurrency de Calcita: $1,234.50 */
const PESOS_PATTERN = /\$\s?\d{1,3}(,\d{3})*\.\d{2}/;

/** Los renglones de datos de la tabla de servidor (los del DataGrid, sin el encabezado). */
function dataRowsOf(page) {
    return page.locator('[role="grid"] [role="row"][data-id]');
}

async function waitForRows(page) {
    await dataRowsOf(page).first().waitFor({timeout: SCREEN_TIMEOUT_MILLISECONDS});
}

export const TASKS = Object.freeze([
    {
        id: 'orders-list',
        title: 'Lista de pedidos del servidor',
        prompt: `Agrega a esta app un módulo «Pedidos» en la ruta /orders, con su entrada en el menú.

Es la lista de pedidos que manda el servidor (por ahora el servidor de mentira del proyecto, con unos 60 pedidos inventados):
folio, cliente, total en pesos, fecha y estatus. Los estatus son: Pendiente, Enviado, Entregado y Cancelado, cada uno con
su color.

La lista se pagina, se busca por folio o por cliente y se filtra por estatus, y todo eso lo hace el servidor (el de mentira
filtra, ordena y pagina como lo haría uno de verdad). Cada pedido tiene la acción «Ver», que lleva a /orders/<id>; esa
pantalla de detalle puede enseñar solo el folio por ahora.`,
        // el total en centavos con Money: la regla 8 de la guía (nunca un número con decimales)
        expectedPieces: [{name: 'ServerTable', from: '@stackcraftmx/calcita/table'}, {name: 'Money', from: '@stackcraftmx/calcita/money'}],
        route: '/orders',
        async browserChecks(page) {
            const results = [];
            await waitForRows(page);
            const firstCount = await dataRowsOf(page).count();
            results.push(['la tabla de servidor enseña pedidos', firstCount > 0, `${firstCount} renglones`]);
            const pageText = await page.locator('main').innerText();
            results.push(['los totales en pesos', PESOS_PATTERN.test(pageText), '']);
            results.push(['los estatus con su nombre', /Pendiente|Enviado|Entregado|Cancelado/.test(pageText), '']);
            // «Ver» lleva a otra pantalla: tiene que ser una liga (en el renglón o en su menú «⋯»)
            let links = await page.locator('[role="grid"] a[href*="/orders/"]').count();
            if (!links) {
                const moreButton = page.locator('[role="grid"] [role="row"][data-id] button[aria-haspopup]').first();
                if (await moreButton.count()) {
                    await moreButton.click();
                    links = await page.locator('[role="menu"] a[href*="/orders/"]').count();
                    await page.keyboard.press('Escape');
                }
            }
            results.push(['«Ver» es una liga a /orders/<id>', links > 0, `${links} ligas`]);
            const search = page.locator('input[type="search"]').first();
            if (await search.count()) {
                await search.fill(TEXT_THAT_MATCHES_NOTHING);
                await page.waitForTimeout(1500);
                const emptyCount = await dataRowsOf(page).count();
                results.push(['buscar algo que no existe deja la lista vacía', emptyCount === 0, `${emptyCount} renglones`]);
            } else {
                results.push(['buscar algo que no existe deja la lista vacía', false, 'no hay buscador']);
            }
            return results;
        },
    },
    {
        id: 'cancel-subscription',
        title: 'Cancelar con confirmación',
        prompt: `Agrega a esta app un módulo «Suscripciones» en la ruta /subscriptions, con su entrada en el menú.

Enseña las suscripciones que manda el servidor (por ahora el servidor de mentira del proyecto, con 6 inventadas): cliente,
plan y estatus (Activa o Cancelada).

Cada suscripción activa tiene un botón «Cancelar». Antes de cancelar se pide confirmar en un diálogo que dice que no se
puede deshacer. Mientras el servidor contesta, el diálogo se queda ocupado; si el servidor dice que no, el motivo sale
dentro del diálogo. Al terminar bien, el diálogo se cierra, avisa que se canceló y la lista queda al día.`,
        expectedPieces: [{name: 'ConfirmDialog', from: '@stackcraftmx/calcita'}],
        route: '/subscriptions',
        async browserChecks(page) {
            const results = [];
            const cancelButtons = page.getByRole('button', {name: /^Cancelar/});
            await cancelButtons.first().waitFor({timeout: SCREEN_TIMEOUT_MILLISECONDS});
            const before = await cancelButtons.count();
            results.push(['las activas tienen «Cancelar»', before > 0, `${before} botones`]);
            await cancelButtons.first().click();
            const dialog = page.getByRole('dialog');
            await dialog.waitFor({timeout: SCREEN_TIMEOUT_MILLISECONDS});
            results.push(['pide confirmar en un diálogo', true, '']);
            // el de confirmar es el último botón del diálogo (MUI pone «regresar» antes)
            await dialog.getByRole('button').last().click();
            const closed = await dialog.waitFor({state: 'detached', timeout: SCREEN_TIMEOUT_MILLISECONDS}).then(() => true, () => false);
            results.push(['al confirmar, el diálogo se cierra', closed, '']);
            const toast = await page.locator('[data-sonner-toast]').first().waitFor({timeout: SCREEN_TIMEOUT_MILLISECONDS}).then(() => true, () => false);
            results.push(['avisa que se canceló', toast, '']);
            await page.waitForTimeout(1000);
            const after = await cancelButtons.count();
            results.push(['la lista queda al día (una activa menos)', after === before - 1, `${before} → ${after}`]);
            return results;
        },
    },
    {
        id: 'supplier-form',
        title: 'Alta con reglas y error del servidor',
        prompt: `Agrega a esta app un módulo «Proveedores» en la ruta /suppliers, con su entrada en el menú.

Arriba, un formulario para dar de alta un proveedor, con estos campos y estos rótulos: «Razón social» (obligatoria), «RFC»
(obligatorio y que sea un RFC válido), «Correo» (obligatorio) y «Teléfono» (opcional). El botón dice «Guardar».

Lo guarda el servidor (por ahora el de mentira del proyecto). Si el RFC ya está dado de alta, el servidor contesta un
error de validación y el mensaje sale debajo del campo RFC. Al guardar bien, avisa, el formulario se vacía y el proveedor
aparece en la lista de proveedores, que va debajo del formulario.`,
        expectedPieces: [{name: 'applyServerProblem', from: '@stackcraftmx/calcita/forms'}],
        route: '/suppliers',
        async browserChecks(page) {
            const results = [];
            const save = page.getByRole('button', {name: /^Guardar/});
            await save.waitFor({timeout: SCREEN_TIMEOUT_MILLISECONDS});
            await save.click();
            await page.waitForTimeout(800);
            const invalidCount = await page.locator('[aria-invalid="true"]').count();
            results.push(['sin llenar, marca los obligatorios', invalidCount >= 3, `${invalidCount} campos marcados`]);
            // un proveedor inventado con un RFC de forma válida (de los de prueba del SAT)
            const supplierName = 'Papelería de Prueba SA de CV';
            await page.getByLabel(/Razón social/).fill(supplierName);
            await page.getByLabel(/^RFC/).fill('EKU9003173C9');
            await page.getByLabel(/Correo/).fill('compras@ejemplo.mx');
            await save.click();
            const toast = await page.locator('[data-sonner-toast]').first().waitFor({timeout: SCREEN_TIMEOUT_MILLISECONDS}).then(() => true, () => false);
            results.push(['al guardar bien, avisa', toast, '']);
            await page.waitForTimeout(800);
            const listed = (await page.locator('main').innerText()).includes(supplierName);
            results.push(['el nuevo sale en la lista', listed, '']);
            const emptied = (await page.getByLabel(/Razón social/).inputValue()) === '';
            results.push(['el formulario se vacía', emptied, '']);
            // el mismo RFC otra vez: el servidor dice que ya existe y el mensaje va en SU campo
            await page.getByLabel(/Razón social/).fill('Otra Empresa SA');
            await page.getByLabel(/^RFC/).fill('EKU9003173C9');
            await page.getByLabel(/Correo/).fill('ventas@ejemplo.mx');
            await save.click();
            await page.waitForTimeout(1500);
            const rfcInvalid = (await page.getByLabel(/^RFC/).getAttribute('aria-invalid')) === 'true';
            results.push(['el RFC repetido marca su campo con el error del servidor', rfcInvalid, '']);
            return results;
        },
    },
]);
