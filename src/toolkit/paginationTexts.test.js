// Pruebas de las palabras del paginador de MUI: salen de los textos del paquete en el idioma de la app, el total con el
// formato de la app («1,382» en es-MX, no «1382» como los textos en español de MUI) y lo que cambie el proyecto gana.
// Sin navegador: pnpm test.
import assert from 'node:assert/strict';
import {test} from 'node:test';

import {formattersOf} from '@/formatting.js';
import {paginationTextsOf} from '@/toolkit/paginationTexts.js';
import {translateWith} from '@/toolkit/toolkitSettings.js';

// las palabras como las arma ToolkitProvider: el traductor del namespace table y el formato de número de la app
function paginationTextsIn(settings) {
    return paginationTextsOf(
        (key, values) => translateWith(settings, 'table', key, values),
        formattersOf(() => ({timeZone: 'America/Mexico_City', currency: 'MXN', ...settings})).formatNumber,
    );
}
const SPANISH = {language: 'es', texts: {}, translate: null};
const ENGLISH = {language: 'en', texts: {}, translate: null};

test('en español: «Filas por página», el total como en México y el nombre de cada flecha', () => {
    const texts = paginationTextsIn(SPANISH);
    assert.equal(texts.labelRowsPerPage, 'Filas por página:');
    assert.equal(texts.labelDisplayedRows({from: 1, to: 25, count: 1382}), '1–25 de 1,382');
    assert.equal(texts.labelDisplayedRows({from: 12301, to: 12345, count: 12345}), '12,301–12,345 de 12,345');
    assert.deepEqual(['first', 'last', 'next', 'previous'].map(texts.getItemAriaLabel),
        ['Ir a la primera página', 'Ir a la última página', 'Ir a la página siguiente', 'Ir a la página anterior']);
});

test('en inglés, las mismas palabras que MUI trae en inglés', () => {
    const texts = paginationTextsIn(ENGLISH);
    assert.equal(texts.labelRowsPerPage, 'Rows per page:');
    assert.equal(texts.labelDisplayedRows({from: 1, to: 25, count: 1382}), '1–25 of 1,382');
    assert.equal(texts.getItemAriaLabel('next'), 'Go to next page');
});

test('sin total (MUI manda -1) dice «de más de»', () => {
    assert.equal(paginationTextsIn(SPANISH).labelDisplayedRows({from: 26, to: 50, count: -1}), '26–50 de más de 50');
    assert.equal(paginationTextsIn(ENGLISH).labelDisplayedRows({from: 26, to: 50, count: -1}), '26–50 of more than 50');
});

test('lo que cambie el proyecto en sus textos gana', () => {
    const texts = paginationTextsIn({...SPANISH, texts: {es: {table: {pagination: {rowsPerPage: 'Clientes por página:'}}}}});
    assert.equal(texts.labelRowsPerPage, 'Clientes por página:');
    assert.equal(texts.labelDisplayedRows({from: 1, to: 25, count: 30}), '1–25 de 30');
});
