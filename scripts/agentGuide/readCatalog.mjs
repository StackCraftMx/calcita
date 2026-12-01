// Lee del código el catálogo de Calcita para la guía de agentes: cada puerta del paquete, lo que exporta (por sección, como
// están en su archivo) y de cada pieza su primera idea, sus props, su nombre en el tema, su espacio de textos, su archivo de
// tipos y su ejemplo en Hecho en Calcita. Sale del código para que la guía no se quede vieja: se arma en cada build.
//
// Qué lee:
//   - las puertas, de vite.config.js (ENTRIES);
//   - de cada archivo fuente: su comentario de arriba (la primera oración), los @param props.x del JSDoc (sin corchetes =
//     obligatoria), THEME_NAME o piecePart('…') y useToolkitTranslation('…');
//   - de los ejemplos (examples/src/modules/catalog/demos), qué demo importa cada nombre.
//
// Script de construcción, sin React: function (regla de la casa).
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {dirname, join, relative} from 'node:path';

const ROOT = join(dirname(new URL(import.meta.url).pathname), '..', '..');
const DEMOS_FOLDER = 'examples/src/modules/catalog/demos';
// una oración de más de esto se corta con «…»: el catálogo es para encontrar la pieza, el detalle está en sus tipos
const MAX_DESCRIPTION = 170;

function readText(file) {
    return readFileSync(join(ROOT, file), 'utf8');
}

/** La primera idea del comentario de arriba de un archivo: hasta el primer punto o la primera línea vacía. */
export function descriptionOf(text) {
    const lines = [];
    for (const line of text.split('\n')) {
        if (!line.startsWith('//')) {
            break;
        }
        const content = line.replace(/^\/\/\s?/, '').trim();
        if (!content) {
            break;
        }
        lines.push(content);
    }
    // sin la puerta entre paréntesis (ya va en el título). Se corta en el punto y no en los dos puntos: casi siempre
    // anuncian lo que sigue y cortar ahí dejaba «El proveedor del paquete:»
    const joined = lines.join(' ').replace(/\s*\(@stackcraftmx\/calcita[^)]*\)/g, '');
    const firstSentence = firstSentenceOf(joined);
    return firstSentence.length > MAX_DESCRIPTION ? `${firstSentence.slice(0, MAX_DESCRIPTION - 1)}…` : firstSentence;
}

/**
 * Hasta el primer punto que termina una oración. OJO: el punto de «p. ej.» o de una lista numerada («1. Pide…») no
 * termina nada; cortar ahí dejaba descripciones como «…que no se puede interrumpir (p.».
 */
function firstSentenceOf(text) {
    for (const match of text.matchAll(/\.(?=\s|$)/g)) {
        const wordBefore = text.slice(0, match.index).split(/[\s(]/).at(-1);
        const isAbbreviation = /^(\p{L}|ej|\d+)$/u.test(wordBefore);
        if (!isAbbreviation) {
            return text.slice(0, match.index + 1);
        }
    }
    return text;
}

/** Lleva un import de un archivo («@/x» o «./x») a su ruta desde la raíz del repo. */
function resolveSource(fromFile, specifier) {
    if (specifier.startsWith('@/')) {
        return `src/${specifier.slice(2)}`;
    }
    if (specifier.startsWith('.')) {
        return relative(ROOT, join(ROOT, dirname(fromFile), specifier));
    }
    return specifier;
}

/** Los «export {a, b as c} from '…'» de un archivo, con el nombre que se ve afuera y el de adentro. */
function reExportsOf(file, text) {
    return [...text.matchAll(/export\s*\{([\s\S]*?)\}\s*from\s*'([^']+)';/g)].map((match) => ({
        at: match.index,
        source: resolveSource(file, match[2]),
        names: match[1].split(',').map((name) => name.trim()).filter(Boolean).map((name) => {
            const [original, alias] = name.split(/\s+as\s+/);
            return {outside: alias ?? original, inside: original};
        }),
    }));
}

/**
 * Sigue un barril hasta el archivo de cada nombre.
 * OJO: una puerta puede pasar por un archivo que solo re-exporta (src/DataTable/index.js): sin seguirlo, la tabla de
 * servidor salía en un solo renglón con 35 nombres y sin las props de ninguno.
 */
function followBarrel(source, names, depth = 0) {
    if (depth > 4 || !/\.js$/.test(source) || !existsSync(join(ROOT, source))) {
        return [{source, names}];
    }
    const inner = reExportsOf(source, readText(source));
    if (!inner.length) {
        return [{source, names}];
    }
    const found = [];
    const rest = [];
    for (const name of names) {
        const statement = inner.find((candidate) => candidate.names.some((entry) => entry.outside === name.inside));
        if (statement) {
            const entry = statement.names.find((candidate) => candidate.outside === name.inside);
            found.push({source: statement.source, name: {outside: name.outside, inside: entry.inside}});
        } else {
            rest.push(name);
        }
    }
    const bySource = new Map();
    for (const {source: target, name} of found) {
        bySource.set(target, [...(bySource.get(target) ?? []), name]);
    }
    return [
        ...(rest.length ? [{source, names: rest}] : []),
        ...[...bySource].flatMap(([target, targetNames]) => followBarrel(target, targetNames, depth + 1)),
    ];
}

/** Lo que exporta una puerta, en orden y con su sección («// ─── configuración ───»). */
function exportsOf(entryFile) {
    const text = readText(entryFile);
    const sections = [...text.matchAll(/^\/\/ ─+ (.+?) ─*$/gm)].map((match) => ({at: match.index, title: match[1].trim()}));
    const sectionAt = (index) => sections.filter((section) => section.at < index).at(-1)?.title ?? '';
    const found = [];
    for (const statement of reExportsOf(entryFile, text)) {
        for (const {source, names} of followBarrel(statement.source, statement.names)) {
            found.push({section: sectionAt(statement.at), source, names: names.map((name) => name.outside)});
        }
    }
    for (const match of text.matchAll(/export\s*\*\s*from\s*'([^']+)';/g)) {
        found.push({section: sectionAt(match.index), source: resolveSource(entryFile, match[1]), names: ['*']});
    }
    return found;
}

/**
 * Los parámetros de una función, solo sus nombres. Lo que se desarma ({a, b = 1}) se acorta; se cuentan los paréntesis
 * porque con un regex hasta el primer «)» se cortaba en «canAccess = ()».
 */
function paramsAt(text, from) {
    const params = [];
    let depth = 0;
    let current = '';
    for (let index = from; index < Math.min(text.length, from + 600); index += 1) {
        const char = text[index];
        if (depth === 0 && (char === ')' || char === ',')) {
            params.push(current.trim());
            current = '';
            if (char === ')') {
                break;
            }
            continue;
        }
        if ('({['.includes(char)) {
            depth += 1;
        } else if (')}]'.includes(char)) {
            depth -= 1;
        }
        current += char;
    }
    return params.filter(Boolean).map((param) => {
        if (param.startsWith('{')) {
            return '{…}';
        }
        if (param.startsWith('[')) {
            return '[…]';
        }
        return param.split('=')[0].trim();
    }).join(', ');
}

/** Lo que dice un archivo fuente de sí mismo; null si no existe. */
function sourceInfoOf(file) {
    if (!existsSync(join(ROOT, file))) {
        return null;
    }
    const text = readText(file);
    const props = [];
    for (const match of text.matchAll(/^\s*\*\s*@param\s.*?\s(\[?)props\.(\w+)(?=[\s\]=])/gm)) {
        if (!props.some((prop) => prop.name === match[2])) {
            props.push({name: match[2], isRequired: !match[1]});
        }
    }
    return {
        description: descriptionOf(text),
        props,
        themeName: text.match(/const THEME_NAME = '(\w+)'/)?.[1] ?? text.match(/piecePart\('(\w+)'/)?.[1] ?? null,
        textSpaces: [...new Set([...text.matchAll(/useToolkitTranslation\('([\w-]+)'/g)].map((match) => match[1]))],
        signatureOf: (name) => {
            const start = text.match(new RegExp(`export (?:async )?function\\*? ${name}\\(|export const ${name} = (?:async )?\\(`));
            return start ? `${name}(${paramsAt(text, start.index + start[0].length)})` : name;
        },
    };
}

/** Los archivos de código de una carpeta, con su ruta desde la raíz del repo. */
function codeFilesOf(folder) {
    return readdirSync(join(ROOT, folder)).flatMap((entry) => {
        const path = join(folder, entry);
        return statSync(join(ROOT, path)).isDirectory() ? codeFilesOf(path) : (/\.(jsx?|tsx?)$/.test(entry) ? [path] : []);
    });
}

/** Qué demos de Hecho en Calcita importan cada nombre del paquete. */
function demosByName() {
    const found = new Map();
    for (const file of codeFilesOf(DEMOS_FOLDER)) {
        const text = readText(file);
        for (const match of text.matchAll(/import\s*(?:type\s*)?\{([\s\S]*?)\}\s*from\s*'@stackcraftmx\/calcita(\/[\w-]+)?'/g)) {
            for (const raw of match[1].split(',')) {
                const name = raw.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0];
                if (name) {
                    found.set(name, [...(found.get(name) ?? []), file]);
                }
            }
        }
    }
    return found;
}

/** «@mui/material/Button» → «@mui/material»; «dayjs/plugin/utc.js» → «dayjs». */
function packageNameOf(specifier) {
    const parts = specifier.split('/');
    return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

/**
 * Las librerías que pide una puerta: se sigue cada import de sus archivos (también los import() perezosos) y se juntan
 * las de afuera que el paquete declara como peerDependencies. Sale del código y no del README para que no se quede viejo:
 * sin ellas, el import truena al buscar el archivo y no dice qué falta.
 */
function requiredPackagesOf(entryFile, peerNames) {
    const found = new Set();
    const visited = new Set();
    const pending = [entryFile];
    while (pending.length) {
        const file = pending.pop();
        if (visited.has(file)) {
            continue;
        }
        visited.add(file);
        const text = readText(file);
        for (const match of text.matchAll(/(?:from\s*|import\s*\(\s*|import\s+)'([^']+)'/g)) {
            const specifier = match[1];
            if (specifier.startsWith('@/') || specifier.startsWith('.')) {
                const target = resolveSource(file, specifier);
                if (existsSync(join(ROOT, target)) && /\.(jsx?)$/.test(target)) {
                    pending.push(target);
                }
            } else if (peerNames.has(packageNameOf(specifier))) {
                found.add(packageNameOf(specifier));
            }
        }
    }
    return [...found].sort();
}

/** «git+https://github.com/x/y.git» → «https://github.com/x/y». */
function repositoryUrlOf(packageJson) {
    return packageJson.repository.url.replace(/^git\+/, '').replace(/\.git$/, '');
}

/**
 * El catálogo completo.
 *
 * @returns {{version: string, repositoryUrl: string, entries: Array<{door: string, file: string, description: string,
 *   pieces: Array<{section: string, names: string[], shown: string, isComponent: boolean, description: string,
 *   props: Array<{name: string, isRequired: boolean}>, themeName: string|null, textSpaces: string[], typesFile: string|null,
 *   demoFile: string|null}>, packages: string[]}>}}
 */
export function readCatalog() {
    const packageJson = JSON.parse(readText('package.json'));
    const demos = demosByName();
    const peerNames = new Set(Object.keys(packageJson.peerDependencies));
    const entries = [...readText('vite.config.js').matchAll(/^\s+'?([\w-]+)'?: 'src\/([\w-]+\.js)',$/gm)].map(([, door, file]) => {
        const entryFile = `src/${file}`;
        const pieces = exportsOf(entryFile).map(({section, source, names}) => {
            const info = sourceInfoOf(source);
            const isComponent = source.endsWith('.jsx');
            // los tipos salen con la misma ruta que el código (tsc sobre src/): src/a/B.jsx → dist/types/a/B.d.ts
            const typesFile = source.startsWith('src/') ? `dist/types/${source.slice(4).replace(/\.(jsx?)$/, '.d.ts')}` : null;
            const demoFile = names.map((name) => demos.get(name)?.[0]).find(Boolean) ?? null;
            return {
                section, names, isComponent,
                shown: info && !isComponent ? names.map((name) => info.signatureOf(name)).join(', ') : names.join(', '),
                description: info?.description ?? '',
                props: isComponent ? (info?.props ?? []) : [],
                themeName: info?.themeName ?? null,
                textSpaces: info?.textSpaces ?? [],
                typesFile: typesFile && existsSync(join(ROOT, typesFile)) ? typesFile : null,
                demoFile,
            };
        });
        return {
            door: door === 'index' ? '.' : `/${door}`, file: entryFile, description: descriptionOf(readText(entryFile)), pieces,
            packages: requiredPackagesOf(entryFile, peerNames),
        };
    });
    return {version: packageJson.version, repositoryUrl: repositoryUrlOf(packageJson), entries};
}
