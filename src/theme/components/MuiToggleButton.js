// El botón de un grupo para elegir (claro u oscuro, el tamaño de letra): la letra del que no está elegido en el gris del
// texto secundario del tema. El de MUI (action.active, negro al 54 %) quedaba en 4.43:1 sobre el gris de la tira del
// minimalista y del vidrio, y la norma pide 4.5:1 (lo midió axe en los ajustes de la cuenta).
//
// Funciones puras, sin React: function (regla de la casa).
import {paletteOf} from '@/theme/components/paletteOf.js';

/**
 * @returns {object} el `components` del tema de MUI
 */
export function MuiToggleButton() {
    return {
        MuiToggleButton: {
            styleOverrides: {
                root: ({theme}) => ({color: paletteOf(theme).text.secondary}),
            },
        },
    };
}
