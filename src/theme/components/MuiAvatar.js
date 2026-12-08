// El avatar con iniciales, en todos los estilos del tema: el «monograma» de Apple (el de Contactos), iniciales blancas
// sobre un gris que las deja leer (monogramOf, junto a los demás colores de Apple en glassComponents.js). El de MUI ponía
// letras claras sobre gris en claro (4.29:1) y casi negras sobre gris oscuro en oscuro (1.79:1): lo midió axe en la
// bandeja de correo y en el tablero, sin vidrio y en el minimalista. Antes solo el estilo con vidrio lo traía. Un avatar con
// foto no cambia (la foto tapa el fondo).
//
// Funciones puras, sin React: function (regla de la casa).
import {monogramOf} from '@/theme/components/glassComponents.js';

/**
 * @returns {object} el `components` del tema de MUI
 */
export function MuiAvatar() {
    return {
        MuiAvatar: {
            styleOverrides: {
                colorDefault: ({theme}) => monogramOf(theme),
            },
        },
    };
}
