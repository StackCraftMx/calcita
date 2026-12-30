// calcita check:pieces — revisa que el código use la pieza de Calcita donde hoy hay una de MUI suelta, y que los formularios no
// dejen validar al navegador. Es lo que la guía pide y nada avisaba: compila, pasa el lint y se descubre en la pantalla.
//
//   TextField con select             → SelectInput, o FormSelectField en un formulario
//   Dialog que solo confirma         → ConfirmDialog
//   Chip con el color de un estatus  → StatusChip con su diccionario
//   Form o form sin noValidate       → <Form noValidate>
//
// Una pieza se reconoce por su import, no por su nombre: un Dialog propio no es el de MUI. Ante la duda no dice nada: un color
// que no es de estatus, un diálogo con un campo o con un solo botón son otra cosa.
//
// Lo que va así a propósito se anota en calcita.json, con su motivo:
//   {"checkPieces": {"exceptions": [{"file": "src/modules/orders/OrderRow.jsx", "piece": "Chip", "reason": "Es el color del producto."}]}}
// piece es la etiqueta tal como sale en el aviso y vale para todas las de ese archivo. Una excepción sin motivo, o que ya no
// hace falta, también es un problema.
//
// Solo node, sin dependencias: function (regla de la casa). Pruebas en checkPieces.test.js.
import {readFile} from 'node:fs/promises';
import {relative} from 'node:path';

import {exceptionProblemsOf, readOptionalProjectConfig} from './projectConfig.js';
import {importsOf, tagsOf} from './readTags.js';
import {filesOf, isAppCode, sourceFolderOf} from './sourceFiles.js';

const MUI_PACKAGE = '@mui/material';
const MUI_ICONS_PACKAGE = '@mui/icons-material';
// de dónde sale el <Form> de formik: de él mismo o de la puerta de Calcita que lo reexporta
const FORMIK_PACKAGES = Object.freeze(['formik', '@stackcraftmx/calcita/forms']);
// los colores de MUI que dicen cómo va algo; primary, secondary y default son decoración
const STATUS_COLORS = Object.freeze(['success', 'warning', 'error', 'info']);
// lo que lleva un diálogo que solo pregunta: textos y botones. Con otra cosa adentro (un campo, una tabla) ya no es ConfirmDialog
const CONFIRM_DIALOG_CONTENT = Object.freeze([
    'DialogTitle', 'DialogContent', 'DialogContentText', 'DialogActions', 'Typography', 'Alert', 'AlertTitle', 'Box', 'Stack', 'Divider',
    'Button', 'IconButton', 'CircularProgress', 'div', 'p', 'span', 'strong', 'b', 'em', 'br', 'ul', 'ol', 'li',
]);
// Cancelar y Confirmar: con uno es un aviso y con tres, una elección
const CONFIRM_DIALOG_BUTTONS = 2;

/** ¿El atributo está prendido? (select, select={isList}; no select={false}) */
function isOn(attribute) {
    return attribute !== undefined && attribute !== '{false}';
}

/** El nombre de fábrica del componente de MUI con ese nombre en el archivo ('TextField'); null si no es de MUI. */
function muiNameOf(imported) {
    if (imported?.from === MUI_PACKAGE) {
        return imported.name;
    }
    return imported?.from.startsWith(`${MUI_PACKAGE}/`) ? imported.from.split('/').at(-1) : null;
}

/** La lista desplegable de MUI: sale en blanco, sin el «Elija una opción» de las demás. */
function isLooseSelect({muiName, attributes}) {
    return muiName === 'TextField' && isOn(attributes.select);
}

/** El diálogo que solo pregunta: sus textos y dos botones. */
function isConfirmOnlyDialog({muiName, innerNames, innerCode, imports}) {
    if (muiName !== 'Dialog' || /\{\s*children\s*\}/.test(innerCode)) {
        return false;
    }
    const content = innerNames
        .filter((name) => !imports.get(name)?.from.startsWith(MUI_ICONS_PACKAGE))
        .map((name) => muiNameOf(imports.get(name)) ?? name);
    return content.filter((name) => name === 'Button').length === CONFIRM_DIALOG_BUTTONS
        && content.every((name) => CONFIRM_DIALOG_CONTENT.includes(name));
}

/** El chip con el color de un estatus, escrito ahí mismo o sacado de una variable (state.color). */
function isLooseStatus({muiName, attributes}) {
    // el que se puede quitar es algo elegido (un filtro, un invitado), no un estatus
    if (muiName !== 'Chip' || typeof attributes.color !== 'string' || attributes.onDelete) {
        return false;
    }
    const writtenColors = [...attributes.color.matchAll(/(['"`])(\w+)\1/g)].map(([, , color]) => color);
    return writtenColors.length === 0 || writtenColors.some((color) => STATUS_COLORS.includes(color));
}

/** El formulario que deja validar al navegador: enseña su globo, en el idioma del navegador, y el esquema no corre. */
function isFormWithoutNoValidate({name, imported, attributes}) {
    const isFormikForm = imported?.name === 'Form' && FORMIK_PACKAGES.includes(imported.from);
    // <Box component="form"> también pinta un <form>
    const isNativeForm = name === 'form' || /^\{?["']form["']\}?$/.test(attributes.component);
    return (isFormikForm || isNativeForm) && !isOn(attributes.noValidate);
}

const RULES = Object.freeze([
    {isBroken: isLooseSelect, advice: 'con select: use SelectInput, o FormSelectField en un formulario'},
    {isBroken: isConfirmOnlyDialog, advice: 'que solo confirma: use ConfirmDialog'},
    {isBroken: isLooseStatus, advice: 'con el color de un estatus: use StatusChip con su diccionario'},
    {isBroken: isFormWithoutNoValidate, advice: 'sin noValidate: el navegador valida primero, en su idioma, y el esquema no corre'},
]);

/**
 * Las piezas por cambiar de un archivo.
 *
 * @param {string} code
 * @returns {Array<{piece: string, line: number, advice: string}>} piece: la etiqueta como está en el archivo
 */
export function loosePiecesOf(code) {
    const imports = importsOf(code);
    return tagsOf(code).flatMap((tag) => {
        const imported = imports.get(tag.name);
        const rule = RULES.find(({isBroken}) => isBroken({...tag, imports, imported, muiName: muiNameOf(imported)}));
        return rule ? [{piece: tag.name, line: tag.line, advice: rule.advice}] : [];
    });
}

/**
 * @param {object} options
 * @param {string} options.projectRoot la carpeta del proyecto
 * @param {string} [options.sourceFolder] dónde está el código (por omisión src; en Laravel, resources/js): `--source` del CLI
 * @returns {Promise<{problems: string[], checkedFiles: number, exceptions: number, sourceFolder: string}>}
 */
export async function checkPieces({projectRoot, sourceFolder: askedFolder = 'src'}) {
    const {sourceFolder, sourceRoot, problem} = await sourceFolderOf(projectRoot, askedFolder);
    if (problem) {
        return {problems: [problem], checkedFiles: 0, exceptions: 0, sourceFolder};
    }
    const config = await readOptionalProjectConfig(projectRoot);
    const exceptions = config?.checkPieces?.exceptions ?? [];
    const usedExceptions = new Set();
    const problems = [];
    const files = (await filesOf(sourceRoot)).filter(isAppCode);
    for (const file of files) {
        const fileName = relative(projectRoot, file).replaceAll('\\', '/');
        for (const {piece, line, advice} of loosePiecesOf(await readFile(file, 'utf8'))) {
            const exception = exceptions.find((candidate) => candidate.file === fileName && candidate.piece === piece);
            if (exception) {
                usedExceptions.add(exception);
            } else {
                problems.push(`${fileName}:${line}  <${piece}> ${advice}`);
            }
        }
    }
    problems.push(...exceptionProblemsOf(exceptions, usedExceptions, ({piece, file}) => `<${piece}> en ${file}`));
    return {problems, checkedFiles: files.length, exceptions: exceptions.length, sourceFolder};
}
