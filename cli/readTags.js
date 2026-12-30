// Lee un archivo de código sin compilarlo: el CLI no instala nada, así que no hay con qué compilar. Alcanza para lo que
// revisan check:pieces y check:texts: qué importa el archivo, qué etiquetas de JSX trae (con su renglón, sus atributos y lo que
// llevan adentro) y qué es código y qué es comentario.
//
// Lo que no es código se tapa con espacios, sin quitarlo: así un <form> dentro de un comentario no cuenta y cada letra sigue en
// su lugar (el renglón que se dice es el del archivo).
//
// Funciones puras: function (regla de la casa). Pruebas en readTags.test.js.

const TAG_START = /<([A-Za-z][\w.]*)/g;
const ATTRIBUTE_NAME = /[\w:-]+/y;
const IMPORT = /\bimport\s+([\w$*{}\s,]+?)\s+from\s*(['"])([^'"]+)\2/g;
const LINE_BREAK = '\n';

/**
 * Lo que hay en esta posición, si es un comentario o un texto entre comillas; null si es código.
 *
 * @param {string} code
 * @param {number} position
 * @returns {{end: number, isComment: boolean}|null} end: la posición donde termina
 */
function hiddenPartAt(code, position) {
    if (code.startsWith('//', position)) {
        const lineEnd = code.indexOf(LINE_BREAK, position);
        return {end: lineEnd === -1 ? code.length : lineEnd, isComment: true};
    }
    if (code.startsWith('/*', position)) {
        const closing = code.indexOf('*/', position + 2);
        return {end: closing === -1 ? code.length : closing + 2, isComment: true};
    }
    const quote = code[position];
    if (!['\'', '"', '`'].includes(quote)) {
        return null;
    }
    for (let next = position + 1; next < code.length; next += 1) {
        if (code[next] === '\\') {
            // lo que sigue a una diagonal va escapado: no cierra el texto
            next += 1;
        } else if (code[next] === quote) {
            return {end: next + 1, isComment: false};
        } else if (code[next] === LINE_BREAK && quote !== '`') {
            // unas comillas que no cierran en su renglón son un apóstrofo dentro de un texto («Don't»), no un texto entre comillas
            return null;
        }
    }
    return null;
}

/**
 * El código con lo que no lo es tapado con espacios.
 *
 * @param {string} code
 * @returns {{masked: string, readable: string}} masked: sin comentarios ni textos entre comillas (para ubicar las etiquetas);
 *     readable: solo sin comentarios (para leer un valor o un import)
 */
function maskedCodeOf(code) {
    const masked = code.split('');
    const readable = code.split('');
    const hide = (letters, from, to) => {
        for (let position = from; position < to; position += 1) {
            if (letters[position] !== LINE_BREAK) {
                letters[position] = ' ';
            }
        }
    };
    let position = 0;
    while (position < code.length) {
        const hidden = hiddenPartAt(code, position);
        if (!hidden) {
            position += 1;
            continue;
        }
        if (hidden.isComment) {
            hide(masked, position, hidden.end);
            hide(readable, position, hidden.end);
        } else {
            // las comillas se quedan: dicen dónde empieza y dónde termina el valor de un atributo
            hide(masked, position + 1, hidden.end - 1);
        }
        position = hidden.end;
    }
    return {masked: masked.join(''), readable: readable.join('')};
}

/** La posición de la llave que cierra la de openingPosition. */
function closingBraceOf(masked, openingPosition) {
    let depth = 0;
    for (let position = openingPosition; position < masked.length; position += 1) {
        if (masked[position] === '{') {
            depth += 1;
        } else if (masked[position] === '}') {
            depth -= 1;
            if (depth === 0) {
                return position;
            }
        }
    }
    return masked.length;
}

/**
 * Los atributos de una etiqueta y dónde termina. Regresa null si no era una etiqueta (una comparación, un tipo de TypeScript).
 *
 * @param {{masked: string, readable: string}} parts
 * @param {number} from la posición después del nombre de la etiqueta
 * @returns {{attributes: Record<string, string|true>, end: number}|null}
 */
function attributesAt({masked, readable}, from) {
    const attributes = {};
    let position = from;
    while (position < masked.length) {
        const letter = masked[position];
        if (/\s/.test(letter)) {
            position += 1;
        } else if (letter === '>') {
            return {attributes, end: position + 1};
        } else if (letter === '/' && masked[position + 1] === '>') {
            return {attributes, end: position + 2};
        } else if (letter === '{') {
            // {...props}: lo que trae no se sabe
            position = closingBraceOf(masked, position) + 1;
        } else {
            ATTRIBUTE_NAME.lastIndex = position;
            const name = ATTRIBUTE_NAME.exec(masked)?.[0];
            if (!name) {
                return null;
            }
            position += name.length;
            attributes[name] = true;
            if (masked[position] === '=') {
                const valueStart = position + 1;
                const valueEnd = masked[valueStart] === '{'
                    ? closingBraceOf(masked, valueStart)
                    : masked.indexOf(masked[valueStart], valueStart + 1);
                if (valueEnd === -1) {
                    return null;
                }
                attributes[name] = readable.slice(valueStart, valueEnd + 1);
                position = valueEnd + 1;
            }
        }
    }
    return null;
}

/**
 * El código sin sus comentarios; lo demás queda en su lugar.
 *
 * @param {string} code
 * @returns {string}
 */
export function withoutComments(code) {
    return maskedCodeOf(code).readable;
}

/**
 * Lo que importa un archivo, por el nombre con que lo usa.
 *
 * @param {string} code
 * @returns {Map<string, {from: string, name: string}>} name: el nombre con que lo exporta su archivo ('default' si es el suyo
 *     por omisión): import {Chip as MuiChip} from '@mui/material' → MuiChip: {from: '@mui/material', name: 'Chip'}
 */
export function importsOf(code) {
    const imports = new Map();
    for (const [, clause, , from] of withoutComments(code).matchAll(IMPORT)) {
        const namedList = /\{([^}]*)\}/.exec(clause)?.[1] ?? '';
        for (const part of namedList.split(',').map((text) => text.trim()).filter(Boolean)) {
            const [name, localName = name] = part.split(/\s+as\s+/);
            imports.set(localName, {from, name});
        }
        const defaultName = clause.replace(/\{[^}]*\}/, '').replace(',', '').trim();
        if (/^[\w$]+$/.test(defaultName)) {
            imports.set(defaultName, {from, name: 'default'});
        }
    }
    return imports;
}

/**
 * Las etiquetas de JSX de un archivo, en orden.
 *
 * @param {string} code
 * @returns {Array<{name: string, line: number, attributes: Record<string, string|true>, innerNames: string[], innerCode: string}>}
 *     attributes: el valor como está escrito ('"error"', '{color}'); true si el atributo va solo (select, noValidate).
 *     innerNames e innerCode: las etiquetas y el código que lleva adentro
 */
export function tagsOf(code) {
    const parts = maskedCodeOf(code);
    const found = [...parts.masked.matchAll(TAG_START)].flatMap((match) => {
        const read = attributesAt(parts, match.index + match[0].length);
        return read ? [{name: match[1], start: match.index, ...read}] : [];
    });
    return found.map(({name, start, end, attributes}) => {
        // una etiqueta que se cierra sola (<Dialog />) no lleva nada adentro
        const isSelfClosing = parts.masked.slice(start, end).endsWith('/>');
        const closing = isSelfClosing ? end : Math.max(end, parts.masked.indexOf(`</${name}>`, end));
        return {
            name, attributes,
            line: code.slice(0, start).split(LINE_BREAK).length,
            innerNames: found.filter((inner) => inner.start >= end && inner.start < closing).map((inner) => inner.name),
            innerCode: parts.masked.slice(end, closing),
        };
    });
}
