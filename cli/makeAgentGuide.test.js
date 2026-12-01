// La guía de Calcita para Claude Code que pone «make:agent-guide» (y «new»): se escribe en su lugar, en el idioma pedido,
// apunta a la guía del paquete instalado y nunca pisa lo que ya escribió alguien. Sin navegador: pnpm test.
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';

import {AGENT_GUIDE_PATH, makeAgentGuide} from './makeAgentGuide.js';

async function withProject(run) {
    const projectRoot = await mkdtemp(join(tmpdir(), 'calcita-agent-guide-'));
    try {
        await run(projectRoot);
    } finally {
        await rm(projectRoot, {recursive: true, force: true});
    }
}

test('se escribe en .claude/skills/calcita y apunta a la guía del paquete en el idioma pedido', () => withProject(async (projectRoot) => {
    const {written} = await makeAgentGuide({projectRoot, language: 'en'});
    assert.deepEqual(written, [AGENT_GUIDE_PATH]);
    const skill = await readFile(join(projectRoot, AGENT_GUIDE_PATH), 'utf8');
    // Claude Code la reconoce por su nombre y su descripción de arriba
    assert.match(skill, /^---\nname: calcita\ndescription: How to build/);
    assert.match(skill, /node_modules\/@stackcraftmx\/calcita\/dist\/agents\/en\/guide\.md/);
}));

test('por omisión en español', () => withProject(async (projectRoot) => {
    await makeAgentGuide({projectRoot});
    assert.match(await readFile(join(projectRoot, AGENT_GUIDE_PATH), 'utf8'), /dist\/agents\/es\/guia\.md/);
}));

test('otra vez con la misma versión no toca nada', () => withProject(async (projectRoot) => {
    await makeAgentGuide({projectRoot});
    assert.deepEqual(await makeAgentGuide({projectRoot}), {written: [], isUpToDate: true});
}));

test('si ya existe y es distinto (otra versión o cambiado a mano), se detiene sin pisarlo', () => withProject(async (projectRoot) => {
    await makeAgentGuide({projectRoot});
    await writeFile(join(projectRoot, AGENT_GUIDE_PATH), 'lo que escribió el equipo');
    await assert.rejects(makeAgentGuide({projectRoot}), /bórrelo y vuelva a correr/);
    assert.equal(await readFile(join(projectRoot, AGENT_GUIDE_PATH), 'utf8'), 'lo que escribió el equipo');
}));

test('un idioma que no tiene guía se explica', () => withProject(async (projectRoot) => {
    await assert.rejects(makeAgentGuide({projectRoot, language: 'fr'}), /use es o en/);
}));
