// El menú de la app: COMPUESTO, no escrito.
//
// Cada módulo declara su entrada en su propia carpeta (modules/<módulo>/menu.js) y aquí solo se juntan, se filtran por
// permiso y se ordenan. Módulo nuevo con menú = cero ediciones en una lista central, y nadie pisa la entrada del vecino al
// resolver un merge.
//
// Forma de un menu.js:
//   export const order = 10;                           // posición en el menú (los que no dicen, al final)
//   export const access = {ability: 'orders.view'};    // la regla de quién lo ve (accessRules.js); sin ella, todos
//   export function buildMenuItem(context) {           // o buildMenuItems (en plural) para dos o más entradas
//       return {
//           to: '/orders', label: 'Pedidos',           // o labelKey: 'orders:menu.label' (se traduce al pintarse)
//           description: 'Todos los pedidos…',         // o descriptionKey: para las tarjetas de un inicio
//           section: 'Operación',                      // o sectionKey: el título de la sección del menú lateral
//           Icon: ReceiptLongOutlinedIcon,             // o icon: <Iconify icon="mdi:receipt" /> (un ícono ya pintado)
//           href: 'https://sistema-anterior/inicio',   // en lugar de to: una liga a otro sistema (carga la página completa)
//           badge: 3,                                  // opcional: el numerito o la palabra a la derecha («Nuevo»)
//           mobileTab: true,                           // opcional: va en la barra de pestañas del teléfono (mobileTabsOf)
//           mobileLabel: 'Mercado',                    // opcional, o mobileLabelKey: el nombre corto en esa barra
//           badgeKey: 'pendingPayment',                 // opcional: su conteo llega del servidor (AppLayout menuBadges)
//           matchPrefix: '/orders',                    // opcional: desde dónde se marca activo (por omisión, to)
//           access: {...},                             // opcional: una entrada con otra regla que su módulo
//           children: [{to: '/orders/returns', label: 'Devoluciones', access: {...}}],   // opcional: un submenú
//       };
//   }
// buildMenuItem puede regresar null (una pantalla apagada por configuración): no sale. Un submenú se filtra igual que las
// entradas, y si se queda sin hijas (y no lleva a ninguna pantalla propia) no sale.
//
// Una hija puede tener su propio submenú, en cualquier nivel («Ajustes › Facturación › Datos fiscales»). Todo
// lo de aquí recorre el árbol completo: los permisos, la pantalla abierta, las migas y los numeritos.
//
// El proyecto le pasa los módulos con el glob de Vite (o una lista, en otro empaquetador):
//   const menuModules = import.meta.glob('@/modules/*/menu.js', {eager: true});
//   const menuItems = composeMenu(menuModules, {canAccess, context: {session}});
//
// Funciones puras, sin React: function (regla de la casa). Se prueban con node --test (appMenu.test.js).

// la posición de un módulo que no dice su order: al final
const LAST_ORDER = 1000;

// la dirección del inicio: la primera miga
const HOME_PATH = '/';

/**
 * Las entradas del menú que le tocan a esta sesión, ordenadas.
 *
 * @param {Record<string, any>|any[]} menuModules lo que regresa import.meta.glob(..., {eager: true}) o una lista
 * @param {object} [options]
 * @param {(access: object|undefined) => boolean} [options.canAccess] la regla de permisos del proyecto; sin ella, todos
 * @param {object} [options.context] lo que reciben buildMenuItem(s): la sesión, la configuración…
 * @returns {object[]} las entradas, cada una con to y su texto
 */
export function composeMenu(menuModules, {canAccess = () => true, context = {}} = {}) {
    const modules = Array.isArray(menuModules) ? menuModules : Object.values(menuModules);
    return modules
        .filter((menuModule) => canAccess(menuModule.access))
        .sort((first, second) => (first.order ?? LAST_ORDER) - (second.order ?? LAST_ORDER))
        .flatMap((menuModule) => menuModule.buildMenuItems?.(context) ?? [menuModule.buildMenuItem?.(context)])
        .filter((menuItem) => Boolean(menuItem) && canAccess(menuItem.access))
        .map((menuItem) => withAllowedChildren(menuItem, canAccess))
        .filter((menuItem) => Boolean(menuItem.to) || Boolean(menuItem.href) || menuItem.children?.length > 0);
}

/**
 * Las entradas con su ícono como componente (Icon), que es lo que pintan las piezas del menú: el proyecto puede dar el
 * componente o un ícono ya pintado (icon, por ejemplo <Iconify icon="mdi:bank" /> de un sistema que ya usaba iconify).
 *
 * @param {object[]} menuItems
 * @returns {object[]}
 */
export function menuItemsWithIconsOf(menuItems) {
    return menuItems.map((menuItem) => {
        const Icon = menuItem.Icon ?? (menuItem.icon ? iconComponentOf(menuItem.icon) : undefined);
        const children = Array.isArray(menuItem.children) ? menuItemsWithIconsOf(menuItem.children) : menuItem.children;
        return {...menuItem, Icon, children};
    });
}

/** Un componente que pinta el ícono ya hecho (no recibe el tamaño: el proyecto lo pinta a su gusto). */
function iconComponentOf(icon) {
    const MenuIcon = () => icon;
    return MenuIcon;
}

/** Las hijas de una entrada; ninguna si no tiene submenú. */
function childrenOf(menuItem) {
    return Array.isArray(menuItem.children) ? menuItem.children : [];
}

/**
 * La entrada con solo las hijas que la sesión puede ver, en todos los niveles (una entrada sin submenú se queda igual).
 * Un submenú de adentro que se queda sin hijas (y no lleva a ninguna pantalla propia) tampoco sale, como los de arriba.
 *
 * @param {object} menuItem
 * @param {(access: object|undefined) => boolean} canAccess
 * @returns {object}
 */
function withAllowedChildren(menuItem, canAccess) {
    if (!Array.isArray(menuItem.children)) {
        return menuItem;
    }
    const children = menuItem.children
        .filter((child) => Boolean(child) && canAccess(child.access))
        .map((child) => withAllowedChildren(child, canAccess))
        .filter((child) => !Array.isArray(child.children) || child.children.length > 0 || Boolean(child.to) || Boolean(child.href));
    return {...menuItem, children};
}

/**
 * Todas las entradas del árbol, cada una seguida de las de su submenú (las de arriba primero).
 *
 * @param {object[]} menuItems
 * @returns {object[]}
 */
function allMenuItemsOf(menuItems) {
    return menuItems.flatMap((menuItem) => [menuItem, ...allMenuItemsOf(childrenOf(menuItem))]);
}

/**
 * Las entradas que llevan a una pantalla, con las de los submenús en todos los niveles (las de arriba primero).
 *
 * @param {object[]} menuItems lo que regresa composeMenu
 * @returns {object[]}
 */
export function screenMenuItemsOf(menuItems) {
    return allMenuItemsOf(menuItems).filter((menuItem) => Boolean(menuItem.to));
}

/**
 * ¿Está target dentro del submenú de menuItem, en cualquier nivel? «Ajustes» contiene a «Datos fiscales» aunque
 * esté dentro de «Facturación». Una entrada no se contiene a sí misma.
 *
 * Lo usan las piezas del menú para marcar el grupo de la pantalla abierta y abrirlo.
 *
 * @param {object} menuItem
 * @param {object|null} target
 * @returns {boolean}
 */
export function menuItemContains(menuItem, target) {
    if (!target) {
        return false;
    }
    return childrenOf(menuItem).some((child) => child === target || menuItemContains(child, target));
}

/**
 * Los submenús que contienen a una entrada, del de arriba al que la tiene directo: [«Ajustes», «Facturación»]
 * para «Datos fiscales». Vacío si la entrada está arriba o no está en el menú.
 *
 * @param {object[]} menuItems
 * @param {object|null} menuItem
 * @returns {object[]}
 */
function menuAncestorsOf(menuItems, menuItem) {
    const ancestors = [];
    // se baja por el árbol: en cada nivel, la entrada que la contiene
    let level = menuItems;
    let holder = level.find((candidate) => menuItemContains(candidate, menuItem));
    while (holder) {
        ancestors.push(holder);
        level = childrenOf(holder);
        holder = level.find((candidate) => menuItemContains(candidate, menuItem));
    }
    return ancestors;
}

/**
 * La entrada del menú de la pantalla abierta: la más específica gana (/orders/15 marca «Pedidos», no «Inicio»).
 *
 * Una pantalla que vive en otra dirección que su lista (el detalle /users/detail/4/15 de «Compradores», cuya lista es
 * /users/buyers) dice a qué entrada pertenece con useActiveMenuPath: esa dirección (declaredPath) manda sobre la de la
 * barra del navegador. Si no coincide con ninguna entrada, se marca por la dirección, como siempre.
 *
 *   activeMenuItemOf(menuItems, '/users/detail/4/15', '/users/buyers')   // la entrada «Compradores»
 *
 * @param {Array<{to: string, matchPrefix?: string}>} menuItems lo que regresa composeMenu
 * @param {string} pathname location.pathname
 * @param {string|null} [declaredPath] la dirección que declaró la pantalla abierta (useActiveMenuPath)
 * @returns {object|null}
 */
export function activeMenuItemOf(menuItems, pathname, declaredPath = null) {
    const declaredItem = declaredPath ? menuItemOfPath(menuItems, declaredPath) : null;
    if (declaredItem) {
        return declaredItem;
    }
    return menuItemOfPath(menuItems, pathname);
}

/**
 * La entrada más específica que corresponde a una dirección.
 *
 * @param {object[]} menuItems
 * @param {string} pathname
 * @returns {object|null}
 */
function menuItemOfPath(menuItems, pathname) {
    const matchingItems = screenMenuItemsOf(menuItems).filter((menuItem) => {
        const prefix = menuItem.matchPrefix ?? menuItem.to;
        // el inicio solo se marca en el inicio: todas las direcciones empiezan con '/'
        const isHome = prefix === HOME_PATH;
        return pathname === prefix || (!isHome && pathname.startsWith(`${prefix}/`));
    });
    matchingItems.sort((first, second) => {
        const lengthDifference = (second.matchPrefix ?? second.to).length - (first.matchPrefix ?? first.to).length;
        if (lengthDifference !== 0) {
            return lengthDifference;
        }
        // con el mismo camino (un submenú cuya primera hija lleva a donde mismo que él), gana la de más adentro: es la pantalla
        return menuAncestorsOf(menuItems, second).length - menuAncestorsOf(menuItems, first).length;
    });
    return matchingItems[0] ?? null;
}

/**
 * El submenú que tiene directo a una entrada, en cualquier nivel (para abrirlo y para las migas); null si la entrada
 * está arriba. De «Datos fiscales» es «Facturación», no «Ajustes».
 *
 * @param {object[]} menuItems lo que regresa composeMenu
 * @param {object|null} menuItem
 * @returns {object|null}
 */
export function parentMenuItemOf(menuItems, menuItem) {
    return menuAncestorsOf(menuItems, menuItem).at(-1) ?? null;
}

/**
 * Las migas de la pantalla abierta, sacadas del menú: el inicio, los submenús que la contienen (todos, del de arriba al
 * de adentro) y la entrada activa: Inicio › Ajustes › Facturación › Datos fiscales.
 * En el inicio, o en una pantalla que no está en el menú, regresa solo lo que encuentra (una o ninguna).
 *
 * @param {object[]} menuItems lo que regresa composeMenu
 * @param {string} pathname location.pathname
 * @param {string|null} [declaredPath] la dirección que declaró la pantalla abierta (useActiveMenuPath)
 * @returns {object[]} entradas del menú, en orden
 */
export function menuBreadcrumbsOf(menuItems, pathname, declaredPath = null) {
    const activeItem = activeMenuItemOf(menuItems, pathname, declaredPath);
    if (!activeItem) {
        return [];
    }
    const homeItem = menuItems.find((menuItem) => menuItem.to === HOME_PATH) ?? null;
    const ancestors = menuAncestorsOf(menuItems, activeItem);
    return [homeItem, ...ancestors, activeItem].filter((menuItem, index, crumbs) => Boolean(menuItem) && crumbs.indexOf(menuItem) === index);
}

/**
 * El badge de una entrada del menú: el conteo que llegó del servidor por su badgeKey (lo pendiente de esa pantalla), la
 * suma de todo su submenú si lo tiene, hijas y nietas (como las carpetas del iPhone), o el badge fijo de su menu.js
 * («Nuevo»). Un conteo en cero no se enseña: no hay nada pendiente.
 *
 *   menuBadgeOf({badgeKey: 'pendingPayment'}, {pendingPayment: 13})   // {content: 13, isCount: true}
 *
 * @param {object} menuItem una entrada de composeMenu
 * @param {Record<string, number>} [menuBadges] los conteos por badgeKey (el proyecto los pide a su servidor)
 * @returns {{content: number|string, isCount: boolean}|null}
 */
export function menuBadgeOf(menuItem, menuBadges = {}) {
    const countOf = (item) => {
        const count = item.badgeKey ? Number(menuBadges[item.badgeKey] ?? 0) : 0;
        return Number.isFinite(count) && count > 0 ? count : 0;
    };
    // lo de la entrada y lo de todo lo que cuelga de ella
    const total = allMenuItemsOf([menuItem]).reduce((sum, item) => sum + countOf(item), 0);
    if (total > 0) {
        return {content: total, isCount: true};
    }
    if (menuItem.badge !== undefined && menuItem.badge !== null && menuItem.badge !== '') {
        return {content: menuItem.badge, isCount: typeof menuItem.badge === 'number'};
    }
    return null;
}

// cuántas pestañas van en la barra del teléfono si no se dice otra cosa, como las de Apple: hasta 5; si hay más entradas,
// 4 y «Más» con el resto. La barra (MobileTabBar) pasa las que de verdad caben a lo ancho
const MOBILE_TAB_LIMIT = 5;
/** Cuántas puede fijar la persona en la barra: las que caben junto a «Más». */
export const PINNABLE_TAB_LIMIT = MOBILE_TAB_LIMIT - 1;

/**
 * Con qué se reconoce una entrada del menú para recordarla (las pestañas que fijó la persona): su ruta, o su llave de
 * texto si no navega. No el texto traducido: cambia con el idioma.
 *
 * @param {{to?: string, labelKey?: string, label?: string}} menuItem
 * @returns {string}
 */
export function menuItemKeyOf(menuItem) {
    return menuItem.to ?? menuItem.labelKey ?? menuItem.label;
}

/**
 * Las pestañas de la barra del teléfono y lo que va en «Más». Van las que fijó la persona (pinnedKeys, en el orden del
 * menú); si no fijó ninguna, las que el menu.js marca con mobileTab: true; si ninguna lo dice, las primeras. Si todas
 * las entradas caben (tabLimit), van todas y no hay «Más»; si no, tabLimit - 1 y «Más» con el resto.
 *
 * @param {object[]} menuItems lo que regresa composeMenu
 * @param {string[]|null} [pinnedKeys] las que eligió la persona (menuItemKeyOf); las que ya no existen o ya no puede ver
 *     no cuentan
 * @param {number} [tabLimit] cuántas caben en la barra contando «Más» (por omisión 5; la barra mide su ancho)
 * @returns {{tabs: object[], more: object[]}}
 */
export function mobileTabsOf(menuItems, pinnedKeys = null, tabLimit = MOBILE_TAB_LIMIT) {
    if (menuItems.length <= tabLimit) {
        return {tabs: menuItems, more: []};
    }
    const pinned = menuItems.filter((menuItem) => (pinnedKeys ?? []).includes(menuItemKeyOf(menuItem)));
    const marked = menuItems.filter((menuItem) => menuItem.mobileTab);
    let candidates = menuItems;
    if (pinned.length > 0) {
        candidates = pinned;
    } else if (marked.length > 0) {
        candidates = marked;
    }
    // una de las que caben es para «Más»
    const tabs = candidates.slice(0, Math.max(tabLimit - 1, 1));
    return {tabs, more: menuItems.filter((menuItem) => !tabs.includes(menuItem))};
}
