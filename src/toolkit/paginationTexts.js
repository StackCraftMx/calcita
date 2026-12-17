// Lo que dice el pie de un paginador de MUI (TablePagination) en el idioma de la app: «Filas por página:», «1–25 de 1,382» y
// el nombre de cada flecha para el lector de pantalla («Ir a la página siguiente»).
//
// Lo usan ToolkitProvider, que se lo pone a todo paginador de MUI de la app sin que la pantalla le pase nada (con TablePagination
// suelto, debajo de unas tarjetas), y ServerTable, en su pie de la tabla y en el de las tarjetas: las mismas palabras en todos
// los pies. Sin esto el paginador de MUI sale en inglés («Rows per page», «1–10 of 121») y nada avisa.
//
// OJO: los números se escriben con los formatos de la app («1,382» en es-MX), no con los de MUI. Los textos en español de MUI
// escriben a la española: «1382» y «12.345», que en México se lee como decimal (medido en el pie de Pedidos).
//
// Las palabras viven en los textos del paquete (table.pagination): se cambian con `texts` de ToolkitProvider, como todas.
//
// Funciones puras, no renderizan: function (regla de la casa).

// el total que MUI manda cuando no lo sabe (TablePagination con count -1): entonces se dice «de más de 25»
const UNKNOWN_TOTAL = -1;

/**
 * Las tres props de TablePagination que llevan palabras, en el idioma de `t`.
 *
 * @param {(key: string, values?: object) => string} t el traductor del namespace table (useToolkitTranslation('table'))
 * @param {(value: number) => string} formatNumber el formato de número de la app (useFormatters)
 * @returns {{
 *     labelRowsPerPage: string,
 *     labelDisplayedRows: (shown: {from: number, to: number, count: number}) => string,
 *     getItemAriaLabel: (type: 'first'|'last'|'next'|'previous') => string,
 * }}
 */
export function paginationTextsOf(t, formatNumber) {
    return {
        labelRowsPerPage: t('pagination.rowsPerPage'),
        labelDisplayedRows: ({from, to, count}) => (count === UNKNOWN_TOTAL
            ? t('pagination.displayedRowsWithoutTotal', {from: formatNumber(from), to: formatNumber(to)})
            : t('pagination.displayedRows', {from: formatNumber(from), to: formatNumber(to), total: formatNumber(count)})),
        // MUI nombra cuatro flechas: first, last, next y previous (la llave es la misma palabra)
        getItemAriaLabel: (type) => t(`pagination.${type}`),
    };
}
