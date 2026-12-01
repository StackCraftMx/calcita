// calcita make:agent-guide [es|en]: pone en el proyecto la guía de Calcita para Claude Code (.claude/skills/calcita/SKILL.md).
// La guía no copia nada del paquete: apunta a la que viaja en node_modules/@stackcraftmx/calcita/dist/agents/, así siempre
// es la de la versión instalada. «calcita new» la pone sola (pregunta en qué idioma); este comando es para un proyecto que
// ya existe (también uno de Laravel con su React en resources/js: se corre en la raíz, donde está node_modules).
//
// Nunca pisa lo que ya escribió alguien: si el archivo existe y es distinto (otra versión, o lo cambiaron a mano), se
// detiene y dice qué hacer.
//
// Funciones de node, sin React: function (regla de la casa).
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

import {CliError, writeNewFile} from './templateFiles.js';

/** Los idiomas de la guía; el primero, el de omisión. */
export const AGENT_GUIDE_LANGUAGES = Object.freeze(['es', 'en']);
/** Donde Claude Code busca las guías (skills) de un proyecto. */
export const AGENT_GUIDE_PATH = '.claude/skills/calcita/SKILL.md';

const TEMPLATES = fileURLToPath(new URL('templates/agentGuide/', import.meta.url));

/**
 * @param {object} options
 * @param {string} options.projectRoot
 * @param {string} [options.language] es o en
 * @returns {Promise<{written: string[], isUpToDate: boolean}>}
 */
export async function makeAgentGuide({projectRoot, language = AGENT_GUIDE_LANGUAGES[0]}) {
    if (!AGENT_GUIDE_LANGUAGES.includes(language)) {
        throw new CliError(`«${language}» no es un idioma de la guía: use ${AGENT_GUIDE_LANGUAGES.join(' o ')}.`);
    }
    const content = await readFile(join(TEMPLATES, language, 'SKILL.md'), 'utf8');
    const target = join(projectRoot, AGENT_GUIDE_PATH);
    const current = await readFile(target, 'utf8').catch((error) => {
        if (error.code === 'ENOENT') {
            return null;
        }
        throw error;
    });
    if (current === content) {
        return {written: [], isUpToDate: true};
    }
    if (current !== null) {
        throw new CliError(`Ya existe ${AGENT_GUIDE_PATH} y es distinto del de esta versión (o del idioma «${language}»). Para ponerle este, bórrelo y vuelva a correr el comando.`);
    }
    await writeNewFile(target, content);
    return {written: [AGENT_GUIDE_PATH], isUpToDate: false};
}
