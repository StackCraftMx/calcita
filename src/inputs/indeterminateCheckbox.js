// La casilla «a medias» (están marcadas algunas de un grupo: «Todos los permisos», «Elegir todos») que el lector de pantalla
// entiende igual con MUI 7 y con MUI 9.
//
// OJO, MUI 7: a la casilla nativa le pone aria-checked="mixed", y la norma no lo permite en un <input type="checkbox">
// (axe: aria-conditional-attr; lo marcó en la matriz de permisos solo con MUI 7). Lo correcto es la propiedad
// indeterminate del <input>, que React no sabe poner; MUI 9 ya la pone. Aquí: sin el aria-checked y con la propiedad
// puesta a mano, igual en los dos. La referencia va en slotProps.input.ref: MUI 9 ya no acepta inputRef en la casilla.
//
//   <Checkbox indeterminate={isSome} slotProps={{input: {...indeterminateInputPropsOf(isSome), 'aria-label': 'Todos'}}} />
//
// Funciones puras, sin React: function (regla de la casa).

/**
 * Lo que va en slotProps.input de una casilla que puede quedar «a medias»: sin el aria-checked que le pone MUI 7, y una
 * referencia que le pone al <input> su propiedad indeterminate (así la anuncia el lector: «marcada a medias»).
 *
 * @param {boolean} isIndeterminate
 * @returns {{'aria-checked': undefined, ref: (input: HTMLInputElement|null) => void}}
 */
export function indeterminateInputPropsOf(isIndeterminate) {
    return {
        'aria-checked': undefined,
        ref: (input) => {
            if (input) {
                input.indeterminate = Boolean(isIndeterminate);
            }
        },
    };
}
