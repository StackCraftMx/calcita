// El ajuste de dónde van las acciones de cada pantalla en escritorio: arriba en la barra (lo de omisión) o dentro de la
// pantalla, junto a su título (AppLayout barActionsPlacement). Va en el menú de la cuenta junto al estilo: es otro ejemplo
// de accountSettings. Solo sale en escritorio: en el teléfono las acciones siempre flotan arriba, a un pulgar, y el ajuste
// no cambiaría nada.
//
// Lo elegido se recuerda en este navegador (useBarActionsPlacementChoice); si el almacenamiento está bloqueado o nunca
// eligió, en la barra.
//
// Lo renderiza la app: arrow (regla de la casa).
import {useState} from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import {BAR_ACTIONS_PLACEMENT_MODE, DESKTOP_MEDIA_QUERY, SettingSection, useToolkitTranslation} from '@stackcraftmx/calcita';

const STORAGE_KEY = 'calcita-examples:bar-actions';
// las opciones del ajuste: primero la de omisión
const PLACEMENT_OPTIONS = Object.freeze([BAR_ACTIONS_PLACEMENT_MODE.bar, BAR_ACTIONS_PLACEMENT_MODE.inlineOnDesktop]);

const readStoredPlacement = () => {
    try {
        const storedValue = window.localStorage.getItem(STORAGE_KEY);
        return PLACEMENT_OPTIONS.includes(storedValue) ? storedValue : BAR_ACTIONS_PLACEMENT_MODE.bar;
    } catch {
        return BAR_ACTIONS_PLACEMENT_MODE.bar;
    }
};

/**
 * Lo elegido y cómo cambiarlo; se guarda solo cuando la persona elige.
 *
 * @returns {[string, (placement: string) => void]}
 */
export const useBarActionsPlacementChoice = () => {
    const [placement, setPlacement] = useState(readStoredPlacement);
    const choosePlacement = (nextPlacement) => {
        setPlacement(nextPlacement);
        try {
            window.localStorage.setItem(STORAGE_KEY, nextPlacement);
        } catch {
            // almacenamiento bloqueado: cambia igual, solo no se recuerda
        }
    };
    return [placement, choosePlacement];
};

export const BarActionsPlacementSetting = ({value, onChange}) => {
    const {t} = useToolkitTranslation('shell');
    return (
        <Box sx={{display: 'none', [DESKTOP_MEDIA_QUERY]: {display: 'block'}}}>
            <Divider sx={{my: 0.5}} />
            <SettingSection label={t('barActions.label')} value={value} onChange={onChange}
                            options={PLACEMENT_OPTIONS.map((placement) => ({value: placement, label: t(`barActions.${placement}`)}))} />
        </Box>
    );
};
