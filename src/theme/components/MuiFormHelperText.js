// El texto de ayuda de un campo apagado se lee igual que el de uno encendido: muchas veces dice POR QUÉ está apagado
// («Para cambiarlo, comuníquese con el administrador»). El de MUI lo ponía en el gris de lo apagado (text.disabled) y daba
// 2.52:1 sobre blanco, cuando la norma pide 4.5:1 (lo midió axe en Mi perfil). El campo y su nombre sí se ven apagados.
//
// Funciones puras, sin React: function (regla de la casa).
import {paletteOf} from '@/theme/components/paletteOf.js';

/**
 * @returns {object} el `components` del tema de MUI
 */
export function MuiFormHelperText() {
    return {
        MuiFormHelperText: {
            styleOverrides: {
                root: ({theme}) => ({'&.Mui-disabled:not(.Mui-error)': {color: paletteOf(theme).text.secondary}}),
            },
        },
    };
}
