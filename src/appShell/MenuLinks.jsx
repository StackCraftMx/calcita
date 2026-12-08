// Las ligas propias de la app en el menú de la cuenta o en el del engrane (accountMenuItems): Mi perfil, Facturación,
// «Regresar al sistema»… Una liga de la app (to) navega con el router; una de otro sistema (href) es una dirección normal;
// sin ninguna de las dos, solo hace lo suyo (onClick). El ícono es un componente (Icon) o uno ya pintado (icon).
//
// Una sola pieza para los dos menús: sin sesión las ligas siguen a la mano detrás del engrane (en un sistema que ya existía,
// «Regresar» se perdía porque solo lo pintaba la cuenta).
//
// OJO: es una función que entrega las opciones sueltas, no un componente. El MenuList de MUI solo maneja bien a sus
// hijas DIRECTAS (cuál recibe el foco al abrir y cuál se alcanza con Tab): con las opciones envueltas en un componente,
// MUI veía un solo hijo y ninguna opción quedaba alcanzable con el teclado.
//
// Genérico del paquete: function (regla de la casa).
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import {menuItemLabelOf} from '@/appShell/menuItemText.js';

/**
 * Las opciones del menú, una por liga, para ponerlas directo dentro de un MenuList.
 *
 * @param {Array<{to?: string, href?: string, onClick?: Function, label?: string, labelKey?: string, Icon?: import('react').ElementType, icon?: import('react').ReactNode}>} links
 * @param {object} options
 * @param {Function} options.t el traductor de la pieza que pinta el menú (namespace layout)
 * @param {import('react').ElementType} options.RouterLink la liga del router (useToolkitNavigation)
 * @param {() => void} options.onClose cierra el menú al elegir
 * @returns {import('react').ReactElement[]}
 */
export function menuLinkItemsOf(links, {t, RouterLink, onClose}) {
    return links.map((menuLink) => {
        const Icon = menuLink.Icon;
        const linkProps = menuLink.to ? {component: RouterLink, to: menuLink.to} : menuLink.href ? {component: 'a', href: menuLink.href} : {};
        const label = menuItemLabelOf(menuLink, t);
        return (
            <MenuItem key={menuLink.to ?? menuLink.href ?? label} {...linkProps}
                      onClick={() => {
                          onClose();
                          menuLink.onClick?.();
                      }}>
                {(Icon || menuLink.icon) && <ListItemIcon>{Icon ? <Icon fontSize="small" /> : menuLink.icon}</ListItemIcon>}
                <ListItemText primary={label} />
            </MenuItem>
        );
    });
}
