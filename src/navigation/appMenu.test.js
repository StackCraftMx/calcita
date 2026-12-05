// Pruebas del menú compuesto desde el menu.js de cada módulo. Sin navegador: pnpm test.
import assert from 'node:assert/strict';
import {test} from 'node:test';

import {createAccessChecker} from '@/access/accessRules.js';
import {
    activeMenuItemOf, composeMenu, menuBadgeOf, menuBreadcrumbsOf, menuItemContains, menuItemsWithIconsOf, mobileTabsOf, parentMenuItemOf, screenMenuItemsOf,
} from '@/navigation/appMenu.js';

// lo que regresaría import.meta.glob('@/modules/*/menu.js', {eager: true})
const MENU_MODULES = {
    '/src/modules/reports/menu.js': {order: 30, access: {ability: 'reports.view'}, buildMenuItem: () => ({to: '/reports', label: 'Reportes'})},
    '/src/modules/orders/menu.js': {
        order: 10,
        buildMenuItems: () => [
            {to: '/orders', label: 'Pedidos'},
            {to: '/orders/returns', label: 'Devoluciones', access: {ability: 'returns.view'}},
        ],
    },
    '/src/modules/home/menu.js': {order: 1, buildMenuItem: () => ({to: '/', label: 'Inicio'})},
    '/src/modules/beta/menu.js': {buildMenuItem: () => null},
};

test('junta los módulos en su orden, con las entradas que le tocan a la sesión', () => {
    const canAccess = createAccessChecker({abilities: ['reports.view']});
    const menuItems = composeMenu(MENU_MODULES, {canAccess});

    assert.deepEqual(menuItems.map((menuItem) => menuItem.label), ['Inicio', 'Pedidos', 'Reportes']);
});

test('sin permiso no sale el módulo ni la entrada con su propia regla; una entrada apagada (null) tampoco', () => {
    const canAccess = createAccessChecker({abilities: ['returns.view']});
    const menuItems = composeMenu(MENU_MODULES, {canAccess});

    assert.deepEqual(menuItems.map((menuItem) => menuItem.to), ['/', '/orders', '/orders/returns']);
});

test('la entrada activa es la más específica, y el inicio solo en el inicio', () => {
    const menuItems = composeMenu(MENU_MODULES);

    assert.equal(activeMenuItemOf(menuItems, '/orders/15').to, '/orders');
    assert.equal(activeMenuItemOf(menuItems, '/orders/returns/3').to, '/orders/returns');
    assert.equal(activeMenuItemOf(menuItems, '/').to, '/');
    assert.equal(activeMenuItemOf(menuItems, '/nada'), null);
});

// tres listas de personas y un solo detalle en otra dirección, que solo se distingue por el grupo: cada detalle dice a qué
// lista pertenece (useActiveMenuPath) y esa entrada se marca, con sus migas
const PEOPLE_MODULES = [
    {order: 1, buildMenuItem: () => ({to: '/', label: 'Inicio'})},
    {order: 10, buildMenuItem: () => ({label: 'Personas', children: [
        {to: '/people/buyers', label: 'Compradores'},
        {to: '/people/sellers', label: 'Vendedores'},
    ]})},
];

test('la pantalla declara su entrada: manda sobre la dirección; sin declarar, o si no coincide, se marca por la dirección', () => {
    const menuItems = composeMenu(PEOPLE_MODULES);

    assert.equal(activeMenuItemOf(menuItems, '/people/detail/2/15'), null);
    assert.equal(activeMenuItemOf(menuItems, '/people/detail/2/15', '/people/sellers').label, 'Vendedores');
    assert.equal(activeMenuItemOf(menuItems, '/people/detail/1/15', '/people/buyers').label, 'Compradores');
    // lo de antes, igual: sin declarar y con una declaración vacía o que no está en el menú
    assert.equal(activeMenuItemOf(menuItems, '/people/buyers', null).label, 'Compradores');
    assert.equal(activeMenuItemOf(menuItems, '/people/buyers', '').label, 'Compradores');
    assert.equal(activeMenuItemOf(menuItems, '/people/buyers', '/no-esta').label, 'Compradores');
    assert.deepEqual(menuBreadcrumbsOf(menuItems, '/people/detail/2/15', '/people/sellers').map((menuItem) => menuItem.label),
        ['Inicio', 'Personas', 'Vendedores']);
});

// un módulo con submenú: la entrada de arriba no lleva a una pantalla, sus hijas sí
const MODULES_WITH_SUBMENU = [
    {order: 1, buildMenuItem: () => ({to: '/', label: 'Inicio'})},
    {
        order: 20,
        buildMenuItem: () => ({
            label: 'Catálogos',
            children: [
                {to: '/catalogs/products', label: 'Productos'},
                {to: '/catalogs/prices', label: 'Precios', access: {ability: 'prices.view'}},
            ],
        }),
    },
    {order: 30, buildMenuItem: () => ({label: 'Vacío', children: [{to: '/secret', label: 'Secreto', access: {ability: 'secret.view'}}]})},
];

test('un submenú se filtra por permiso, y si se queda sin hijas no sale', () => {
    const menuItems = composeMenu(MODULES_WITH_SUBMENU, {canAccess: createAccessChecker({abilities: []})});

    assert.deepEqual(menuItems.map((menuItem) => menuItem.label), ['Inicio', 'Catálogos']);
    assert.deepEqual(menuItems[1].children.map((child) => child.label), ['Productos']);
});

test('la entrada activa puede estar en un submenú, y se sabe cuál es su submenú', () => {
    const menuItems = composeMenu(MODULES_WITH_SUBMENU, {canAccess: createAccessChecker({abilities: ['prices.view']})});
    const activeItem = activeMenuItemOf(menuItems, '/catalogs/prices/7');

    assert.equal(activeItem.label, 'Precios');
    assert.equal(parentMenuItemOf(menuItems, activeItem).label, 'Catálogos');
    assert.equal(parentMenuItemOf(menuItems, menuItems[0]), null);
});

test('las migas salen del menú: inicio, submenú y pantalla; en el inicio, solo el inicio', () => {
    const menuItems = composeMenu(MODULES_WITH_SUBMENU, {canAccess: createAccessChecker({abilities: []})});

    assert.deepEqual(menuBreadcrumbsOf(menuItems, '/catalogs/products').map((crumb) => crumb.label), ['Inicio', 'Catálogos', 'Productos']);
    assert.deepEqual(menuBreadcrumbsOf(menuItems, '/').map((crumb) => crumb.label), ['Inicio']);
    assert.deepEqual(menuBreadcrumbsOf(menuItems, '/fuera-del-menu'), []);
});

test('si el submenú y su primera hija llevan al mismo camino, la activa es la hija', () => {
    const menuItems = composeMenu([
        {buildMenuItem: () => ({to: '/forms', label: 'Formularios', children: [{to: '/forms', label: 'Alta'}, {to: '/forms/steps', label: 'Por pasos'}]})},
    ]);

    assert.equal(activeMenuItemOf(menuItems, '/forms').label, 'Alta');
    assert.equal(activeMenuItemOf(menuItems, '/forms/steps').label, 'Por pasos');
    assert.deepEqual(menuBreadcrumbsOf(menuItems, '/forms').map((crumb) => crumb.label), ['Formularios', 'Alta']);
});

// un submenú dentro de otro: «Ajustes › Facturación › Datos fiscales». Todo recorre el árbol completo
const MODULES_WITH_NESTED_SUBMENU = [
    {order: 1, buildMenuItem: () => ({to: '/', label: 'Inicio'})},
    {
        order: 20,
        buildMenuItem: () => ({
            label: 'Ajustes',
            children: [
                {to: '/settings/profile', label: 'Perfil'},
                {
                    label: 'Facturación',
                    children: [
                        {to: '/settings/billing/tax', label: 'Datos fiscales', badgeKey: 'taxPending'},
                        {to: '/settings/billing/cards', label: 'Tarjetas', access: {ability: 'cards.view'}},
                    ],
                },
                {label: 'Vacío', children: [{to: '/settings/secret', label: 'Secreto', access: {ability: 'secret.view'}}]},
            ],
        }),
    },
];

test('un nieto es pantalla del menú: se marca, se sabe su submenú y las migas llevan todos los niveles', () => {
    const menuItems = composeMenu(MODULES_WITH_NESTED_SUBMENU, {canAccess: createAccessChecker({abilities: ['cards.view']})});
    const settings = menuItems[1];
    const billing = settings.children[1];
    const activeItem = activeMenuItemOf(menuItems, '/settings/billing/tax/2026');

    assert.equal(activeItem.label, 'Datos fiscales');
    assert.deepEqual(screenMenuItemsOf(menuItems).map((menuItem) => menuItem.to),
        ['/', '/settings/profile', '/settings/billing/tax', '/settings/billing/cards']);
    assert.equal(parentMenuItemOf(menuItems, activeItem), billing);
    assert.equal(parentMenuItemOf(menuItems, billing), settings);
    assert.deepEqual(menuBreadcrumbsOf(menuItems, '/settings/billing/tax').map((crumb) => crumb.label),
        ['Inicio', 'Ajustes', 'Facturación', 'Datos fiscales']);
    // el grupo de arriba y el de en medio contienen al nieto (así se marcan y se abren los dos); nadie se contiene a sí mismo
    assert.equal(menuItemContains(settings, activeItem), true);
    assert.equal(menuItemContains(billing, activeItem), true);
    assert.equal(menuItemContains(activeItem, activeItem), false);
    assert.equal(menuItemContains(settings, null), false);
});

test('un nieto se filtra por permiso, y un submenú de adentro que se queda sin hijas no sale', () => {
    const menuItems = composeMenu(MODULES_WITH_NESTED_SUBMENU, {canAccess: createAccessChecker({abilities: []})});
    const settings = menuItems[1];

    assert.deepEqual(settings.children.map((child) => child.label), ['Perfil', 'Facturación']);
    assert.deepEqual(settings.children[1].children.map((child) => child.label), ['Datos fiscales']);
});

test('el badge de un submenú suma también lo de sus nietas', () => {
    const menuItems = composeMenu(MODULES_WITH_NESTED_SUBMENU);

    assert.deepEqual(menuBadgeOf(menuItems[1], {taxPending: 4}), {content: 4, isCount: true});
    assert.deepEqual(menuBadgeOf(menuItems[1].children[1], {taxPending: 4}), {content: 4, isCount: true});
});

test('con el mismo camino en tres niveles, la activa es la de más adentro', () => {
    const menuItems = composeMenu([
        {buildMenuItem: () => ({to: '/forms', label: 'Formularios', children: [
            {to: '/forms', label: 'Altas', children: [{to: '/forms', label: 'Alta sencilla'}, {to: '/forms/long', label: 'Alta larga'}]},
        ]})},
    ]);

    assert.equal(activeMenuItemOf(menuItems, '/forms').label, 'Alta sencilla');
    assert.deepEqual(menuBreadcrumbsOf(menuItems, '/forms').map((crumb) => crumb.label), ['Formularios', 'Altas', 'Alta sencilla']);
});

test('el badge de una entrada: su conteo del servidor, la suma de sus hijas o el badge fijo; un cero no se enseña', () => {
    const orders = {to: '/orders', badgeKey: 'pendingPayment'};
    const forms = {label: 'Formularios', children: [{to: '/a', badgeKey: 'drafts'}, {to: '/b', badgeKey: 'pendingPayment'}]};

    assert.deepEqual(menuBadgeOf(orders, {pendingPayment: 13}), {content: 13, isCount: true});
    assert.deepEqual(menuBadgeOf(forms, {drafts: 2, pendingPayment: 13}), {content: 15, isCount: true});
    assert.equal(menuBadgeOf(orders, {pendingPayment: 0}), null);
    assert.equal(menuBadgeOf(orders), null);
    assert.deepEqual(menuBadgeOf({to: '/metrics', badge: 'Nuevo'}), {content: 'Nuevo', isCount: false});
});

test('las pestañas del teléfono: las marcadas con mobileTab (o las primeras), hasta 4 y «Más» con el resto', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f'].map((name) => ({to: `/${name}`, label: name}));
    const marked = items.map((item, index) => ({...item, mobileTab: index % 2 === 1}));

    assert.deepEqual(mobileTabsOf(items).tabs.map((item) => item.label), ['a', 'b', 'c', 'd']);
    assert.deepEqual(mobileTabsOf(items).more.map((item) => item.label), ['e', 'f']);
    assert.deepEqual(mobileTabsOf(marked).tabs.map((item) => item.label), ['b', 'd', 'f']);
    assert.deepEqual(mobileTabsOf(items.slice(0, 5)), {tabs: items.slice(0, 5), more: []});
});

test('las pestañas que fijó la persona ganan a las marcadas, en el orden del menú', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f'].map((name) => ({to: `/${name}`, label: name, mobileTab: name === 'a'}));

    assert.deepEqual(mobileTabsOf(items, ['/f', '/c']).tabs.map((item) => item.label), ['c', 'f']);
    assert.deepEqual(mobileTabsOf(items, ['/f', '/c']).more.map((item) => item.label), ['a', 'b', 'd', 'e']);
    // una que ya no puede ver (o que el proyecto quitó) no cuenta; si no queda ninguna, vuelven las marcadas
    assert.deepEqual(mobileTabsOf(items, ['/borrada', '/e']).tabs.map((item) => item.label), ['e']);
    assert.deepEqual(mobileTabsOf(items, ['/borrada']).tabs.map((item) => item.label), ['a']);
    // nunca más de las que caben junto a «Más»
    assert.equal(mobileTabsOf(items, items.map((item) => item.to)).tabs.length, 4);
});

test('las pestañas del teléfono según las que caben a lo ancho (la barra mide su ancho)', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f'].map((name) => ({to: `/${name}`, label: name}));

    // pantalla angosta: caben 3 → 2 pestañas y «Más»
    assert.deepEqual(mobileTabsOf(items, null, 3).tabs.map((item) => item.label), ['a', 'b']);
    assert.deepEqual(mobileTabsOf(items, null, 3).more.map((item) => item.label), ['c', 'd', 'e', 'f']);
    // pantalla ancha: caben todas y no hay «Más»
    assert.deepEqual(mobileTabsOf(items, null, 8), {tabs: items, more: []});
    // las marcadas siguen mandando aunque quepan más
    const marked = items.map((item) => ({...item, mobileTab: item.label === 'b' || item.label === 'e'}));
    assert.deepEqual(mobileTabsOf(marked, null, 5).tabs.map((item) => item.label), ['b', 'e']);
    // aunque no quepa nada, al menos una pestaña junto a «Más»
    assert.equal(mobileTabsOf(items, null, 1).tabs.length, 1);
});

test('una entrada con liga a otro sistema (href) también sale, y un ícono ya pintado se vuelve componente', () => {
    const menuItems = composeMenu([{buildMenuItem: () => ({href: 'https://sistema-anterior/inicio', label: 'Regresar', icon: 'ícono'})}]);
    const [withIcon] = menuItemsWithIconsOf(menuItems);

    assert.equal(menuItems.length, 1);
    assert.equal(typeof withIcon.Icon, 'function');
    assert.equal(withIcon.Icon(), 'ícono');
});
