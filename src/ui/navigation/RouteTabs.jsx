// Pestañas por ruta: cada pestaña es una dirección, así se puede compartir la liga a una pestaña y abrirla en otra pestaña
// del navegador. Dos modos (mode):
//   path    cada pestaña es una página de las rutas del proyecto (to); la activa sale de la dirección. Son lugares: cada una
//           deja su paso en el historial y «atrás» regresa a la anterior
//   query   pestañas dentro de una misma pantalla, guardadas en la consulta (?tab=pagos); useActiveRouteTab dice cuál pintar.
//           Son la misma ficha vista por otro lado: por omisión REEMPLAZAN la entrada del historial, así «atrás» (y el
//           BackButton) sacan de la ficha en vez de pasear por sus pestañas (trampa pagada: con ocho pestañas, «Volver a la
//           lista» daba un paso por cada pestaña abierta). `replace` lo cambia en cualquiera de los dos modos
//
// Cada pestaña puede traer su ícono, un conteo (badge), su permiso (access, con la regla de ToolkitProvider: la que no se
// puede ver no sale) o estar apagada. Usa la navegación que conectó el proyecto (react-router, Next o la del navegador).
// En el teléfono se deslizan de lado.
//
//   <RouteTabs ariaLabel="Secciones del cliente" tabs={[
//       {to: `/customers/${id}`, label: 'Resumen', exact: true},
//       {to: `/customers/${id}/payments`, label: 'Pagos', badge: 3},
//       {to: `/customers/${id}/files`, label: 'Documentos', access: {ability: 'files.view'}},
//   ]} />
//
// El conteo (badge) va con la letra de SU pestaña (color inherit), sin relleno y con un borde de ese mismo color: su fondo
// es el de la pestaña, así que se lee igual que el nombre de la pestaña con cualquier tema (la pastilla de color del
// vidrio, una paleta oscura del proyecto). El Chip gris de MUI, con su letra oscura, no se leía sobre la pastilla rellena
// de la pestaña elegida (lo reportó un proyecto, que lo arreglaba en su tema). OJO: con un velo de color de relleno
// tampoco: acerca el fondo al color de la letra (con vidrio, en oscuro, 4.34:1 aun al 6 %).
//
// Se cambia desde el tema del proyecto, como las piezas de MUI: components.CalcitaRouteTabs con defaultProps y
// styleOverrides de sus partes: root, tab, badge.
//
// Genérico del paquete: function (regla de la casa).
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import {useAccessChecker} from '@/access/useCan.js';
import {piecePart, usePieceProps, withPieceSlots} from '@/theme/themePieces.js';
import {useToolkitNavigation} from '@/toolkit/toolkitContext.js';
import {warnUnknownProps} from '@/toolkit/unknownProps.js';
import {activeRouteTabOf, queryTabOf, searchWithTab} from '@/ui/navigation/routeTabMatching.js';

/** Dónde vive la pestaña: en la ruta o en la consulta. */
export const ROUTE_TABS_MODE = Object.freeze({path: 'path', query: 'query'});
const DEFAULT_PARAM_NAME = 'tab';

// el nombre de la pieza en el tema y sus partes (theme.components.CalcitaRouteTabs)
const THEME_NAME = 'CalcitaRouteTabs';
const RouteTabsRoot = piecePart(THEME_NAME, 'Root', Tabs);
const RouteTab = piecePart(THEME_NAME, 'Tab', Tab);
const RouteTabBadge = piecePart(THEME_NAME, 'Badge', Chip);
// qué tanto del color de la letra lleva el borde del conteo: se ve la cápsula sin competir con el número
const BADGE_BORDER_PERCENT = 45;

/**
 * Las pestañas que esta sesión puede ver.
 *
 * @param {object[]} tabs
 * @param {(access: object|undefined) => boolean} canAccess
 * @returns {object[]}
 */
const visibleTabsOf = (tabs, canAccess) => tabs.filter((tab) => !tab.hidden && canAccess(tab.access));

/**
 * La pestaña activa, para que la pantalla pinte lo suyo (sobre todo con mode query: la pantalla es una sola).
 *
 * @param {object[]} tabs las mismas de RouteTabs
 * @param {{mode?: string, paramName?: string}} [options]
 * @returns {string|null} el `to` (por ruta) o el `value` (por consulta) de la activa
 */
export function useActiveRouteTab(tabs, {mode = ROUTE_TABS_MODE.path, paramName = DEFAULT_PARAM_NAME} = {}) {
    const {useLocation} = useToolkitNavigation();
    const location = useLocation();
    const visibleTabs = visibleTabsOf(tabs, useAccessChecker());
    return mode === ROUTE_TABS_MODE.query
        ? queryTabOf(visibleTabs, location.search, paramName)
        : activeRouteTabOf(visibleTabs, location.pathname);
}

/**
 * @param {object} props
 * @param {Array<{to?: string, value?: string, label: import('react').ReactNode, icon?: import('react').ReactElement, badge?: import('react').ReactNode, access?: object, exact?: boolean, disabled?: boolean, hidden?: boolean}>} props.tabs
 *     to (por ruta) o value (por consulta); label ya traducido; badge: un conteo o un texto corto junto a la etiqueta
 * @param {string} props.ariaLabel ya traducido: de qué son estas pestañas (para el lector de pantalla)
 * @param {'path'|'query'} [props.mode] ROUTE_TABS_MODE
 * @param {string} [props.paramName] con mode query: el nombre en la consulta (por omisión 'tab')
 * @param {boolean} [props.replace] si cambiar de pestaña reemplaza la entrada del historial en lugar de agregar una. Por
 *     omisión sí con mode query (vistas de la misma ficha) y no con mode path (páginas distintas)
 * @param {(tab: object) => void} [props.onChange] avisa la pestaña que se eligió (la navegación ya la hace la liga)
 * @param {object} [props.sx]
 */
function RouteTabsContent(props) {
    const {tabs, ariaLabel, mode = ROUTE_TABS_MODE.path, paramName = DEFAULT_PARAM_NAME, replace, onChange, sx, ...unknownProps} = usePieceProps(props, THEME_NAME);
    warnUnknownProps(THEME_NAME, unknownProps);
    const {useLocation, Link} = useToolkitNavigation();
    const location = useLocation();
    const visibleTabs = visibleTabsOf(tabs, useAccessChecker());
    const isQuery = mode === ROUTE_TABS_MODE.query;
    const replacesHistory = replace ?? isQuery;
    const activeKey = isQuery ? queryTabOf(visibleTabs, location.search, paramName) : activeRouteTabOf(visibleTabs, location.pathname);

    return (
        // value false: ninguna pestaña coincide (MUI avisa en la consola si el valor no es de ninguna)
        <RouteTabsRoot value={activeKey ?? false} variant="scrollable" allowScrollButtonsMobile aria-label={ariaLabel}
                       ownSx={{minWidth: 0}} sx={sx}>
            {visibleTabs.map((tab) => {
                const key = isQuery ? tab.value : tab.to;
                const href = isQuery ? `${location.pathname}${searchWithTab(location.search, paramName, tab.value)}` : tab.to;
                const label = tab.badge === undefined || tab.badge === null ? tab.label : (
                    <Stack component="span" direction="row" sx={{alignItems: 'center', gap: 0.75}}>
                        <span>{tab.label}</span>
                        <RouteTabBadge size="small" label={tab.badge}
                                       ownSx={{height: 20, fontSize: 12, fontWeight: 600, color: 'inherit', bgcolor: 'transparent',
                                               border: `1px solid color-mix(in srgb, currentColor ${BADGE_BORDER_PERCENT}%, transparent)`}} />
                    </Stack>
                );
                return (
                    <RouteTab key={key} value={key} label={label} icon={tab.icon} iconPosition="start" disabled={tab.disabled}
                              component={Link} to={href} replace={replacesHistory} onClick={() => onChange?.(tab)} ownSx={{minHeight: 48}} />
                );
            })}
        </RouteTabsRoot>
    );
}

// lo que se exporta: la pieza con slots y slotProps para cambiar sus partes (themePieces.js)
const RouteTabs = withPieceSlots(RouteTabsContent, THEME_NAME);
export default RouteTabs;
