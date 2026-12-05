// El submenú de una entrada como menú de acciones de Apple: un menú flotante con las hijas (ícono, nombre y su badge) y
// la pantalla abierta marcada. Lo usan el menú lateral encogido (sale a la DERECHA del ícono), la barra de pestañas del
// teléfono (sale ARRIBA de la pestaña) y el menú de arriba (sale DEBAJO de su botón): un solo lugar para los tres.
//
// Una hija con su propio submenú («Ajustes › Facturación › Datos fiscales») se abre DENTRO del mismo menú, con
// «‹ Regresar» arriba, como los submenús de ActionsMenu: igual en el teléfono, donde no hay cursor para un menú que sale
// de otro. Con el teclado, → entra y ← regresa. La hija que tiene adentro la pantalla abierta va en negritas.
//
// Se cambia desde el tema del proyecto, como las piezas de MUI: components.CalcitaSubmenuActionsMenu con defaultProps y
// styleOverrides de sus partes: badge.
//
// Genérico del paquete: function (regla de la casa).
import {useEffect, useRef, useState} from 'react';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';

import {menuItemLabelOf, menuLinkPropsOf} from '@/appShell/menuItemText.js';
import {menuBadgeOf, menuItemContains, menuItemKeyOf} from '@/navigation/appMenu.js';
import {textSizeOf} from '@/theme/appleTracking.js';
import {useToolkitNavigation} from '@/toolkit/toolkitContext.js';
import {useToolkitTranslation} from '@/toolkit/useToolkitTranslation.js';
import {piecePart, usePieceProps, withPieceSlots} from '@/theme/themePieces.js';
import {warnUnknownProps} from '@/toolkit/unknownProps.js';

// el nombre de la pieza en el tema y sus partes (theme.components.CalcitaSubmenuActionsMenu)
const THEME_NAME = 'CalcitaSubmenuActionsMenu';
const SubmenuBadge = piecePart(THEME_NAME, 'Badge', Chip);

/**
 * Hacia dónde sale el menú: a la derecha del botón (menú lateral), arriba de él (pestañas del teléfono) o debajo, donde lo
 * pone MUI por omisión (menú de arriba).
 */
export const SUBMENU_PLACEMENT = Object.freeze({side: 'side', above: 'above', below: 'below'});

// lo que se separa el menú de su botón, lo ancho mínimo y el tamaño del badge (px)
const GAP_PIXELS = 12;
const MIN_WIDTH_PIXELS = 220;
const BADGE_PIXELS = 11;
// debajo del botón: lo poquito que se separa de él (en unidades de spacing)
const BELOW_GAP = 0.5;
// el nombre de la hija que tiene adentro la pantalla abierta
const CONTAINS_ACTIVE_FONT_WEIGHT = 600;

const PLACEMENTS = Object.freeze({
    [SUBMENU_PLACEMENT.side]: {
        anchorOrigin: {vertical: 'top', horizontal: 'right'}, transformOrigin: {vertical: 'top', horizontal: 'left'}, gapSx: {ml: `${GAP_PIXELS}px`},
    },
    [SUBMENU_PLACEMENT.above]: {
        anchorOrigin: {vertical: 'top', horizontal: 'center'}, transformOrigin: {vertical: 'bottom', horizontal: 'center'}, gapSx: {mt: `-${GAP_PIXELS}px`},
    },
    // sin anchorOrigin ni transformOrigin: los de MUI, debajo del botón (también de derecha a izquierda)
    [SUBMENU_PLACEMENT.below]: {gapSx: {mt: BELOW_GAP}},
});

/**
 * De dónde cuelga el menú. Sin origen propio, NI se pasa: anchorOrigin={undefined} pisa el de MUI (debajo del botón) y lo
 * deja encima de él (pasó con el menú de arriba).
 */
function originPropsOf(position) {
    return position.anchorOrigin ? {anchorOrigin: position.anchorOrigin, transformOrigin: position.transformOrigin} : {};
}

/** ¿La entrada tiene un submenú con algo adentro? */
function hasChildrenOf(menuItem) {
    return Array.isArray(menuItem.children) && menuItem.children.length > 0;
}

/**
 * Los renglones del nivel abierto y los submenús por los que se entró, siguiendo sus llaves (menuItemKeyOf).
 *
 * @param {object} menuItem la entrada de donde sale el menú
 * @param {string[]} openKeys las llaves de los submenús abiertos, del primero al último
 * @returns {{items: object[], parents: object[]}}
 */
function levelOf(menuItem, openKeys) {
    const parents = [];
    let items = menuItem.children ?? [];
    for (const key of openKeys) {
        const parent = items.find((item) => menuItemKeyOf(item) === key);
        if (!parent || !hasChildrenOf(parent)) {
            break;
        }
        parents.push(parent);
        items = parent.children;
    }
    return {items, parents};
}

/**
 * @param {object} props
 * @param {Element|null} props.anchorElement el botón del que cuelga (null = cerrado)
 * @param {() => void} props.onClose
 * @param {object} props.menuItem la entrada con sus hijas (children)
 * @param {object|null} props.activeItem la entrada de la pantalla abierta
 * @param {Record<string, number>} [props.menuBadges] los conteos del servidor por badgeKey
 * @param {() => void} [props.onNavigate] al elegir una hija
 * @param {'side'|'above'|'below'} [props.placement] SUBMENU_PLACEMENT; por omisión a la derecha
 */
function SubmenuActionsMenuContent(props) {
    // lo que el proyecto puso en su tema (components.CalcitaSubmenuActionsMenu.defaultProps) y encima lo que llega aquí
    const {anchorElement, onClose, menuItem, activeItem, menuBadges, onNavigate, placement = SUBMENU_PLACEMENT.side, ...unknownProps} = usePieceProps(props, THEME_NAME);
    warnUnknownProps(THEME_NAME, unknownProps);
    const {t} = useToolkitTranslation('layout');
    const {Link: RouterLink} = useToolkitNavigation();
    const position = PLACEMENTS[placement] ?? PLACEMENTS[SUBMENU_PLACEMENT.side];
    // los submenús abiertos, guardados junto con el botón del que se abrieron: si el menú se cierra y se abre desde otro
    // botón (otra pestaña del teléfono), arranca desde arriba sin que nadie tenga que limpiarlos
    const [openLevel, setOpenLevel] = useState({anchorElement: null, keys: []});
    const openKeys = openLevel.anchorElement === anchorElement ? openLevel.keys : [];
    const {items, parents} = levelOf(menuItem, openKeys);
    const listRef = useRef(null);
    const shownDepth = useRef(openKeys.length);

    // al entrar a un submenú o regresar, el renglón que se picó ya no existe y con el teclado se seguiría a ciegas: el foco
    // va a la pantalla abierta si está en este nivel y, si no, al primer renglón. Es lo que hace MUI al abrir el menú, y
    // MUI 7 ya lo hacía solo al cambiar de nivel (MUI 9 no): así los dos quedan igual. Al abrir el menú no se toca
    useEffect(() => {
        if (shownDepth.current !== openKeys.length) {
            shownDepth.current = openKeys.length;
            const list = listRef.current;
            (list?.querySelector('[role="menuitem"].Mui-selected') ?? list?.querySelector('[role="menuitem"]'))?.focus();
        }
    }, [openKeys.length]);

    const openChild = (child) => setOpenLevel({anchorElement, keys: [...openKeys, menuItemKeyOf(child)]});
    const goBack = () => setOpenLevel({anchorElement, keys: openKeys.slice(0, -1)});
    // al cerrarse, la siguiente vez abre desde arriba aunque sea el mismo botón
    const close = () => {
        setOpenLevel({anchorElement: null, keys: []});
        onClose();
    };

    return (
        <Menu anchorEl={anchorElement} open={Boolean(anchorElement)} onClose={close}
              {...originPropsOf(position)}
              slotProps={{
                  paper: {sx: {minWidth: MIN_WIDTH_PIXELS, ...position.gapSx}},
                  list: {ref: listRef, onKeyDown: (event) => {
                      if (event.key === 'ArrowLeft' && parents.length > 0) {
                          event.preventDefault();
                          goBack();
                      }
                  }},
              }}>
            {parents.length > 0 && [
                <MenuItem key="__back" onClick={goBack} sx={{fontWeight: CONTAINS_ACTIVE_FONT_WEIGHT}}>
                    <ListItemIcon><ChevronLeftRoundedIcon fontSize="small" /></ListItemIcon>
                    <ListItemText primary={menuItemLabelOf(parents.at(-1), t)} secondary={t('drawer.submenuBack')} />
                </MenuItem>,
                <Divider key="__back-divider" />,
            ]}
            {items.map((child) => {
                const ChildIcon = child.Icon;
                const badge = menuBadgeOf(child, menuBadges);
                const hasChildren = hasChildrenOf(child);
                // una hija con submenú no lleva a ninguna parte: abre su nivel aquí mismo
                const childProps = hasChildren
                    ? {
                        'aria-haspopup': 'menu',
                        onClick: () => openChild(child),
                        onKeyDown: (event) => {
                            if (event.key === 'ArrowRight') {
                                event.preventDefault();
                                openChild(child);
                            }
                        },
                    }
                    : {
                        ...menuLinkPropsOf(child, RouterLink),
                        selected: child === activeItem,
                        onClick: () => {
                            close();
                            onNavigate?.();
                        },
                    };
                return (
                    <MenuItem key={child.to ?? child.href ?? menuItemLabelOf(child, t)} {...childProps}>
                        {ChildIcon && <ListItemIcon><ChildIcon fontSize="small" /></ListItemIcon>}
                        <ListItemText slotProps={{primary: {sx: {fontWeight: hasChildren && menuItemContains(child, activeItem) ? CONTAINS_ACTIVE_FONT_WEIGHT : undefined}}}}>
                            {menuItemLabelOf(child, t)}
                        </ListItemText>
                        {badge && <SubmenuBadge label={badge.content} size="small" color="primary" ownSx={{height: 20, ml: 1.5, ...textSizeOf(BADGE_PIXELS)}} />}
                        {hasChildren && <ChevronRightRoundedIcon fontSize="small" sx={{ml: 1.5, color: 'text.secondary'}} />}
                    </MenuItem>
                );
            })}
        </Menu>
    );
}

// lo que se exporta: la pieza con slots y slotProps para cambiar sus partes (themePieces.js)
const SubmenuActionsMenu = withPieceSlots(SubmenuActionsMenuContent, THEME_NAME);
export default SubmenuActionsMenu;
