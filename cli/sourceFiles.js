// Los archivos de código del proyecto, para las revisiones del CLI (check:texts y check:pieces): qué carpeta se revisa y qué
// archivos hay en ella.
//
// Solo node, sin dependencias: function (regla de la casa).
import {readdir, stat} from 'node:fs/promises';
import {join} from 'node:path';

const SOURCE_EXTENSIONS = /\.(jsx?|tsx?)$/;
const TEST_FILE = /\.test\.(jsx?|tsx?)$/;
const IGNORED_FOLDERS = new Set(['node_modules', 'dist', 'coverage', '.git']);

/** ¿Es código de la app? (las pruebas no cuentan) */
export function isAppCode(file) {
    return SOURCE_EXTENSIONS.test(file) && !TEST_FILE.test(file);
}

/**
 * Los archivos de una carpeta y sus subcarpetas, sin node_modules ni dist.
 *
 * @param {string} folder
 * @returns {Promise<string[]>}
 */
export async function filesOf(folder) {
    const entries = await readdir(folder, {withFileTypes: true}).catch(() => []);
    const nested = await Promise.all(entries.map(async (entry) => {
        const path = join(folder, entry.name);
        if (entry.isDirectory()) {
            return IGNORED_FOLDERS.has(entry.name) ? [] : filesOf(path);
        }
        return [path];
    }));
    return nested.flat();
}

/**
 * La carpeta del código que se revisa. Un verde falso es peor que un rojo: si no existe, trae el problema para decirlo.
 *
 * @param {string} projectRoot
 * @param {string} askedFolder lo que se pidió con --source (src; en Laravel, resources/js)
 * @returns {Promise<{sourceFolder: string, sourceRoot: string, problem: string|null}>}
 */
export async function sourceFolderOf(projectRoot, askedFolder) {
    // 'resources/js/' y 'resources/js' son la misma carpeta (el mensaje la dice sin la diagonal de más)
    const sourceFolder = askedFolder.replace(/[\\/]+$/, '');
    const sourceRoot = join(projectRoot, sourceFolder);
    const isFolder = await stat(sourceRoot).then((found) => found.isDirectory(), () => false);
    const problem = isFolder ? null : `No existe la carpeta ${sourceFolder}/ en el proyecto: no hay código que revisar (si está en otra, --source resources/js)`;
    return {sourceFolder, sourceRoot, problem};
}
