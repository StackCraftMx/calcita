// Cómo regresa BackButton: por el historial del navegador o como liga a la lista.
//
//   history (por omisión): un botón que regresa a la entrada anterior del historial (navigate(-1)), con sus filtros
//                          intactos; su texto dice el nombre de la página anterior. Sin historial, a la última lista
//                          anotada o a fallbackTo.
//   link:                  una liga de verdad a la última lista anotada (o a fallbackTo): se abre en otra pestaña, con la
//                          rueda del ratón, se copia su dirección, se ve a dónde va antes de picarle y el lector de
//                          pantalla la anuncia como enlace. Pide que la lista anote su dirección (ServerTable listKey).
//
// Diccionario y su revisión, no renderizan: function (regla de la casa).

/** Cómo regresa BackButton (su prop `mode`). */
export const BACK_BUTTON_MODE = Object.freeze({history: 'history', link: 'link'});

/**
 * Un modo que no existe truena con los que sí: escrito mal ('liga'), el botón no debe quedarse callado en el de siempre.
 *
 * @param {unknown} mode
 */
export function checkBackButtonMode(mode) {
    const knownModes = Object.values(BACK_BUTTON_MODE);
    if (!knownModes.includes(mode)) {
        throw new RangeError(`BackButton: mode es ${knownModes.join(' o ')} (llegó ${JSON.stringify(mode)}).`);
    }
}
