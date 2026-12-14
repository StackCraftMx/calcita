// El «Regresar» de un detalle. Dos formas (mode, BACK_BUTTON_MODE en backButtonMode.js):
//
// history (por omisión): un botón que regresa por el ROUTER. navigate(-1) regresa a la entrada anterior del historial con
// sus parámetros intactos: los filtros, el orden, la pestaña y la página que nuqs dejó en la URL de la lista siguen ahí.
// Si alguien llegó directo (pegó el enlace del detalle, abrió en pestaña nueva, recargó después de un login) no hay
// historial al que volver: se usa la última URL de la lista que se guardó en sessionStorage (lastListUrl.js) y, si
// tampoco hay, fallbackTo. Su TEXTO dice a dónde regresa: si la página anterior anotó su nombre de regreso (usePageName de
// navigationTrail.js), se pinta ese («Regresar al detalle del pedido 15»); si no, o si no hay historial, el label.
//
// link: una LIGA a la última URL de la lista (o a fallbackTo). Lo que lleva a otra pantalla es liga: se abre en otra
// pestaña, con la rueda del ratón, se copia su dirección, se ve a dónde va antes de picarle y el lector de pantalla la
// anuncia como enlace. Su texto es el label (a dónde lleva), nunca el nombre de la página anterior: la liga no regresa a
// ella sino a la lista. Para que la liga traiga los filtros, la lista anota su dirección (ServerTable listKey).
//
// Para toda la app, el modo va una vez en el tema: components.CalcitaBackButton.defaultProps.mode.
//
// Navega con la navegación del proveedor (ToolkitProvider), no con un router en particular.
//
// Se cambia desde el tema del proyecto, como las piezas de MUI: components.CalcitaBackButton con defaultProps, styleOverrides de
// sus partes (root) y slots/slotProps para cambiarlas.
//
// Genérico del paquete: function (regla de la casa).
import {useEffect, useState} from 'react';
import {useToolkitNavigation} from '@/toolkit/toolkitContext.js';
import {useToolkitTranslation} from '@/toolkit/useToolkitTranslation.js';
import Button from '@mui/material/Button';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import {recallListUrl} from '@/lastListUrl.js';
import {currentHistoryIndex, pageNameAt} from '@/navigationTrail.js';
import {BACK_BUTTON_MODE, checkBackButtonMode} from '@/ui/navigation/backButtonMode.js';
import {piecePart, usePieceProps, withPieceSlots} from '@/theme/themePieces.js';

// el nombre de la pieza en el tema y sus partes (theme.components.CalcitaBackButton)
const THEME_NAME = 'CalcitaBackButton';
const BackButtonRoot = piecePart(THEME_NAME, 'Root', Button);

/**
 * @param {object} props
 * @param {string} props.fallbackTo ruta de la lista sin filtros (último respaldo)
 * @param {string} [props.listKey] la misma llave con la que la lista anota su dirección (ServerTable listKey o
 *     useRememberListUrl)
 * @param {'history'|'link'} [props.mode] BACK_BUTTON_MODE: por el historial (por omisión) o como liga a la lista
 * @param {string} [props.label] ya traducido: a dónde lleva («Regresar a los pedidos»). Como liga es siempre su texto; por
 *     el historial, cuando la página anterior no anotó su nombre o no hay historial
 * @param {object} [props.texts] los textos que cambian, con la forma de `common` en los textos del paquete
 * @param {object} [props.sx] ajustes del botón (un margen, por ejemplo); lo demás que se le pase también llega al Button de MUI
 */
function BackButtonContent(props) {
    const {fallbackTo, listKey, mode = BACK_BUTTON_MODE.history, label, texts, ...buttonProps} = usePieceProps(props, THEME_NAME);
    checkBackButtonMode(mode);
    const {t} = useToolkitTranslation('common', texts);
    const {useNavigate, Link} = useToolkitNavigation();
    const navigate = useNavigate();

    // ─── como liga ───
    // la dirección anotada se lee ya en el navegador, al montar: en el servidor no hay sessionStorage y la liga sale con
    // fallbackTo. OJO: leerla al pintar haría que el HTML del servidor y el del navegador no coincidieran (Next)
    const [rememberedListUrl, setRememberedListUrl] = useState(null);
    useEffect(() => {
        if (mode === BACK_BUTTON_MODE.link) {
            setRememberedListUrl(listKey ? recallListUrl(listKey) : null);
        }
    }, [mode, listKey]);

    if (mode === BACK_BUTTON_MODE.link) {
        return (
            <BackButtonRoot size="small" color="inherit" startIcon={<ArrowBackIcon />} component={Link}
                            to={rememberedListUrl ?? fallbackTo} {...buttonProps}>
                {label ?? t('actions.back')}
            </BackButtonRoot>
        );
    }

    // ─── por el historial ───
    // react-router guarda en history.state un índice: 0 = primera entrada de esta pestaña en la app. Otro router no lo
    // guarda: entonces se toma como si no hubiera historial y se regresa a la última lista o a fallbackTo
    const historyIndex = currentHistoryIndex();
    const hasHistory = historyIndex > 0;
    const previousPageName = hasHistory ? pageNameAt(historyIndex - 1) : null;

    const goBack = () => {
        if (hasHistory) {
            navigate(-1);
            return;
        }
        navigate((listKey && recallListUrl(listKey)) || fallbackTo);
    };

    return (
        <BackButtonRoot size="small" color="inherit" startIcon={<ArrowBackIcon />} onClick={goBack} {...buttonProps}>
            {previousPageName ? t(previousPageName.labelKey, previousPageName.params) : (label ?? t('actions.back'))}
        </BackButtonRoot>
    );
}

// lo que se exporta: la pieza con slots y slotProps para cambiar sus partes (themePieces.js)
const BackButton = withPieceSlots(BackButtonContent, THEME_NAME);
export default BackButton;
