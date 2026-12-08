// Texto que no se ve pero el lector de pantalla sí lee: «orden ascendente» junto a la flecha ↑, que es solo dibujo.
//
// OJO: no es display: none ni visibility: hidden (eso lo esconde también del lector). Es la receta de siempre: medir 1 px y
// recortarse (clip), sin margen ni borde que muevan lo de alrededor.
//
// Funciones puras, sin React: function (regla de la casa).

/** El sx que esconde un texto a la vista y lo deja para el lector de pantalla. */
export const VISUALLY_HIDDEN_SX = Object.freeze({
    position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden', clip: 'rect(0 0 0 0)',
    whiteSpace: 'nowrap', border: 0,
});
