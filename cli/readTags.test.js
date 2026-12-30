// Pruebas del lector de código del CLI: qué importa un archivo y qué etiquetas de JSX trae.
import assert from 'node:assert/strict';
import {test} from 'node:test';

import {importsOf, tagsOf, withoutComments} from './readTags.js';

test('los imports, por el nombre con que se usan: por omisión, por nombre y con otro nombre', () => {
    const imports = importsOf([
        "import TextField from '@mui/material/TextField';",
        "import {Dialog, Chip as MuiChip} from '@mui/material';",
        "import React, {useState} from 'react';",
        "// import {Form} from 'formik';",
    ].join('\n'));
    assert.deepEqual(imports.get('TextField'), {from: '@mui/material/TextField', name: 'default'});
    assert.deepEqual(imports.get('MuiChip'), {from: '@mui/material', name: 'Chip'});
    assert.deepEqual(imports.get('useState'), {from: 'react', name: 'useState'});
    assert.equal(imports.has('Form'), false);
});

test('una etiqueta en varios renglones: su renglón y sus atributos, tal como están escritos', () => {
    const [tag] = tagsOf([
        'const page = (',
        '    <TextField',
        '        label="Tipo: {a > b}"',
        '        // un comentario con select',
        '        onChange={(event) => (event.target.value > 3 ? save({value: event}) : null)}',
        '        {...others}',
        '        select',
        '    />',
        ');',
    ].join('\n'));
    assert.equal(tag.name, 'TextField');
    assert.equal(tag.line, 2);
    assert.deepEqual(Object.keys(tag.attributes), ['label', 'onChange', 'select']);
    assert.equal(tag.attributes.label, '"Tipo: {a > b}"');
    assert.equal(tag.attributes.select, true);
});

test('lo que lleva adentro llega hasta su cierre; la que se cierra sola no lleva nada', () => {
    const tags = tagsOf('<Dialog open><DialogTitle>¿Quitar?</DialogTitle><Button /></Dialog><Dialog open /><Chip />');
    assert.deepEqual(tags[0].innerNames, ['DialogTitle', 'Button']);
    assert.deepEqual(tags.at(-2), {name: 'Dialog', line: 1, attributes: {open: true}, innerNames: [], innerCode: ''});
});

test('una etiqueta dentro de un comentario o de un texto no cuenta', () => {
    const code = "// va dentro de <form>\n/* <form> */\nconst help = 'use <form>';\nconst text = <p>Don't</p>;\n";
    assert.deepEqual(tagsOf(code).map((tag) => tag.name), ['p']);
    assert.equal(withoutComments("const url = 'https://a.mx'; // t('viejo')"), `const url = 'https://a.mx'; ${' '.repeat("// t('viejo')".length)}`);
});
