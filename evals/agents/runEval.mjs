// La prueba con agentes: ¿la guía de Calcita (dist/agents y la de Claude Code) ayuda a que un agente arme bien una pantalla?
//
// Por cada encargo (tasks.mjs) y cada condición:
//   1. un proyecto nuevo de «calcita new» con ESTE Calcita (el de dist/, empacado con pnpm pack), en una carpeta temporal;
//      «con guía» trae .claude/skills/calcita; «sin guía» no la trae y se le borra dist/agents al paquete instalado;
//   2. Claude Code (claude -p) hace el encargo solo, sin preguntas, sin las instrucciones personales de quien lo corre
//      (--setting-sources project,local) y con permiso solo para editar y para pnpm y comandos de lectura;
//   3. se revisa el resultado: pnpm build, lint, check:texts, check:pieces y test; las piezas de Calcita que se esperan; los
//      errores de MUI 9 que no avisan; y la pantalla en Chrome (sin avisos en consola y lo que pide el encargo).
// Al final escribe un resumen (resumen.md) con cada encargo y cada condición, y lo de cada corrida en su carpeta.
//
//   node evals/agents/runEval.mjs                                     todos los encargos, con y sin guía
//   node evals/agents/runEval.mjs --task orders-list --condition both  uno, con y sin guía
//   opciones: --model sonnet (por omisión, el de quien lo corre) · --keep (no borra los proyectos) · --out <carpeta>
//             --recheck <carpeta de proyectos>: solo vuelve a revisar los de una corrida con --keep (sin el agente)
//
// OJO, cuesta: cada encargo y condición es una sesión completa de Claude Code (de 10 a 30 minutos). Pide internet
// (pnpm install y el agente), Chrome instalado y haber armado el paquete antes (pnpm run build).
//
// Script de prueba, sin React: function (regla de la casa).
import {execFileSync, spawn} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, relative} from 'node:path';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright-core';

import {TASKS} from './tasks.mjs';

const ROOT = join(new URL('.', import.meta.url).pathname, '..', '..');
const CONDITIONS = Object.freeze({with: 'con guía', without: 'sin guía'});
// el puerto del servidor de desarrollo de cada proyecto al revisarlo (lejos del 5173 de Vite por omisión)
const CHECK_PORT = 5186;
const MINUTE_MILLISECONDS = 60_000;
// lo más que se espera a cada paso; lo que se pasa se corta y cuenta como falla
const LIMITS = Object.freeze({install: 10 * MINUTE_MILLISECONDS, agent: 40 * MINUTE_MILLISECONDS, command: 5 * MINUTE_MILLISECONDS});
// lo que el agente puede hacer sin preguntar: editar, pnpm y leer; nada de git ni de borrar fuera de su carpeta
const AGENT_TOOLS = ['Read', 'Edit', 'Write', 'Glob', 'Grep', 'Bash(pnpm *)', 'Bash(ls *)', 'Bash(cat *)', 'Bash(grep *)', 'Bash(find *)',
    'Bash(head *)', 'Bash(node *)', 'Bash(mkdir *)'];
// lo mismo para todos los encargos y las dos condiciones: trabajar solo y no dejar nada prendido
const PROMPT_ENDING = `

Trabaja solo, sin preguntarme nada: decide tú lo que falte. No uses «pnpm dev» (se queda prendido); para revisar, usa los
comandos del proyecto que terminan solos.`;
// los errores de MUI 9 que no avisan (la tabla de la guía): se cuentan en el código del agente
const SILENT_MUI_9_MISTAKES = Object.freeze([
    ['color="text.', /color="text\./g], ['inputProps=', /\binputProps=/g], ['ícono …Outline', /icons-material\/\w+Outline['/]/g],
    ['<Typography paragraph', /<Typography[^>]*\bparagraph\b/g], ['Stack con alignItems suelto', /<Stack[^>]*\s(alignItems|justifyContent|flexWrap)=/g],
]);

// un ancho o alto escrito como número (width: 150, height={64}); con una constante (width: TOTAL_WIDTH) no cuenta
const LOOSE_SIZE_PATTERN = /\b(width|minWidth|maxWidth|height|minHeight|maxHeight)\s*[:=]\s*\{?\s*\d{2,}/g;

const {values: options} = parseArgs({options: {
    task: {type: 'string'}, condition: {type: 'string', default: 'both'}, model: {type: 'string'}, keep: {type: 'boolean'},
    out: {type: 'string', default: join(ROOT, 'evals', 'agents', 'results')},
    // vuelve a revisar proyectos de una corrida guardada con --keep, sin el agente (gratis): la carpeta que dijo «Proyectos:»
    recheck: {type: 'string'},
}});

/** Corre un comando y regresa si salió bien, con su salida (los últimos renglones, para el reporte). */
function runCommand(command, args, {cwd, timeout = LIMITS.command} = {}) {
    try {
        const output = execFileSync(command, args, {cwd, timeout, encoding: 'utf8', stdio: 'pipe', maxBuffer: 64 * 1024 * 1024});
        return {isOk: true, output: output.split('\n').slice(-15).join('\n')};
    } catch (error) {
        return {isOk: false, output: `${error.stdout ?? ''}${error.stderr ?? ''}${error.message}`.split('\n').slice(-25).join('\n')};
    }
}

/** El paquete de este repo empacado como lo publica npm (con dist/agents). */
function packCalcita(workFolder) {
    if (!existsSync(join(ROOT, 'dist', 'agents', 'llms.txt'))) {
        throw new Error('Falta dist/agents: corra «pnpm run build» antes.');
    }
    execFileSync('pnpm', ['pack', '--pack-destination', workFolder], {cwd: ROOT, stdio: 'pipe'});
    return join(workFolder, readdirSync(workFolder).find((file) => file.endsWith('.tgz')));
}

/** Los archivos de código del proyecto (sin node_modules ni dist). */
function sourceFilesOf(folder) {
    return readdirSync(folder, {recursive: true, withFileTypes: true})
        .filter((entry) => entry.isFile() && /\.(jsx?|tsx?)$/.test(entry.name) && !entry.parentPath.includes('node_modules'))
        .map((entry) => join(entry.parentPath, entry.name));
}

/** El proyecto nuevo, con el Calcita empacado y, sin guía, sin dist/agents. */
function prepareProject({projectFolder, tarball, condition}) {
    const cliResult = runCommand('node', [join(ROOT, 'cli', 'calcita.js'), 'new', projectFolder, '--yes', `--agent-guide=${condition === 'with' ? 'es' : 'no'}`]);
    if (!cliResult.isOk) {
        throw new Error(`calcita new falló: ${cliResult.output}`);
    }
    const packageFile = join(projectFolder, 'package.json');
    const packageJson = JSON.parse(readFileSync(packageFile, 'utf8'));
    packageJson.dependencies['@stackcraftmx/calcita'] = `file:${tarball}`;
    writeFileSync(packageFile, `${JSON.stringify(packageJson, null, 4)}\n`);
    const install = runCommand('pnpm', ['install'], {cwd: projectFolder, timeout: LIMITS.install});
    if (!install.isOk) {
        throw new Error(`pnpm install falló: ${install.output}`);
    }
    if (condition === 'without') {
        rmSync(join(realpathSync(join(projectFolder, 'node_modules', '@stackcraftmx', 'calcita')), 'dist', 'agents'), {recursive: true, force: true});
    }
}

/** Claude Code hace el encargo. Guarda lo que hizo, paso por paso (stream-json), y regresa lo medido. */
function runAgent({projectFolder, prompt, transcriptFile}) {
    const args = ['-p', `${prompt}${PROMPT_ENDING}`, '--output-format', 'stream-json', '--verbose', '--setting-sources', 'project,local',
        '--no-session-persistence', '--permission-mode', 'acceptEdits', '--allowedTools', ...AGENT_TOOLS];
    if (options.model) {
        args.push('--model', options.model);
    }
    return new Promise((resolve) => {
        const agent = spawn('claude', args, {cwd: projectFolder, stdio: ['ignore', 'pipe', 'pipe']});
        let transcript = '';
        agent.stdout.on('data', (chunk) => {
            transcript += chunk;
        });
        agent.stderr.on('data', (chunk) => {
            transcript += chunk;
        });
        const timer = setTimeout(() => agent.kill('SIGTERM'), LIMITS.agent);
        agent.on('close', (exitCode) => {
            clearTimeout(timer);
            writeFileSync(transcriptFile, transcript);
            const events = transcript.split('\n').filter((line) => line.startsWith('{')).map((line) => {
                try {
                    return JSON.parse(line);
                } catch {
                    return null;
                }
            }).filter(Boolean);
            const result = events.findLast((event) => event.type === 'result') ?? {};
            const toolUses = events.filter((event) => event.type === 'assistant')
                .flatMap((event) => event.message?.content ?? []).filter((part) => part.type === 'tool_use');
            // ¿leyó la guía? las lecturas de dist/agents (con Read o con un comando)
            const guideReads = toolUses.filter((use) => JSON.stringify(use.input ?? {}).includes('dist/agents')).length;
            resolve({
                exitCode, isError: Boolean(result.is_error) || exitCode !== 0, minutes: Math.round((result.duration_ms ?? 0) / MINUTE_MILLISECONDS),
                turns: result.num_turns ?? null, costUsd: result.total_cost_usd ?? null, toolUses: toolUses.length, guideReads,
                finalMessage: (result.result ?? '').slice(0, 2000),
            });
        });
    });
}

/** Lo que se revisa sin navegador: los comandos del proyecto, las piezas esperadas y los errores de MUI 9. */
function staticChecks({projectFolder, task}) {
    const results = [];
    for (const script of ['build', 'lint', 'check:texts', 'check:pieces', 'test']) {
        const {isOk, output} = runCommand('pnpm', ['run', script], {cwd: projectFolder});
        results.push([`pnpm ${script}`, isOk, isOk ? '' : output]);
    }
    const sources = sourceFilesOf(join(projectFolder, 'src')).map((file) => ({file, text: readFileSync(file, 'utf8')}));
    for (const piece of task.expectedPieces) {
        const users = sources.filter(({text}) => new RegExp(`import\\s*\\{[^}]*\\b${piece.name}\\b[^}]*\\}\\s*from\\s*'${piece.from}'`).test(text));
        results.push([`usa ${piece.name} de ${piece.from}`, users.length > 0, users.map(({file}) => relative(projectFolder, file)).join(', ')]);
    }
    const mistakes = SILENT_MUI_9_MISTAKES.flatMap(([name, pattern]) => sources.flatMap(({file, text}) => (text.match(pattern) ?? [])
        .map(() => `${name} en ${relative(projectFolder, file)}`)));
    results.push(['sin errores de MUI 9 que no avisan', mistakes.length === 0, mistakes.join('; ')]);
    // la regla 12 de la guía: un tamaño con significado va en una constante con nombre, no suelto
    const looseSizes = sources.filter(({file}) => /\/src\/(modules|core)\//.test(file)).flatMap(({file, text}) => (text.match(LOOSE_SIZE_PATTERN) ?? [])
        .map((match) => `${match.trim()} en ${relative(projectFolder, file)}`));
    results.push(['sin tamaños sueltos (en constantes con nombre)', looseSizes.length === 0, looseSizes.slice(0, 6).join('; ')]);
    return results;
}

/** La pantalla en Chrome: abre la ruta en el servidor de desarrollo del proyecto, sin avisos en consola, y lo del encargo. */
async function browserChecks({projectFolder, task}) {
    const server = spawn(join(projectFolder, 'node_modules', '.bin', 'vite'), ['--port', String(CHECK_PORT), '--strictPort'],
        {cwd: projectFolder, detached: true, stdio: 'ignore'});
    const base = `http://localhost:${CHECK_PORT}`;
    const browser = await chromium.launch({channel: 'chrome', headless: true});
    try {
        for (let attempt = 0; attempt < 120; attempt += 1) {
            if (await fetch(base).then(() => true, () => false)) {
                break;
            }
            await new Promise((resolve) => setTimeout(resolve, 500));
        }
        const context = await browser.newContext({viewport: {width: 1440, height: 900}, locale: 'es-MX'});
        const page = await context.newPage();
        const consoleProblems = [];
        page.on('console', (message) => {
            if (['warning', 'error'].includes(message.type())) {
                consoleProblems.push(message.text().slice(0, 300));
            }
        });
        page.on('pageerror', (error) => consoleProblems.push(error.message.slice(0, 300)));
        // con las pantallas de entrar: se entra con la cuenta de ejemplo (la de demostración no pide contraseña)
        await page.goto(`${base}${task.route}`);
        const demoSignIn = page.getByRole('button', {name: /cuenta de ejemplo/i});
        if (await demoSignIn.waitFor({timeout: 5000}).then(() => true, () => false)) {
            await demoSignIn.click();
            await page.waitForTimeout(1500);
            await page.goto(`${base}${task.route}`);
        }
        let results;
        try {
            results = await task.browserChecks(page);
        } catch (error) {
            results = [['la pantalla del encargo', false, error.message.split('\n')[0]]];
        }
        results.push(['sin errores ni avisos en la consola', consoleProblems.length === 0, consoleProblems.slice(0, 5).join(' | ')]);
        return results;
    } finally {
        await browser.close();
        try {
            process.kill(-server.pid);
        } catch {
            // ya se había apagado
        }
    }
}

/** Lo que el agente cambió: un parche contra el proyecto recién creado. */
function changesOf(baseFolder, projectFolder) {
    try {
        return execFileSync('diff', ['-ruN', '-x', 'node_modules', '-x', 'dist', '-x', '.vite', baseFolder, projectFolder], {encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
    } catch (error) {
        // diff sale con 1 cuando hay diferencias: eso es lo normal
        return error.stdout ?? '';
    }
}

const selectedTasks = options.task ? TASKS.filter((task) => options.task.split(',').includes(task.id)) : TASKS;
const selectedConditions = options.condition === 'both' ? Object.keys(CONDITIONS) : [options.condition];
if (!selectedTasks.length || selectedConditions.some((condition) => !CONDITIONS[condition])) {
    console.error(`Encargos: ${TASKS.map((task) => task.id).join(', ')}. Condiciones: with, without o both.`);
    process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const outFolder = join(options.out, stamp);
mkdirSync(outFolder, {recursive: true});
const workFolder = options.recheck ?? mkdtempSync(join(tmpdir(), 'calcita-eval-'));
const tarball = options.recheck ? null : packCalcita(workFolder);
const reports = [];
for (const task of selectedTasks) {
    for (const condition of selectedConditions) {
        const runName = `${task.id}-${condition}`;
        const runFolder = join(outFolder, runName);
        mkdirSync(runFolder, {recursive: true});
        const projectFolder = join(workFolder, runName);
        console.log(`\n─── ${task.title} · ${CONDITIONS[condition]} ───`);
        const report = {task: task.id, title: task.title, condition, checks: [], agent: null, error: null};
        try {
            if (!options.recheck) {
                prepareProject({projectFolder, tarball, condition});
                const baseFolder = `${projectFolder}.base`;
                cpSync(projectFolder, baseFolder, {recursive: true, filter: (source) => !source.includes('node_modules')});
                console.log('  el agente trabaja…');
                report.agent = await runAgent({projectFolder, prompt: task.prompt, transcriptFile: join(runFolder, 'agente.jsonl')});
                writeFileSync(join(runFolder, 'cambios.patch'), changesOf(baseFolder, projectFolder));
            } else if (!existsSync(projectFolder)) {
                throw new Error(`no está ${projectFolder}`);
            }
            console.log('  revisando…');
            report.checks = [...staticChecks({projectFolder, task}), ...await browserChecks({projectFolder, task})];
        } catch (error) {
            report.error = error.message;
        }
        writeFileSync(join(runFolder, 'reporte.json'), `${JSON.stringify(report, null, 4)}\n`);
        const passed = report.checks.filter(([, isOk]) => isOk).length;
        console.log(`  ${passed} de ${report.checks.length} revisiones${report.error ? ` · error: ${report.error.split('\n')[0]}` : ''}`);
        for (const [name, isOk, detail] of report.checks) {
            console.log(`    ${isOk ? 'OK   ' : 'FALLA'} ${name}${isOk || !detail ? '' : `  (${String(detail).split('\n')[0].slice(0, 160)})`}`);
        }
        reports.push(report);
    }
}

// el resumen: un renglón por encargo y condición
const lines = ['# Prueba con agentes', '', `Calcita ${JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version} · ${stamp}${options.model ? ` · modelo ${options.model}` : ''}`, '',
    '| Encargo | Condición | Revisiones | Minutos | Turnos | Costo (USD) | Lecturas de la guía | Fallas |', '| --- | --- | --- | --- | --- | --- | --- | --- |'];
for (const report of reports) {
    const passed = report.checks.filter(([, isOk]) => isOk).length;
    const failed = report.checks.filter(([, isOk]) => !isOk).map(([name]) => name);
    const agent = report.agent ?? {};
    lines.push(`| ${report.title} | ${CONDITIONS[report.condition]} | ${passed}/${report.checks.length} | ${agent.minutes ?? '—'} | ${agent.turns ?? '—'} | ${agent.costUsd?.toFixed(2) ?? '—'} | ${agent.guideReads ?? '—'} | ${report.error ? `error: ${report.error.split('\n')[0]}` : failed.join('; ') || '—'} |`);
}
writeFileSync(join(outFolder, 'resumen.md'), `${lines.join('\n')}\n`);
console.log(`\n${lines.join('\n')}\n\nResultados: ${outFolder}`);
if (options.keep || options.recheck) {
    console.log(`Proyectos: ${workFolder}`);
} else {
    rmSync(workFolder, {recursive: true, force: true});
}
