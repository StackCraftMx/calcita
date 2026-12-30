// Pruebas de los textos que nadie lee (la parte de check:texts que mira del texto hacia el código).
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';

import {filesOf, isAppCode} from './sourceFiles.js';
import {PACKAGE_FAMILIES, unreadTextsOf} from './unreadTexts.js';

const PACKAGE_KEYS = ['common:upload.invalidType', 'common:actions.save', 'kanban:empty'];

/** Las llaves sin leer, con el código y los textos de la prueba. */
const unreadOf = (textKeys, ...codes) => unreadTextsOf({textKeys, codes, packageKeys: PACKAGE_KEYS}).map(({key}) => key);

test('una llave se lee escrita tal cual, con su namespace o sin él, y también en una opción que no es t()', () => {
    const code = "t('list.title'); t(\"orders:list.empty\"); const menu = {labelKey: 'orders:menu'}; t(`list.help`);";
    assert.deepEqual(unreadOf(['orders:list.title', 'orders:list.empty', 'orders:menu', 'orders:list.help', 'orders:list.old'], code), ['orders:list.old']);
});

test('una llave armada con una variable lee a toda su familia, y a nadie más', () => {
    const code = "t(`status.${labelOf({value})}.label`); t('kind.' + kind); fetch(`/orders/${id}`); t(`${namespace}:${key}`);";
    assert.deepEqual(unreadOf(['orders:status.paid.label', 'orders:status.paid.hint', 'orders:kind.big', 'orders:id'], code), ['orders:status.paid.hint', 'orders:id']);
});

test('una llave con algo pegado al final se lee si el código también trae la primera parte', () => {
    const code = "const KEYS = {cash: 'method.cash'}; return isShort ? `${key}Short` : key;";
    assert.deepEqual(unreadOf(['orders:method.cashShort', 'orders:method.cardShort'], code), ['orders:method.cardShort']);
});

test('la llave de una consulta o el nombre de un archivo no dan por leído un namespace entero', () => {
    const code = "const queryKey = `orders:${page}`; const prefix = `orders${kind}`; const fileName = `${name}_${date}`; const option = {labelKey: `kind.${kind}`};";
    assert.deepEqual(unreadOf(['orders:list.title', 'orders:document_9', 'orders:kind.big'], code), ['orders:list.title', 'orders:document_9']);
    // dentro de t() sí es una llave: lee las del namespace que diga
    assert.deepEqual(unreadOf(['orders:document_9'], 't(`orders:${name}`)'), []);
});

test('los textos de un diccionario se leen por el lugar que se le dio a dictionaryEntryOf', () => {
    const code = "dictionaryEntryOf('paid', 'orderStatus.paid', 'success');";
    const textKeys = ['dictionaries:orderStatus.paid.label', 'dictionaries:orderStatus.paid.tooltip', 'dictionaries:orderStatus.lost.label'];
    assert.deepEqual(unreadOf(textKeys, code), ['dictionaries:orderStatus.lost.label']);
});

test('lo que cambia un texto de Calcita se lee; lo que está en un comentario, no', () => {
    const textKeys = ['common:upload.invalidType', 'common:language.switchTo.fr', 'validation:fields.name.required', 'orders:list.old'];
    assert.deepEqual(unreadOf(textKeys, "// antes: t('list.old')"), ['orders:list.old']);
});

test('un texto de Calcita puesto en otro lugar dice cuál es el suyo', () => {
    const textKeys = ['profile:upload.invalidType', 'upload:invalidType', 'app:common.upload.invalidType', 'orders:empty'];
    const unread = unreadTextsOf({textKeys, codes: [''], packageKeys: PACKAGE_KEYS});
    assert.deepEqual(unread.map(({packageKey}) => packageKey), ['common:upload.invalidType', 'common:upload.invalidType', 'common:upload.invalidType', null]);
});

test('PACKAGE_FAMILIES tiene todas las llaves opcionales que Calcita arma con una variable', async () => {
    const files = (await filesOf(new URL('../src', import.meta.url).pathname)).filter(isAppCode);
    const codes = await Promise.all(files.map((file) => readFile(file, 'utf8')));
    // t(`languageName.${entry.code}`, {defaultValue: …}): lo que va antes de la variable
    const optionalKeys = codes.flatMap((code) => [...code.matchAll(/\b(?:t|translate)\(\s*`(?:\$\{NAMESPACE\}:)?([\w.]+)\$\{[^`]*`,\s*\{[^)]*?defaultValue/g)]);
    const families = [...new Set(optionalKeys.map(([, family]) => family))];
    assert.ok(families.length > 3, 'no encontré las llaves opcionales en src/: ¿cambió la forma de escribirlas?');
    assert.deepEqual(families.filter((family) => !PACKAGE_FAMILIES.some((known) => known.endsWith(`:${family}`))), []);
});
