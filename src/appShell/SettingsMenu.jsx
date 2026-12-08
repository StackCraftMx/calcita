// Los ajustes sin sesión (del marco de walk-ot): tres botones de configuración que casi no se usan van juntos detrás de un
// engrane (AppearanceSettings: tamaño de letra, idioma y claro / oscuro), con los del proyecto y sus ligas (las de la cuenta:
// sin sesión siguen a la mano, como «Regresar al sistema»).
//
// Para el lector de pantalla y el teclado, igual que el menú de la cuenta (AccountMenu): el panel es un diálogo («Ajustes»)
// y solo las ligas van en una lista de menú. Antes todo era un Menu de MUI: los ajustes quedaban dentro de un menú que
// solo admite opciones y Tab lo cerraba sin pasar por ellos (no se podían cambiar sin mouse). El papel y la lista
// conservan las clases MuiMenu-paper y MuiMenu-list de cuando era un Menu.
//
// Se cambia desde el tema del proyecto, como las piezas de MUI: components.CalcitaSettingsMenu con defaultProps y
// styleOverrides de sus partes: divider.
//
// Genérico del paquete: function (regla de la casa).
import {useId, useState} from 'react';
import {useToolkitTranslation} from '@/toolkit/useToolkitTranslation.js';
import {useToolkitNavigation} from '@/toolkit/toolkitContext.js';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import MenuList from '@mui/material/MenuList';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

import AppearanceSettings from '@/appShell/AppearanceSettings.jsx';
import {barMenuPlacementOf} from '@/appShell/barMenuPlacement.js';
import {menuLinkItemsOf} from '@/appShell/MenuLinks.jsx';
import {piecePart, usePieceProps, withPieceSlots} from '@/theme/themePieces.js';
import {warnUnknownProps} from '@/toolkit/unknownProps.js';

// el nombre de la pieza en el tema y sus partes (theme.components.CalcitaSettingsMenu)
const THEME_NAME = 'CalcitaSettingsMenu';
const SettingsDivider = piecePart(THEME_NAME, 'Divider', Divider);

/**
 * @param {object} props
 * @param {boolean} [props.showFontSize]
 * @param {boolean} [props.showLanguage]
 * @param {boolean} [props.showColorScheme]
 * @param {import('react').ReactNode} [props.extraSettings] los ajustes del proyecto, debajo de los del paquete
 * @param {object[]} [props.menuLinks] las ligas propias (accountMenuItems), al final
 */
function SettingsMenuContent(props) {
    // lo que el proyecto puso en su tema (components.CalcitaSettingsMenu.defaultProps) y encima lo que llega aquí
    const {showFontSize = true, showLanguage = true, showColorScheme = true, extraSettings, menuLinks = [], ...unknownProps} = usePieceProps(props, THEME_NAME);
    warnUnknownProps(THEME_NAME, unknownProps);
    const {t} = useToolkitTranslation('layout');
    const {Link: RouterLink} = useToolkitNavigation();
    const [anchorElement, setAnchorElement] = useState(null);
    const panelId = useId();
    const isOpen = Boolean(anchorElement);
    // hacia arriba si la barra está abajo (teléfono con vidrio)
    const placement = barMenuPlacementOf(anchorElement);
    const hasAppearance = showFontSize || showLanguage || showColorScheme;
    const closeMenu = () => setAnchorElement(null);

    return (
        <>
            <Tooltip title={t('settings.open')}>
                <IconButton size="small" aria-label={t('settings.open')} aria-haspopup="dialog" aria-expanded={isOpen} aria-controls={isOpen ? panelId : undefined}
                            onClick={(event) => setAnchorElement(event.currentTarget)}>
                    <SettingsOutlinedIcon fontSize="small" />
                </IconButton>
            </Tooltip>
            <Popover anchorEl={anchorElement} open={isOpen} onClose={closeMenu}
                     anchorOrigin={placement.anchorOrigin} transformOrigin={placement.transformOrigin}
                     // el papel es el diálogo: al abrir recibe el foco (no hay una primera opción, como en la cuenta) y el lector
                     // de pantalla dice «Ajustes, diálogo»
                     slotProps={{paper: {id: panelId, role: 'dialog', 'aria-label': t('settings.open'), className: 'MuiMenu-paper',
                                         sx: {minWidth: 280, maxWidth: 360, py: 0.5, ...placement.gapSx}}}}>
                {/* py 1 es el margen que antes ponía la lista del Menu arriba y abajo (se ve igual) */}
                <Box sx={{py: 1}}>
                    {hasAppearance && <AppearanceSettings showFontSize={showFontSize} showLanguage={showLanguage} showColorScheme={showColorScheme} />}
                    {extraSettings && <>{hasAppearance && <SettingsDivider ownSx={{my: 0.5}} />}{extraSettings}</>}
                    {menuLinks.length > 0 && (hasAppearance || extraSettings) && <SettingsDivider ownSx={{my: 0.5}} />}
                    {/* solo las ligas van en la lista de menú (con las flechas); los ajustes, fuera de ella */}
                    {menuLinks.length > 0 && (
                        <MenuList className="MuiMenu-list" disablePadding>
                            {menuLinkItemsOf(menuLinks, {t, RouterLink, onClose: closeMenu})}
                        </MenuList>
                    )}
                </Box>
            </Popover>
        </>
    );
}

// lo que se exporta: la pieza con slots y slotProps para cambiar sus partes (themePieces.js)
const SettingsMenu = withPieceSlots(SettingsMenuContent, THEME_NAME);
export default SettingsMenu;
