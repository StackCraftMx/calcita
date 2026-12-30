// Pruebas de la revisión de piezas del CLI (calcita check:pieces): qué se marca, qué no y las excepciones de calcita.json.
import assert from 'node:assert/strict';
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {after, test} from 'node:test';

import {checkPieces, loosePiecesOf} from './checkPieces.js';
import {CliError} from './templateFiles.js';

const createdFolders = [];
after(() => Promise.all(createdFolders.map((folder) => rm(folder, {recursive: true, force: true}))));

const MUI_IMPORTS = "import {Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField} from '@mui/material';\n";

/** Las piezas marcadas en un pedazo de pantalla con los imports de MUI puestos: ['Chip', …]. */
const piecesIn = (jsx) => loosePiecesOf(`${MUI_IMPORTS}${jsx}`).map(({piece}) => piece);

/** Un diálogo de MUI con ese contenido y esos botones. */
const dialogWith = (content, buttonCount) => `<Dialog open><DialogTitle>¿Quitar?</DialogTitle><DialogContent>${content}</DialogContent>
    <DialogActions>${'<Button onClick={close}>Botón</Button>'.repeat(buttonCount)}</DialogActions></Dialog>`;

test('TextField con select se marca con su renglón; el de escribir y select={false}, no', () => {
    const [found] = loosePiecesOf(`${MUI_IMPORTS}<TextField\n    label="Tipo"\n    select\n/>`);
    assert.equal(found.line, 2);
    assert.match(found.advice, /SelectInput/);
    assert.deepEqual(piecesIn('<TextField label="Nombre" /><TextField select={false} />'), []);
});

test('un Dialog con sus textos y dos botones solo confirma; con un botón, un campo o el contenido de otro, no', () => {
    const question = '<DialogContentText>Se quitará.</DialogContentText><Alert severity="error">{problem}</Alert>';
    assert.deepEqual(piecesIn(dialogWith(question, 2)), ['Dialog']);
    assert.deepEqual(piecesIn(dialogWith(question, 1)), []);
    assert.deepEqual(piecesIn(dialogWith('<TextField label="Motivo" />', 2)), []);
    assert.deepEqual(piecesIn(dialogWith('<RejectionReasons />', 2)), []);
    assert.deepEqual(piecesIn(dialogWith('{children}', 2)), []);
});

test('un Chip con el color de un estatus se marca, escrito o de una variable; el decorativo y el que se quita, no', () => {
    assert.deepEqual(piecesIn('<Chip color="success" label="Al día" />'), ['Chip']);
    assert.deepEqual(piecesIn("<Chip color={isLate ? 'error' : 'default'} />"), ['Chip']);
    assert.deepEqual(piecesIn('<Chip color={state.color} />'), ['Chip']);
    assert.deepEqual(piecesIn("<Chip label={count} /><Chip color=\"primary\" /><Chip color={isOn ? 'primary' : 'default'} /><Chip color={tag.color} onDelete={remove} />"), []);
});

test('un formulario sin noValidate se marca: el de formik, el del navegador y el de component="form"', () => {
    assert.deepEqual(loosePiecesOf("import {Form} from 'formik';\n<Form><form noValidate /></Form>").map(({piece}) => piece), ['Form']);
    assert.deepEqual(loosePiecesOf("import {Form} from '@stackcraftmx/calcita/forms';\n<Form noValidate />"), []);
    assert.deepEqual(piecesIn('<form onSubmit={send} /><Box component="form" /><Box component="form" noValidate />'), ['form', 'Box']);
});

test('una pieza se reconoce por su import: con otro nombre se marca y una propia que se llama igual, no', () => {
    assert.deepEqual(loosePiecesOf("import MuiChip from '@mui/material/Chip';\n<MuiChip color=\"error\" />").map(({piece}) => piece), ['MuiChip']);
    assert.deepEqual(loosePiecesOf("import {Chip} from '@/core/Chip.jsx';\nimport {Form} from '@/core/Form.jsx';\n<Chip color=\"error\" /><Form />"), []);
});

/** Un proyecto con un renglón de pedidos que trae un Chip de estatus, y su calcita.json si se da. */
async function projectWith(config) {
    const projectRoot = await mkdtemp(join(tmpdir(), 'calcita-piezas-'));
    createdFolders.push(projectRoot);
    await mkdir(join(projectRoot, 'src'), {recursive: true});
    await writeFile(join(projectRoot, 'src/OrderRow.jsx'), `${MUI_IMPORTS}export const OrderRow = () => <Chip color="success" />;\n`);
    await writeFile(join(projectRoot, 'src/OrderRow.test.jsx'), `${MUI_IMPORTS}<Chip color="success" />;\n`);
    if (config) {
        await writeFile(join(projectRoot, 'calcita.json'), typeof config === 'string' ? config : JSON.stringify(config));
    }
    return projectRoot;
}

test('dice el archivo, el renglón y qué pieza va; un proyecto sin calcita.json también se revisa', async () => {
    const {problems, checkedFiles} = await checkPieces({projectRoot: await projectWith()});
    assert.deepEqual(problems, ['src/OrderRow.jsx:2  <Chip> con el color de un estatus: use StatusChip con su diccionario']);
    // las pruebas no se revisan
    assert.equal(checkedFiles, 1);
    const withoutFolder = await checkPieces({projectRoot: await projectWith(), sourceFolder: 'resources/js'});
    assert.match(withoutFolder.problems[0], /No existe la carpeta resources\/js\//);
});

test('una excepción con su motivo pasa; sin motivo, o cuando ya no hace falta, se dice', async () => {
    const withExceptions = (...exceptions) => projectWith({forms: 'formik', checkPieces: {exceptions}});
    const exception = {file: 'src/OrderRow.jsx', piece: 'Chip', reason: 'Es el color del producto.'};
    assert.deepEqual((await checkPieces({projectRoot: await withExceptions(exception)})).problems, []);
    assert.deepEqual((await checkPieces({projectRoot: await withExceptions({...exception, reason: ' '})})).problems, [
        'calcita.json: la excepción de <Chip> en src/OrderRow.jsx no dice su motivo (reason)',
    ]);
    assert.deepEqual((await checkPieces({projectRoot: await withExceptions(exception, {...exception, piece: 'Dialog'})})).problems, [
        'calcita.json: la excepción de <Dialog> en src/OrderRow.jsx ya no hace falta: quítela',
    ]);
});

test('un calcita.json mal escrito se explica', async () => {
    await assert.rejects(checkPieces({projectRoot: await projectWith('{"checkPieces": }')}), (error) => {
        assert.ok(error instanceof CliError);
        assert.match(error.message, /calcita\.json no se pudo leer/);
        return true;
    });
});
