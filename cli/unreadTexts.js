// Los textos del proyecto que nadie lee: ni su código ni Calcita. Uno puesto en el lugar equivocado no truena ni avisa: en la
// pantalla sigue saliendo el de fábrica y parece que el cambio no se publicó.
//
// Una llave cuenta como leída si el código la trae:
//   - escrita tal cual, con su namespace o sin él: t('list.title'), labelKey: 'orders:menu';
//   - armada con una variable: t(`status.${value}`) y t('status.' + value) leen todas las de status;
//   - otra llave con algo al final: `${key}Short` lee status.paidShort si el código también trae status.paid;
//   - en un diccionario: dictionaryEntryOf('paid', 'orderStatus.paid', …) lee orderStatus.paid.label, .tooltip y .shortLabel;
// o si la lee Calcita: es una de las suyas, o de una familia que cada proyecto completa (PACKAGE_FAMILIES).
//
// Una llave que llega del servidor no se puede seguir así: el equipo la anota en calcita.json, con su motivo (ver checkTexts.js).
//
// Funciones puras: function (regla de la casa). Pruebas en unreadTexts.test.js.
import {withoutComments} from './readTags.js';

const DICTIONARIES_NAMESPACE = 'dictionaries';
const DICTIONARY_TEXT = /\.(?:label|tooltip|shortLabel)$/;
// las llaves que Calcita pide con un nombre que pone el proyecto: otro idioma, otro formato de descarga, el campo de un formulario
export const PACKAGE_FAMILIES = Object.freeze([
    'common:download.formats.', 'common:language.switchTo.', 'layout:languageName.', 'mexico:cfdi.voucherTypes.', 'security:activity.kinds.',
    'validation:fields.',
]);

const QUOTED_TEXT = /(['"])((?:\\.|(?!\1)[^\\\n])*)\1/g;
const TEMPLATE_TEXT = /(\bt\(\s*)?`((?:\\.|[^`\\])*)`/g;
// ${value}, y también con un objeto adentro: ${labelOf({value})}
const TEMPLATE_VARIABLE = /\$\{(?:[^{}]|\{[^{}]*\})*\}/;
// lo que puede llevar una llave: letras, números, puntos, dos puntos y guiones (una ruta o una frase no pasan)
const KEY_CHARACTERS = /^[\w.:-]*$/;
// un tramo de llave: «status.» o «.title»
const KEY_STEP = /[A-Za-z]\.|\.[A-Za-z]/;
const REGEX_SPECIALS = /[.*+?^${}()|[\]\\]/g;

/**
 * ¿Una plantilla con variables puede ser una llave? Dentro de t(), si trae alguna letra fija. Afuera (labelKey: `status.${value}`)
 * se le pide además un tramo con su punto: `orders${kind}` o `orders:${page}` son casi siempre la llave de una consulta, y contarla
 * como texto daría por leído todo el namespace.
 */
function isKeyTemplate(fixedParts, isInsideT) {
    const fixedText = fixedParts.join('');
    return fixedParts.every((part) => KEY_CHARACTERS.test(part)) && (isInsideT ? /[A-Za-z]/ : KEY_STEP).test(fixedText);
}

/**
 * Lo que el código escribe que puede ser una llave.
 *
 * @param {string[]} codes el contenido de cada archivo de código (sin los de textos ni las pruebas)
 * @returns {{written: Set<string>, patterns: RegExp[], endings: Set<string>}} written: tal cual; patterns: las que llevan una
 *     variable; endings: lo que se le pega al final a otra llave
 */
function keysWrittenIn(codes) {
    const written = new Set();
    const patterns = new Map();
    const endings = new Set();
    for (const code of codes.map(withoutComments)) {
        for (const [, , text] of code.matchAll(QUOTED_TEXT)) {
            written.add(text);
            // 'status.' + value
            if (/^[\w:-][\w.:-]*\.$/.test(text)) {
                patterns.set(text, new RegExp(`^${text.replace(REGEX_SPECIALS, '\\$&')}`));
            }
        }
        for (const [, insideT, text] of code.matchAll(TEMPLATE_TEXT)) {
            const fixedParts = text.split(TEMPLATE_VARIABLE);
            if (fixedParts.length === 1) {
                written.add(text);
            } else if (isKeyTemplate(fixedParts, Boolean(insideT))) {
                patterns.set(text, new RegExp(`^${fixedParts.map((part) => part.replace(REGEX_SPECIALS, '\\$&')).join('.+')}$`));
            } else if (fixedParts.length === 2 && fixedParts[0] === '' && /^\w+$/.test(fixedParts[1])) {
                endings.add(fixedParts[1]);
            }
        }
    }
    return {written, patterns: [...patterns.values()], endings};
}

/**
 * La llave de Calcita que se llama igual, para decir dónde va el texto: «upload.invalidType» puesto en otro namespace.
 *
 * @param {string} dottedPath el namespace y la llave del proyecto, con puntos ('profile.upload.invalidType')
 * @param {string[]} packageKeys las de Calcita ('common:upload.invalidType')
 * @returns {string|null}
 */
function packageKeyLike(dottedPath, packageKeys) {
    // con una sola palabra («title») se parecen por casualidad: se piden dos o más
    const alike = packageKeys.filter((packageKey) => {
        const path = packageKey.split(':')[1];
        return path.includes('.') && `.${dottedPath}`.endsWith(`.${path}`);
    });
    return alike[0] ?? null;
}

/**
 * @param {object} options
 * @param {string[]} options.textKeys las llaves del proyecto, con su namespace ('orders:list.title')
 * @param {string[]} options.codes el contenido de cada archivo de código (sin los de textos ni las pruebas)
 * @param {string[]} options.packageKeys las llaves de los textos de Calcita, con su namespace
 * @returns {Array<{key: string, packageKey: string|null}>} las que nadie lee; packageKey: la de Calcita que se llama igual
 */
export function unreadTextsOf({textKeys, codes, packageKeys}) {
    const {written, patterns, endings} = keysWrittenIn(codes);
    const packageKeySet = new Set(packageKeys);
    const isInCode = (key) => written.has(key) || patterns.some((pattern) => pattern.test(key))
        || [...endings].some((ending) => key.endsWith(ending) && written.has(key.slice(0, -ending.length)));
    return textKeys.filter((fullKey) => {
        const [namespace, key] = fullKey.split(':');
        const dictionaryKey = namespace === DICTIONARIES_NAMESPACE ? key.replace(DICTIONARY_TEXT, '') : key;
        return !packageKeySet.has(fullKey) && !PACKAGE_FAMILIES.some((family) => fullKey.startsWith(family))
            && ![fullKey, key, dictionaryKey].some(isInCode);
    }).map((fullKey) => ({key: fullKey, packageKey: packageKeyLike(fullKey.replace(':', '.'), packageKeys)}));
}
