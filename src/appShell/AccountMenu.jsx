// La cuenta de quien está dentro, arriba a la derecha (como en las plantillas de MUI): un avatar con sus iniciales (o su
// foto) que abre un menú con su nombre y correo, Mi perfil, lo que el proyecto agregue (accountMenuItems: Facturación,
// Mis llaves…) y Salir.
//
// Se cambia desde el tema del proyecto, como las piezas de MUI: components.CalcitaAccountMenu con defaultProps y
// styleOverrides de sus partes: button, avatar, menu, header, name, settings.
//
// Para el lector de pantalla y el teclado: el panel es un diálogo («Su cuenta») y solo las ligas y «Salir» van en una
// lista de menú (role menu, con las flechas). Antes todo el panel era un Menu de MUI: los ajustes (letra, idioma, claro u
// oscuro) quedaban dentro de un menú que solo admite opciones (axe: aria-required-children) y, con el teclado, Tab
// cerraba el menú sin pasar por ellos: no se podían cambiar sin mouse. Ahora Tab recorre todo el panel y Esc lo cierra.
// Al abrir, el foco va a la primera liga, como antes. El nombre del botón empieza con lo que se ve, las iniciales («AM,
// Abrir el menú de su cuenta»; con foto, solo la acción): quien maneja la computadora con la voz dice «AM» y tiene que
// haber un botón con ese nombre (WCAG 2.5.3). OJO: esconder las iniciales del lector (aria-hidden) NO basta; se siguen
// viendo, y axe (label-content-name-mismatch) cuenta lo que se ve.
//
// La parte menu es el panel (Popover de MUI): con slotProps.menu la app le pasa sus props (anchorOrigin,
// transformOrigin…) y ganan a la colocación de Calcita (barMenuPlacementOf: hacia arriba si el botón está abajo). Así un
// marco propio acomoda el panel sin pedirlo. OJO: slotProps.menu.slotProps reemplaza el de Calcita entero (el ancho y la
// separación del papel); para cambiar el papel, styleOverrides.menu con '& .MuiMenu-paper'. El papel y la lista
// conservan las clases MuiMenu-paper y MuiMenu-list de cuando era un Menu: el CSS que un proyecto ya escribió sigue
// sirviendo.
//
// Genérico del paquete: function (regla de la casa).
import {useId, useState} from 'react';
import {useToolkitTranslation} from '@/toolkit/useToolkitTranslation.js';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';

import {initialsOf} from '@/appShell/menuItemText.js';
import {barMenuPlacementOf} from '@/appShell/barMenuPlacement.js';
import {menuLinkItemsOf} from '@/appShell/MenuLinks.jsx';
import {useToolkitNavigation} from '@/toolkit/toolkitContext.js';
import {MONOGRAM_GRAY, WHITE_LABEL} from '@/theme/components/glassComponents.js';
import {isGlassTheme} from '@/theme/glassSurface.js';
import {piecePart, usePieceProps, withPieceSlots} from '@/theme/themePieces.js';
import {VISUALLY_HIDDEN_SX} from '@/theme/visuallyHidden.js';
import {warnUnknownProps} from '@/toolkit/unknownProps.js';

// el nombre de la pieza en el tema y sus partes (theme.components.CalcitaAccountMenu)
const THEME_NAME = 'CalcitaAccountMenu';
const AccountButton = piecePart(THEME_NAME, 'Button', IconButton);
const AccountAvatar = piecePart(THEME_NAME, 'Avatar', Avatar);
const AccountPanel = piecePart(THEME_NAME, 'Menu', Popover);
const AccountHeader = piecePart(THEME_NAME, 'Header', Box);
const AccountName = piecePart(THEME_NAME, 'Name', Typography);
const AccountSettings = piecePart(THEME_NAME, 'Settings', Box);

/**
 * @param {object} props
 * @param {{name: string, email?: string, subtitle?: string, avatarUrl?: string}} props.user
 * @param {string} [props.profilePath] sin ella no sale «Mi perfil»
 * @param {Array<{to?: string, onClick?: Function, label?: string, labelKey?: string, Icon?: import('react').ElementType}>} [props.accountMenuItems]
 * @param {() => void} [props.onSignOut] sin él no sale «Salir»
 * @param {boolean} [props.isSigningOut]
 * @param {import('react').ReactNode} [props.settings] los ajustes de la app, entre los datos de la persona y sus ligas
 */
function AccountMenuContent(props) {
    // lo que el proyecto puso en su tema (components.CalcitaAccountMenu.defaultProps) y encima lo que llega aquí
    const {user, profilePath, accountMenuItems = [], onSignOut, isSigningOut = false, settings, ...unknownProps} = usePieceProps(props, THEME_NAME);
    warnUnknownProps(THEME_NAME, unknownProps);
    const {t} = useToolkitTranslation('layout');
    const {Link: RouterLink} = useToolkitNavigation();
    const [anchorElement, setAnchorElement] = useState(null);
    const panelId = useId();
    const avatarId = useId();
    const openTextId = useId();
    const isOpen = Boolean(anchorElement);
    const closeMenu = () => setAnchorElement(null);
    const menuLinks = [
        ...(profilePath ? [{to: profilePath, labelKey: 'layout:account.myProfile', Icon: PersonOutlineIcon}] : []),
        ...accountMenuItems,
    ];
    const hasLinks = menuLinks.length > 0;

    // hacia arriba si la barra está abajo (teléfono con vidrio)
    const placement = barMenuPlacementOf(anchorElement);

    const signOut = () => {
        closeMenu();
        onSignOut();
    };

    return (
        <>
            {/* describeChild: la ayuda describe al botón y no le pisa el nombre (que lleva las iniciales) */}
            <Tooltip title={t('account.open')} describeChild>
                <AccountButton size="small" aria-labelledby={`${avatarId} ${openTextId}`} aria-haspopup="dialog" aria-expanded={isOpen}
                               aria-controls={isOpen ? panelId : undefined} onClick={(event) => setAnchorElement(event.currentTarget)} ownSx={{p: 0.5}}>
                    {/* el nombre del botón: lo que muestra el avatar (las iniciales; con foto, nada) y la acción, que no se ve */}
                    <Box component="span" id={openTextId} sx={VISUALLY_HIDDEN_SX}>{t('account.open')}</Box>
                    <AccountAvatar id={avatarId} src={user.avatarUrl} alt="" ownSx={(theme) => ({
                        width: 32, height: 32, fontSize: '0.875rem', bgcolor: 'secondary.main', color: 'secondary.contrastText',
                        // con vidrio, en oscuro el monograma de Apple (gris oscuro con letra blanca), el que se aprobó. Antes lo
                        // ponía el tema porque su regla de oscuro le ganaba a este sx; ahora el sx gana en los dos modos
                        ...(isGlassTheme(theme) && theme.applyStyles('dark', {bgcolor: MONOGRAM_GRAY.dark, color: WHITE_LABEL})),
                    })}>
                        {initialsOf(user.name)}
                    </AccountAvatar>
                </AccountButton>
            </Tooltip>
            <AccountPanel anchorEl={anchorElement} open={isOpen} onClose={closeMenu}
                          anchorOrigin={placement.anchorOrigin} transformOrigin={placement.transformOrigin}
                          slotProps={{paper: {className: 'MuiMenu-paper', sx: {minWidth: settings ? 300 : 240, maxWidth: 360, ...placement.gapSx}}}}>
                {/* el diálogo: py 1 es el margen que antes ponía la lista del Menu arriba y abajo (se ve igual) */}
                <Box id={panelId} role="dialog" aria-label={t('account.panel')} sx={{py: 1}}>
                    <AccountHeader ownSx={{px: 2, py: 1.25}}>
                        <AccountName variant="subtitle2" noWrap ownSx={{fontWeight: 600}}>{user.name}</AccountName>
                        {user.email && <Typography variant="body2" color="textSecondary" noWrap>{user.email}</Typography>}
                        {user.subtitle && <Typography variant="caption" color="textSecondary" component="p" noWrap>{user.subtitle}</Typography>}
                    </AccountHeader>
                    {/* los ajustes de la app (letra, idioma, claro u oscuro y los del proyecto): en la cuenta y no sueltos en la barra */}
                    {settings && <Divider />}
                    {settings && <AccountSettings ownSx={{py: 0.5}}>{settings}</AccountSettings>}
                    {(hasLinks || onSignOut) && <Divider />}
                    {/* solo las opciones van en la lista de menú; autoFocusItem: al abrir, el foco en la primera (como el Menu) */}
                    {(hasLinks || onSignOut) && (
                        <MenuList className="MuiMenu-list" autoFocusItem={isOpen} disablePadding>
                            {menuLinkItemsOf(menuLinks, {t, RouterLink, onClose: closeMenu})}
                            {hasLinks && onSignOut && <Divider component="li" />}
                            {onSignOut && (
                                <MenuItem onClick={signOut} disabled={isSigningOut}>
                                    <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
                                    <ListItemText primary={t('signOut')} />
                                </MenuItem>
                            )}
                        </MenuList>
                    )}
                </Box>
            </AccountPanel>
        </>
    );
}

// lo que se exporta: la pieza con slots y slotProps para cambiar sus partes (themePieces.js)
const AccountMenu = withPieceSlots(AccountMenuContent, THEME_NAME);
export default AccountMenu;
