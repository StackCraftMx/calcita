// Borra de los tipos generados (dist/types) los .d.ts de archivos que ya no existen en src.
//
// Por qué: tsc escribe encima de lo que ya hay, pero nunca borra. dist/types se conserva entre construcciones (swapBuild
// solo cambia lo que sale de Vite), así que un archivo que se borró o se movió en src dejaba su .d.ts viejo, y ese viajaba
// a npm: la 0.74.0 y la 0.75.0 traen DataTable/SelectionBar.d.ts y filepond/chunkedUpload.d.ts sin código detrás.
//
// Se corre al final del script «types» de package.json, después de tsc. En src no hay .d.ts escritos a mano: cada tipo
// sale de un archivo de código con el mismo nombre.
//
// Script de node, sin React: function (regla de la casa).
import {existsSync, readdirSync, rmSync} from 'node:fs';
import {join} from 'node:path';

const ROOT = new URL('../', import.meta.url).pathname;
const TYPES_FOLDER = join(ROOT, 'dist', 'types');
const SOURCE_FOLDER = join(ROOT, 'src');
// de qué archivos de código puede salir un .d.ts
const SOURCE_EXTENSIONS = Object.freeze(['.js', '.jsx', '.ts', '.tsx', '.mjs']);
const TYPES_EXTENSION = '.d.ts';

/**
 * ¿Existe en src el archivo de código del que sale este tipo? (DataTable/ServerTable.d.ts → src/DataTable/ServerTable.jsx)
 *
 * @param {string} typeFile la ruta del .d.ts, relativa a dist/types
 * @returns {boolean}
 */
function hasSource(typeFile) {
    const withoutExtension = typeFile.slice(0, -TYPES_EXTENSION.length);
    return SOURCE_EXTENSIONS.some((extension) => existsSync(join(SOURCE_FOLDER, `${withoutExtension}${extension}`)));
}

const typeFiles = readdirSync(TYPES_FOLDER, {recursive: true}).map(String).filter((file) => file.endsWith(TYPES_EXTENSION));
const staleFiles = typeFiles.filter((file) => !hasSource(file));
for (const file of staleFiles) {
    rmSync(join(TYPES_FOLDER, file));
}
console.log(staleFiles.length > 0
    ? `tipos viejos borrados (su archivo ya no está en src): ${staleFiles.join(', ')}`
    : 'tipos viejos: ninguno');
