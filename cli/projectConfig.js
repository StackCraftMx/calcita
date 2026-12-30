// calcita.json: lo que se eligió al crear el proyecto con «calcita new». Los comandos make:* lo leen para armar igual que el
// resto del proyecto (los formularios con formik o con react-hook-form), y los check:*, las excepciones que anotó el equipo.
// Vive en la raíz del proyecto y se sube al repo.
//
// Funciones de node, sin React: function (regla de la casa).
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';

import {CliError} from './templateFiles.js';

export const PROJECT_CONFIG_FILE = 'calcita.json';

/**
 * Lo que se guarda: la librería de formularios (la que leen los make:*) y todas las respuestas, para saber cómo se armó.
 *
 * @param {Record<string, string>} answers
 * @param {string} calcitaVersion
 * @returns {string} el contenido del archivo
 */
export function projectConfigOf(answers, calcitaVersion) {
    return `${JSON.stringify({forms: answers.forms, createdWithCalcita: calcitaVersion, answers}, null, 4)}\n`;
}

/**
 * Lee calcita.json de la carpeta donde se corre el comando, si está: un proyecto que no salió de «calcita new» no lo trae.
 *
 * @param {string} projectRoot
 * @returns {Promise<{forms?: string, checkPieces?: {exceptions?: Array<{file: string, piece: string, reason: string}>},
 *     checkTexts?: {exceptions?: Array<{key: string, reason: string}>}}|null>}
 */
export async function readOptionalProjectConfig(projectRoot) {
    try {
        return JSON.parse(await readFile(join(projectRoot, PROJECT_CONFIG_FILE), 'utf8'));
    } catch (error) {
        if (error.code === 'ENOENT') {
            return null;
        }
        // las excepciones se escriben a mano: una coma de más se explica, no truena
        throw error instanceof SyntaxError ? new CliError(`${PROJECT_CONFIG_FILE} no se pudo leer: ${error.message}`) : error;
    }
}

/**
 * Lo que está mal en una lista de excepciones de calcita.json: una sin su motivo, o una que ya no hace falta. La lista dice la
 * verdad o no sirve.
 *
 * @param {Array<{reason?: string}>} exceptions
 * @param {Set<object>} usedExceptions las que sí hicieron falta en esta revisión
 * @param {(exception: object) => string} nameOf cómo se le dice a cada una: «<Chip> en src/OrderRow.jsx»
 * @returns {string[]}
 */
export function exceptionProblemsOf(exceptions, usedExceptions, nameOf) {
    return exceptions.flatMap((exception) => {
        const place = `${PROJECT_CONFIG_FILE}: la excepción de ${nameOf(exception)}`;
        if (!usedExceptions.has(exception)) {
            return [`${place} ya no hace falta: quítela`];
        }
        return exception.reason?.trim() ? [] : [`${place} no dice su motivo (reason)`];
    });
}

/**
 * Lee el calcita.json de un proyecto de «calcita new». Uno que solo trae excepciones de los check:* no dice con qué se armó.
 *
 * @param {string} projectRoot
 * @returns {Promise<{forms: string}>}
 */
export async function readProjectConfig(projectRoot) {
    const config = await readOptionalProjectConfig(projectRoot);
    if (!config?.forms) {
        throw new CliError(`No encontré aquí el ${PROJECT_CONFIG_FILE} de «calcita new». Corra el comando en la carpeta de un proyecto que haya armado.`);
    }
    return config;
}
