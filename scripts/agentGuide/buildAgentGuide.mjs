// Arma la guía para agentes de IA que viaja en el paquete (dist/agents/), en español y en inglés:
//   dist/agents/llms.txt                    el índice: qué leer y dónde (el nombre que buscan los agentes)
//   dist/agents/es/guia.md                  la guía escrita a mano (agents/es/guia.md), tal cual
//   dist/agents/es/piezas/<puerta>.md       el catálogo de cada puerta, sacado del código (readCatalog.mjs)
//   dist/agents/en/guide.md                 lo mismo en inglés (agents/en/guide.md)
//   dist/agents/en/pieces/<entry>.md
//
// Corre al final de `pnpm run build`, después de los tipos (el catálogo apunta a cada archivo de dist/types).
//
// El catálogo en inglés: los nombres, props, temas y textos son los mismos; lo que se traduce (la descripción de cada
// puerta, sección y pieza) vive en agents/en/translations.json, con la oración en español como llave. Si una oración del
// código cambia o es nueva, el build se detiene y dice cuáles faltan; las que ya no se usan, también (así el archivo no
// junta basura). Nunca sale un catálogo en inglés con huecos en silencio.
//
// Script de construcción, sin React: function (regla de la casa).
import {copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';

import {readCatalog} from './readCatalog.mjs';

const ROOT = join(dirname(new URL(import.meta.url).pathname), '..', '..');
const OUTPUT = join(ROOT, 'dist', 'agents');
const TRANSLATIONS_FILE = 'agents/en/translations.json';
const PACKAGE_NAME = '@stackcraftmx/calcita';
// el motor de estilos de MUI: no sale de los imports de Calcita, pero todo proyecto con MUI lo instala
const MUI_STYLE_ENGINE = Object.freeze(['@emotion/react', '@emotion/styled']);

// lo que cambia entre los dos idiomas: los rótulos y dónde va cada archivo
const LANGUAGES = Object.freeze({
    es: {
        guideSource: 'agents/es/guia.md', guideFile: 'guia.md', piecesFolder: 'piezas',
        title: (door) => `Piezas de \`${importPathOf(door)}\``,
        legend: `Cómo leer cada pieza: **props** (con \`*\` las obligatorias) · **tema**: su nombre en \`theme.components\` · **textos**: su espacio de textos, para cambiarlos con \`ToolkitProvider texts\` · **tipos**: todas sus opciones con su explicación, en \`node_modules/${PACKAGE_NAME}/<archivo>\` · **ejemplo**: su demo en Hecho en Calcita (el código probado de la versión).`,
        generated: (version) => `Calcita ${version}. Generado del código al armar el paquete: no se edita a mano.`,
        importLine: 'Se importa de',
        packagesLine: (command) => `Antes de usarla, el proyecto instala lo que importan sus archivos: \`${command}\` (versiones y alguna que piden estas por dentro: tabla «Qué trae cada puerta» del README).`,
        basePackagesLine: (command) => `La instala todo proyecto con Calcita: \`${command}\`.`,
        labels: {props: 'props', theme: 'tema', texts: 'textos', types: 'tipos', demo: 'ejemplo'},
        indexTitle: 'Español',
        guideLink: 'Guía: cómo se arma una app con Calcita, sus reglas y sus trampas (leer primero)',
    },
    en: {
        guideSource: 'agents/en/guide.md', guideFile: 'guide.md', piecesFolder: 'pieces',
        title: (door) => `Pieces of \`${importPathOf(door)}\``,
        legend: `How to read each piece: **props** (\`*\` = required) · **theme**: its name in \`theme.components\` · **texts**: its text namespace, to change them with \`ToolkitProvider texts\` · **types**: every option with its explanation, in \`node_modules/${PACKAGE_NAME}/<file>\` · **example**: its demo in Made with Calcita (the tested code of this version).`,
        generated: (version) => `Calcita ${version}. Generated from the code when the package is built: do not edit by hand.`,
        importLine: 'Import from',
        packagesLine: (command) => `Before using it, the project installs what its files import: \`${command}\` (versions, and any these ask for inside: table «Qué trae cada puerta» of the README).`,
        basePackagesLine: (command) => `Every project with Calcita installs it: \`${command}\`.`,
        labels: {props: 'props', theme: 'theme', texts: 'texts', types: 'types', demo: 'example'},
        indexTitle: 'English',
        guideLink: 'Guide: how to build an app with Calcita, its rules and its pitfalls (read first)',
    },
});

/** «.» → «main», «/table» → «table»: el nombre del archivo de cada puerta. */
function fileNameOf(door) {
    return door === '.' ? 'main' : door.slice(1);
}

/** «.» → «@stackcraftmx/calcita», «/table» → «@stackcraftmx/calcita/table». */
function importPathOf(door) {
    return door === '.' ? PACKAGE_NAME : `${PACKAGE_NAME}${door}`;
}

/**
 * La traducción de cada oración; junta las que faltan para decirlas todas juntas al final.
 *
 * @param {Record<string, string>} translations
 */
function translatorOf(translations) {
    const missing = new Set();
    const used = new Set();
    const translate = (spanish) => {
        if (!spanish) {
            return spanish;
        }
        used.add(spanish);
        if (!translations[spanish]) {
            missing.add(spanish);
            return spanish;
        }
        return translations[spanish];
    };
    return {translate, missing, unused: () => Object.keys(translations).filter((spanish) => !used.has(spanish))};
}

/** El catálogo de una puerta en un idioma. */
function piecesPageOf(entry, language, catalog, translate) {
    const settings = LANGUAGES[language];
    const {labels} = settings;
    const lines = [
        `# ${settings.title(entry.door)}`,
        '',
        settings.generated(catalog.version),
        '',
        `${settings.importLine} \`${importPathOf(entry.door)}\`. ${translate(entry.description)}`,
        '',
        ...packagesLinesOf(entry, catalog, settings),
        settings.legend,
    ];
    let lastSection = null;
    for (const piece of entry.pieces) {
        if (piece.section && piece.section !== lastSection) {
            lines.push('', `## ${translate(piece.section)}`, '');
            lastSection = piece.section;
        } else if (lastSection === null) {
            lines.push('');
            lastSection = '';
        }
        lines.push(`- **${piece.shown}**${piece.description ? ` — ${translate(piece.description)}` : ''}`);
        if (piece.props.length) {
            lines.push(`  - ${labels.props}: ${piece.props.map((prop) => `${prop.name}${prop.isRequired ? '*' : ''}`).join(', ')}`);
        }
        const details = [
            piece.themeName && `${labels.theme} \`${piece.themeName}\``,
            piece.textSpaces.length && `${labels.texts} ${piece.textSpaces.map((space) => `\`${space}\``).join(', ')}`,
            piece.typesFile && `${labels.types} \`${piece.typesFile}\``,
            // el ejemplo con la etiqueta de la versión: el código de la demo es el de esta versión, no el de main
            piece.demoFile && `${labels.demo} [${piece.demoFile.split('/').slice(-2).join('/')}](${catalog.repositoryUrl}/blob/v${catalog.version}/${piece.demoFile})`,
        ].filter(Boolean);
        if (details.length) {
            lines.push(`  - ${details.join(' · ')}`);
        }
    }
    return `${lines.join('\n')}\n`;
}

/**
 * Qué instala el proyecto para usar la puerta: la principal, todo; las demás, solo lo que piden además de ella (react y MUI
 * ya los tiene cualquier proyecto con Calcita).
 */
function packagesLinesOf(entry, catalog, settings) {
    const mainPackages = new Set(catalog.entries.find((candidate) => candidate.door === '.').packages);
    if (entry.door === '.') {
        // emotion no lo importa Calcita: lo pide MUI por dentro, y sin él MUI no arranca
        return [settings.basePackagesLine(`pnpm add ${PACKAGE_NAME} ${[...entry.packages, ...MUI_STYLE_ENGINE].join(' ')}`), ''];
    }
    const extra = entry.packages.filter((name) => !mainPackages.has(name));
    return extra.length ? [settings.packagesLine(`pnpm add ${extra.join(' ')}`), ''] : [];
}

/** El índice (llms.txt): qué leer primero y el catálogo de cada puerta, en los dos idiomas. */
function indexOf(catalog, translate) {
    const lines = [
        `# Calcita (${PACKAGE_NAME} ${catalog.version})`,
        '',
        '> Componentes y utilidades de React + MUI (7 o 9) para arrancar una app de gestión: marco con menú, tablas de servidor, formularios, fechas, archivos, avisos y textos en español e inglés. / React + MUI (7 or 9) components and utilities to start a business app: layout with menu, server tables, forms, dates, files, notices and texts in Spanish and English.',
        '',
        `Las rutas son relativas a esta carpeta (node_modules/${PACKAGE_NAME}/dist/agents/). / Paths are relative to this folder.`,
    ];
    for (const language of Object.keys(LANGUAGES)) {
        const settings = LANGUAGES[language];
        lines.push('', `## ${settings.indexTitle}`, '', `- [${settings.guideFile}](${language}/${settings.guideFile}): ${settings.guideLink}`);
        for (const entry of catalog.entries) {
            const description = language === 'es' ? entry.description : translate(entry.description);
            lines.push(`- [${settings.piecesFolder}/${fileNameOf(entry.door)}.md](${language}/${settings.piecesFolder}/${fileNameOf(entry.door)}.md): \`${importPathOf(entry.door)}\` — ${description}`);
        }
    }
    return `${lines.join('\n')}\n`;
}

const catalog = readCatalog();
const translations = JSON.parse(readFileSync(join(ROOT, TRANSLATIONS_FILE), 'utf8'));
const english = translatorOf(translations);
const spanish = (text) => text;

// todo se arma en memoria primero: si falta una traducción, no se toca dist/agents
const files = new Map();
files.set('llms.txt', indexOf(catalog, english.translate));
for (const language of Object.keys(LANGUAGES)) {
    const settings = LANGUAGES[language];
    for (const entry of catalog.entries) {
        const translate = language === 'es' ? spanish : english.translate;
        files.set(`${language}/${settings.piecesFolder}/${fileNameOf(entry.door)}.md`, piecesPageOf(entry, language, catalog, translate));
    }
}

const unused = english.unused();
if (english.missing.size || unused.length) {
    console.error(`La guía de agentes no se armó: ${TRANSLATIONS_FILE} no cuadra con el código.`);
    if (english.missing.size) {
        console.error(`\nFaltan ${english.missing.size} (oraciones nuevas o que cambiaron en el código; agréguelas con su inglés):`);
        console.error(JSON.stringify(Object.fromEntries([...english.missing].map((text) => [text, ''])), null, 4));
    }
    if (unused.length) {
        console.error(`\nSobran ${unused.length} (ya no están en el código; bórrelas):`);
        console.error(unused.map((text) => `  ${text}`).join('\n'));
    }
    process.exit(1);
}

rmSync(OUTPUT, {recursive: true, force: true});
for (const [path, content] of files) {
    mkdirSync(dirname(join(OUTPUT, path)), {recursive: true});
    writeFileSync(join(OUTPUT, path), content);
}
for (const language of Object.keys(LANGUAGES)) {
    copyFileSync(join(ROOT, LANGUAGES[language].guideSource), join(OUTPUT, language, LANGUAGES[language].guideFile));
}
const pieces = catalog.entries.reduce((sum, entry) => sum + entry.pieces.length, 0);
console.log(`guía de agentes: ${catalog.entries.length} puertas, ${pieces} piezas, en español e inglés (dist/agents/)`);
