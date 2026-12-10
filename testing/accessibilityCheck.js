// Revisión de accesibilidad: abre las pantallas de los ejemplos YA CONSTRUIDOS (examples/dist) en Chrome, en claro y en
// oscuro, y les pasa axe-core con las reglas de WCAG 2.0 y 2.1, niveles A y AA. Una sola falla y no se publica: corre en
// prepublishOnly, después de pnpm run check (que construye el paquete y los ejemplos).
//
//   pnpm run check:a11y                    construye el paquete y los ejemplos, y revisa
//   node testing/accessibilityCheck.js     revisa lo que ya está construido (así la corre prepublishOnly)
//   A11Y_REPORT=fallas.json node testing/accessibilityCheck.js    además escribe cada falla en JSON
//
// El informe junta cada falla por regla y por la pieza de Calcita que la contiene (la clase Calcita* más cercana); sin
// pieza alrededor, la falla es de la pantalla de los ejemplos.
//
// Cómo recorre: empieza en la portada y sigue cada liga interna, como quien pica todo; una pantalla nueva del catálogo
// entra sola, sin lista que mantener. Cada pantalla se revisa con los tres estilos del tema (sin vidrio, con vidrio y
// minimalista) en claro y en oscuro, seis ventanas a la vez. Además revisa momentos que solo existen al abrir algo
// (MOMENTS, abajo): el aviso de cookies, el menú de la cuenta, el menú lateral encogido con su submenú flotante, las
// acciones de cada pantalla dentro de la pantalla en escritorio (AppLayout barActionsPlacement) y, en el teléfono, su
// menú (la barra de pestañas con «Más», o el cajón sin vidrio).
//
// Lo que hay que saber:
// - Lo automático no encuentra todo: Deque, los de axe, miden que encuentra el 57 % de los problemas. Esto es el piso; el
//   teclado y el lector de pantalla se prueban a mano.
// - Lo que axe no puede decidir («incomplete»: el contraste de un texto sobre vidrio con backdrop-filter no se puede
//   calcular desde el CSS) se cuenta y se dice, pero no detiene la publicación.
// - Usa el Chrome instalado en la máquina (channel chrome): playwright-core no descarga navegadores.
// - Dice su avance mientras revisa (cada 15 pantallas, por estilo y modo): tarda unos 7 minutos y, callada hasta el
//   final, dentro de npm publish parecía colgada y se detenía a medias.
// - Los ejemplos se sirven con un servidor propio de Node en un puerto libre que da el sistema: nunca choca con un
//   servidor de desarrollo que esté abierto.
//
// Script de node, sin React: function (regla de la casa).
import {createReadStream, existsSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {extname, join, normalize} from 'node:path';

import AxeBuilder from '@axe-core/playwright';
import axe from 'axe-core';
import {chromium} from 'playwright-core';

const ROOT = new URL('..', import.meta.url).pathname;
const EXAMPLES_BUILD = join(ROOT, 'examples', 'dist');
const requireFromHere = createRequire(import.meta.url);
const readAxeTexts = (file) => JSON.parse(readFileSync(requireFromHere.resolve(`axe-core/locales/${file}`), 'utf8'));

/**
 * Los textos en español encima de los originales en inglés. OJO: el español de axe 4.14 va atrasado (le faltan mensajes
 * de reglas nuevas, como el de aria-prohibited-attr o el de «hijos que no se permiten»); solo con el español, esos
 * mensajes salían como su plantilla sin llenar («{{~it:value}}»). Así, lo que falta sale en inglés y completo.
 *
 * @param {*} english el texto o el grupo de textos original
 * @param {*} spanish el mismo en español, si existe
 * @returns {*}
 */
function withSpanishTexts(english, spanish) {
    if (typeof english === 'string') {
        return typeof spanish === 'string' ? spanish : english;
    }
    if (!english || typeof english !== 'object' || !spanish || typeof spanish !== 'object') {
        return english;
    }
    return Object.fromEntries(Object.entries(english).map(([key, value]) => [key, withSpanishTexts(value, spanish[key])]));
}

// los textos de axe en español (lo que dice cada falla lo lee una persona). El complemento de Playwright no tiene opción
// de idioma: se le pasa el código de axe con la configuración del idioma al final, y él lo pone en cada página
const AXE_TEXTS = {...withSpanishTexts(readAxeTexts('_template.json'), readAxeTexts('es.json')), lang: 'es'};
const AXE_SOURCE_IN_SPANISH = `${axe.source};axe.configure({locale: ${JSON.stringify(AXE_TEXTS)}});`;
// las reglas de axe de WCAG 2.0 y 2.1, niveles A y AA (el mismo juego que usan Playwright y Accessibility Insights)
const WCAG_TAGS = Object.freeze(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
const COLOR_SCHEME_NAMES = Object.freeze({light: 'claro', dark: 'oscuro'});
// los estilos del tema que se revisan, con la llave en que los ejemplos guardan el elegido (AppThemeProvider). Sin vidrio
// es el de createToolkitTheme() a secas, el que usa casi todo proyecto. OJO: con vidrio axe no puede medir el contraste de
// lo que flota (queda «sin decidir»): revisando solo ese estilo, las fallas de color no salían
const LOOK_STORAGE_KEY = 'calcita-examples:chosen-style';
const LOOK_NAMES = Object.freeze({off: 'sin vidrio', floating: 'con vidrio', minimal: 'minimalista'});
const LOCALE = 'es-MX';
const DESKTOP_VIEWPORT = Object.freeze({width: 1440, height: 900});
const PHONE_VIEWPORT = Object.freeze({width: 390, height: 844});
// las de entrar van fuera del marco: no salen en el menú. Y una pantalla en un estado que solo existe con su consulta: la
// pestaña con conteo ELEGIDA (sobre la pastilla de la pestaña elegida, el conteo no se leía; lo reportó un proyecto)
const PATHS_OUTSIDE_THE_MENU = Object.freeze(['/sign-in', '/forgot-password', '/reset-password', '/built-in/frame-and-menu?tab=payments']);
// tope de pantallas, por si una liga arma rutas sin fin (un id distinto en cada visita)
const MAX_PAGES = 250;
// lo que se baja de un tramo al deslizar, para que se pinte lo que espera a verse (gráficas, secciones lazy)
const SCROLL_STEP_PIXELS = 800;
const SCROLL_PAUSE_MILLISECONDS = 120;
// lo que tarda en terminar una transición de MUI (220 ms en el tema de Calcita) y un poco más
const TRANSITION_SETTLE_MILLISECONDS = 400;
// cuánto se espera para revisar otra vez una pantalla con fallas (lo que estaba a medio cambiar ya terminó)
const RECHECK_MILLISECONDS = 1500;
// lo que tarda en asentarse una pantalla: el servidor de mentira de los ejemplos contesta con una pausa
const SETTLE_MILLISECONDS = 900;
// lo que tarda en abrirse un menú o un cajón (sus transiciones)
const OPEN_MILLISECONDS = 500;
// un botón que no aparece en este tiempo ya no va a aparecer (el de Playwright, 30 s, alarga la espera sin ganar nada)
const CLICK_TIMEOUT_MILLISECONDS = 5000;
// ligas a archivos (descargas, el PDF de la política): no son pantallas
const FILE_LINK = /\.(pdf|csv|xlsx|png|svg|json|xml|cer|key|webmanifest)$/;
// cada cuántas pantallas dice su avance, en el recorrido y en cada estilo con su modo
const PROGRESS_EVERY_PAGES = 15;
// cuántos lugares de una misma falla se escriben (los demás se cuentan)
const PLACES_SHOWN = 3;
// cuántos ejemplos de lo que axe no pudo decidir se guardan por regla (en el JSON de A11Y_REPORT)
const UNDECIDED_SAMPLES = 5;
const IMPACT_ORDER = Object.freeze(['critical', 'serious', 'moderate', 'minor']);
const CONTENT_TYPES = Object.freeze({
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png',
    '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8',
});
// los textos con que se buscan los botones (los de Calcita en español)
const BUTTON_NAMES = Object.freeze({
    acceptCookies: 'Aceptar',
    openAccount: 'Abrir el menú de su cuenta',
    collapseMenu: 'Encoger el menú lateral',
    expandMenu: 'Abrir el menú lateral',
    moreTabs: /^Más/,
    openDrawer: 'Abrir el menú',
});

/**
 * Sirve los ejemplos construidos. Lo que no es un archivo de examples/dist es una ruta de la app (react-router) y recibe
 * index.html, como en cualquier servidor de una aplicación de una sola página.
 *
 * @returns {Promise<import('node:http').Server>}
 */
function startExamplesServer() {
    const server = createServer((request, response) => {
        const requestedPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        const filePath = join(EXAMPLES_BUILD, normalize(requestedPath));
        const isFile = filePath.startsWith(EXAMPLES_BUILD) && existsSync(filePath) && statSync(filePath).isFile();
        const servedPath = isFile ? filePath : join(EXAMPLES_BUILD, 'index.html');
        response.writeHead(200, {'Content-Type': CONTENT_TYPES[extname(servedPath)] ?? 'application/octet-stream'});
        createReadStream(servedPath).pipe(response);
    });
    // puerto 0: el sistema da uno libre
    return new Promise((resolve) => {
        server.listen(0, '127.0.0.1', () => resolve(server));
    });
}

/**
 * Abre una pantalla y espera a que se pinte entera: baja por tramos (lo de abajo se pinta al verse) y vuelve arriba.
 *
 * @param {import('playwright-core').Page} page
 * @param {string} url
 */
async function openAndSettle(page, url) {
    await page.goto(url, {waitUntil: 'load'});
    await page.waitForTimeout(SETTLE_MILLISECONDS);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let top = SCROLL_STEP_PIXELS; top < height; top += SCROLL_STEP_PIXELS) {
        await page.evaluate((y) => window.scrollTo(0, y), top);
        await page.waitForTimeout(SCROLL_PAUSE_MILLISECONDS);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    // OJO: al volver arriba, lo que aparece al deslizar (el título de la barra) se desvanece en 220 ms; revisado a medio
    // camino sale transparente y axe lo contaba como texto sin contraste
    await page.waitForTimeout(TRANSITION_SETTLE_MILLISECONDS);
}

/**
 * Las rutas de las ligas internas de la pantalla abierta, sin consulta ni ancla y sin las de archivos.
 *
 * @param {import('playwright-core').Page} page
 * @returns {Promise<string[]>}
 */
async function internalPathsOf(page) {
    const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href^="/"]')].map((link) => link.getAttribute('href')));
    return hrefs.map((href) => href.split(/[?#]/)[0]).filter((path) => !FILE_LINK.test(path));
}

/**
 * La pieza de Calcita que contiene cada elemento con falla: la clase Calcita* más cercana hacia arriba
 * («CalcitaSideMenu-section»). Sin pieza de Calcita alrededor, la falla es de la pantalla de los ejemplos.
 *
 * @param {import('playwright-core').Page} page
 * @param {string[]} selectors los de axe (uno por elemento)
 * @returns {Promise<Array<string|null>>}
 */
function ownersOf(page, selectors) {
    return page.evaluate((targets) => targets.map((target) => {
        let element = null;
        try {
            element = document.querySelector(target);
        } catch {
            // un selector que no es de esta página (dentro de un iframe)
        }
        const holder = element?.closest('[class*="Calcita"]');
        return holder ? [...holder.classList].find((name) => name.startsWith('Calcita')) ?? null : null;
    }), selectors);
}

/**
 * Lo que encontró axe, junto por regla y lugar: la misma falla en 80 pantallas es una sola cosa que arreglar.
 */
function createFindings() {
    const failures = new Map();
    const undecided = new Map();
    let scanCount = 0;
    return {
        /**
         * @param {import('axe-core').AxeResults} results
         * @param {Array<Array<string|null>>} owners la pieza de cada elemento, en el orden de results.violations
         * @param {string} place la pantalla y el modo («/orders (oscuro)»)
         */
        add(results, owners, place) {
            scanCount += 1;
            results.violations.forEach((violation, violationIndex) => {
                violation.nodes.forEach((node, nodeIndex) => {
                    const target = node.target.join(' ');
                    const key = `${violation.id}|${target}`;
                    const failure = failures.get(key) ?? {
                        rule: violation.id, impact: violation.impact, help: violation.help, helpUrl: violation.helpUrl,
                        target, owner: owners[violationIndex][nodeIndex] ?? 'la pantalla de los ejemplos', html: node.html,
                        summary: node.failureSummary, places: [],
                    };
                    failure.places.push(place);
                    failures.set(key, failure);
                });
            });
            // lo que axe no pudo decidir: cuántos por regla y unos ejemplos con su porqué, para revisarlos a mano
            for (const incomplete of results.incomplete) {
                const entry = undecided.get(incomplete.id) ?? {count: 0, samples: []};
                entry.count += incomplete.nodes.length;
                for (const node of incomplete.nodes.slice(0, UNDECIDED_SAMPLES - entry.samples.length)) {
                    entry.samples.push({place, html: node.html.slice(0, 200), why: node.failureSummary?.split('\n').slice(1, 2).join('').trim()});
                }
                undecided.set(incomplete.id, entry);
            }
        },
        get scanCount() {
            return scanCount;
        },
        get failures() {
            return [...failures.values()].sort((first, second) => IMPACT_ORDER.indexOf(first.impact) - IMPACT_ORDER.indexOf(second.impact)
                || first.rule.localeCompare(second.rule));
        },
        get undecided() {
            return [...undecided.entries()].map(([rule, entry]) => ({rule, ...entry}));
        },
    };
}

/**
 * Pasa axe por la pantalla tal como está y junta lo que encuentre.
 *
 * @param {import('playwright-core').Page} page
 * @param {ReturnType<typeof createFindings>} findings
 * @param {string} place
 */
async function scan(page, findings, place) {
    const analyze = () => new AxeBuilder({page, axeSource: AXE_SOURCE_IN_SPANISH}).withTags(WCAG_TAGS).analyze();
    let results = await analyze();
    // OJO: lo que cambia solo (un botón que se enciende cuando termina de cargar lo de abajo, a media transición de su
    // color) se ve a medias en una pasada. Con fallas, se revisa otra vez un momento después y cuenta lo que sigue fallando
    if (results.violations.length > 0) {
        await page.waitForTimeout(RECHECK_MILLISECONDS);
        results = await analyze();
    }
    const owners = [];
    for (const violation of results.violations) {
        owners.push(await ownersOf(page, violation.nodes.map((node) => node.target.at(-1))));
    }
    findings.add(results, owners, place);
}

// las acciones de cada pantalla dentro de la pantalla en escritorio (AppLayout barActionsPlacement inlineOnDesktop): los
// ejemplos lo eligen con el ajuste «Acciones de cada pantalla», que guardan con esta llave. Una pantalla de cada forma:
// la tabla con su búsqueda, la bandeja con dos grupos, una acción con su nombre y una descarga
const BAR_ACTIONS_STORAGE_KEY = 'calcita-examples:bar-actions';
const INLINE_ON_DESKTOP = 'inlineOnDesktop';
const INLINE_ACTIONS_PATHS = Object.freeze(['/orders', '/mail', '/branches', '/reports']);
const INLINE_ACTIONS_MOMENTS = INLINE_ACTIONS_PATHS.map((path) => ({
    name: `con las acciones dentro de la pantalla en ${path}`,
    open: async (page) => {
        await page.evaluate(({key, value}) => window.localStorage.setItem(key, value), {key: BAR_ACTIONS_STORAGE_KEY, value: INLINE_ON_DESKTOP});
        await openAndSettle(page, new URL(path, page.url()).href);
    },
    close: async (page) => {
        await page.evaluate((key) => window.localStorage.removeItem(key), BAR_ACTIONS_STORAGE_KEY);
        await openAndSettle(page, new URL('/', page.url()).href);
    },
}));

// Los momentos que solo existen al abrir algo. Cada uno empieza en una pantalla ya abierta y deja la página como la
// encontró (lo que se abre se cierra), para que el siguiente empiece igual.
const MOMENTS = Object.freeze([
    {
        name: 'con el menú de la cuenta abierto',
        open: async (page) => {
            await page.getByRole('button', {name: BUTTON_NAMES.openAccount}).first().click();
            await page.waitForTimeout(OPEN_MILLISECONDS);
        },
        close: (page) => page.keyboard.press('Escape'),
    },
    {
        name: 'con el menú lateral encogido',
        open: async (page) => {
            await page.getByRole('button', {name: BUTTON_NAMES.collapseMenu}).click();
            await page.waitForTimeout(OPEN_MILLISECONDS);
        },
        close: async () => {},
    },
    {
        // sigue encogido (lo dejó así el momento de antes): el grupo abre su submenú flotante
        name: 'con un submenú flotante abierto (menú encogido)',
        open: async (page) => {
            await page.locator('nav [aria-haspopup="menu"]:visible').first().click({timeout: CLICK_TIMEOUT_MILLISECONDS});
            await page.waitForTimeout(OPEN_MILLISECONDS);
        },
        close: async (page) => {
            await page.keyboard.press('Escape');
            await page.waitForTimeout(OPEN_MILLISECONDS);
            await page.getByRole('button', {name: BUTTON_NAMES.expandMenu}).click();
            await page.waitForTimeout(OPEN_MILLISECONDS);
        },
    },
    ...INLINE_ACTIONS_MOMENTS,
]);

// en el teléfono, el menú: con vidrio (y el minimalista en cápsulas) es la barra de pestañas y su «Más»; sin vidrio, el
// cajón que abre «Abrir el menú». Se abre el que haya
const PHONE_MOMENTS = Object.freeze([
    {
        name: 'con el menú abierto («Más» o el cajón)',
        open: async (page) => {
            const moreButton = page.getByRole('button', {name: BUTTON_NAMES.moreTabs});
            const drawerButton = page.getByRole('button', {name: BUTTON_NAMES.openDrawer, exact: true});
            await moreButton.or(drawerButton).first().click({timeout: CLICK_TIMEOUT_MILLISECONDS});
            await page.waitForTimeout(OPEN_MILLISECONDS);
        },
        close: (page) => page.keyboard.press('Escape'),
    },
]);

/**
 * Corre los momentos en orden sobre la pantalla abierta y revisa cada uno.
 *
 * @param {import('playwright-core').Page} page
 * @param {ReturnType<typeof createFindings>} findings
 * @param {Readonly<Array<{name: string, open: Function, close: Function}>>} moments
 * @param {string} placePrefix
 * @param {string[]} problems los momentos que no se pudieron abrir (una revisión que no corrió no es un verde)
 */
async function scanMoments(page, findings, moments, placePrefix, problems) {
    for (const moment of moments) {
        const place = `${placePrefix} ${moment.name}`;
        try {
            await moment.open(page);
            await scan(page, findings, place);
            await moment.close(page);
        } catch (error) {
            problems.push(`${place}: no se pudo abrir (${String(error).split('\n')[0].slice(0, 160)})`);
        }
    }
}

/**
 * Escribe lo encontrado: cada falla con su regla, dónde está y en qué pantallas.
 *
 * @param {ReturnType<typeof createFindings>} findings
 * @param {number} pageCount
 * @param {string[]} problems
 * @param {number} seconds
 */
function printReport(findings, pageCount, problems, seconds) {
    console.log(`Accesibilidad (axe-core ${axe.version}, WCAG 2.0 y 2.1, A y AA): ${pageCount} pantallas con los estilos `
        + `${Object.values(LOOK_NAMES).join(', ')}, en claro y oscuro, más los momentos abiertos; ${findings.scanCount} revisiones en ${seconds} s.`);
    for (const problem of problems) {
        console.log(`NO CORRIÓ: ${problem}`);
    }
    const {failures} = findings;
    // la misma regla en la misma pieza es un solo arreglo: se junta, con un ejemplo y en cuántos lugares sale
    const groups = new Map();
    for (const failure of failures) {
        const key = `${failure.rule}|${failure.owner}`;
        const group = groups.get(key) ?? {...failure, elementCount: 0, allPlaces: new Set()};
        group.elementCount += 1;
        failure.places.forEach((place) => group.allPlaces.add(place));
        groups.set(key, group);
    }
    for (const group of groups.values()) {
        const places = [...group.allPlaces];
        const otherPlaces = places.length - PLACES_SHOWN;
        console.log(`\nFALLA [${group.impact}] ${group.rule} en ${group.owner}: ${group.help}`);
        console.log(`  ${group.elementCount} elemento(s); por ejemplo: ${group.html.slice(0, 220)}`);
        console.log(`  dónde: ${group.target}`);
        console.log(`  en: ${places.slice(0, PLACES_SHOWN).join(', ')}${otherPlaces > 0 ? ` y ${otherPlaces} más` : ''}`);
        console.log(`  ${group.summary.split('\n').slice(0, 3).join(' / ')}`);
        console.log(`  regla: ${group.helpUrl}`);
    }
    // cada falla, una por una, y unos ejemplos de lo que axe no pudo decidir, para revisarlos con calma
    // (A11Y_REPORT=<archivo.json>)
    if (process.env.A11Y_REPORT) {
        writeFileSync(process.env.A11Y_REPORT, JSON.stringify({failures, undecided: findings.undecided}, null, 2));
    }
    const undecided = findings.undecided;
    if (undecided.length > 0) {
        console.log(`\nSin decidir (axe no lo puede medir solo; se revisa a mano): ${undecided.map(({rule, count}) => `${rule} ×${count}`).join(', ')}`);
    }
    console.log(failures.length === 0 && problems.length === 0
        ? '\nSin fallas de accesibilidad.'
        : `\n${failures.length} fallas distintas${problems.length > 0 ? ` y ${problems.length} revisiones que no corrieron` : ''}.`);
}

/**
 * La primera línea de un error, corta: lo que se escribe en el informe.
 *
 * @param {unknown} error
 * @returns {string}
 */
function firstLineOf(error) {
    return String(error).split('\n')[0].slice(0, 160);
}

/**
 * Las rutas de todas las pantallas: desde la portada, cada liga interna, sin revisar nada todavía. Una sola vez para todos
 * los estilos y modos (las ligas son las mismas).
 *
 * @param {import('playwright-core').Browser} browser
 * @param {string} baseUrl
 * @param {string[]} problems
 * @returns {Promise<string[]>}
 */
async function crawlPaths(browser, baseUrl, problems) {
    const context = await browser.newContext({viewport: DESKTOP_VIEWPORT, locale: LOCALE});
    const page = await context.newPage();
    const pending = ['/', ...PATHS_OUTSIDE_THE_MENU];
    const visited = [];
    while (pending.length > 0 && visited.length < MAX_PAGES) {
        const path = pending.shift();
        visited.push(path);
        if (visited.length % PROGRESS_EVERY_PAGES === 0) {
            console.log(`  ${visited.length} pantallas encontradas…`);
        }
        try {
            await openAndSettle(page, `${baseUrl}${path}`);
            for (const nextPath of await internalPathsOf(page)) {
                if (!visited.includes(nextPath) && !pending.includes(nextPath)) {
                    pending.push(nextPath);
                }
            }
        } catch (error) {
            problems.push(`${path}: no abrió (${firstLineOf(error)})`);
        }
    }
    if (pending.length > 0) {
        problems.push(`quedaron ${pending.length} pantallas sin abrir por el tope de ${MAX_PAGES}`);
    }
    await context.close();
    return visited;
}

/**
 * Una ventana con el estilo y el modo ya puestos: el estilo, con la llave en que los ejemplos guardan el elegido.
 *
 * @param {import('playwright-core').Browser} browser
 * @param {{look: string, colorScheme: string}} variant
 * @param {object} [deviceOptions] lo del teléfono (tamaño, táctil)
 * @returns {Promise<import('playwright-core').Page>}
 */
async function openVariantPage(browser, {look, colorScheme}, deviceOptions = {viewport: DESKTOP_VIEWPORT}) {
    const context = await browser.newContext({locale: LOCALE, colorScheme, ...deviceOptions});
    await context.addInitScript(({key, value}) => {
        try {
            window.localStorage.setItem(key, value);
        } catch {
            // sin almacenamiento: queda el estilo de fábrica
        }
    }, {key: LOOK_STORAGE_KEY, value: look});
    return context.newPage();
}

/**
 * Acepta el aviso de cookies como lo haría una persona (sale hasta que se acepta y tapa parte de la pantalla).
 *
 * @param {import('playwright-core').Page} page
 */
async function acceptCookies(page) {
    await page.getByRole('button', {name: BUTTON_NAMES.acceptCookies, exact: true}).first().click({timeout: CLICK_TIMEOUT_MILLISECONDS});
}

/**
 * Todo con un estilo y un modo: la portada con el aviso de cookies, cada pantalla, los momentos abiertos y el teléfono.
 *
 * @param {import('playwright-core').Browser} browser
 * @param {string} baseUrl
 * @param {string[]} paths
 * @param {{look: string, colorScheme: string}} variant
 * @param {ReturnType<typeof createFindings>} findings
 * @param {string[]} problems
 */
async function scanVariant(browser, baseUrl, paths, variant, findings, problems) {
    const variantName = `${LOOK_NAMES[variant.look]}, ${COLOR_SCHEME_NAMES[variant.colorScheme]}`;
    const variantStartedAt = performance.now();
    const page = await openVariantPage(browser, variant);
    try {
        await openAndSettle(page, `${baseUrl}/`);
        await scan(page, findings, `/ con el aviso de cookies (${variantName})`);
        await acceptCookies(page);
        for (const [index, path] of paths.entries()) {
            if ((index + 1) % PROGRESS_EVERY_PAGES === 0) {
                console.log(`  ${variantName}: ${index + 1} de ${paths.length}`);
            }
            const place = `${path} (${variantName})`;
            try {
                await openAndSettle(page, `${baseUrl}${path}`);
                await scan(page, findings, place);
            } catch (error) {
                problems.push(`${place}: no se revisó (${firstLineOf(error)})`);
            }
        }
        await openAndSettle(page, `${baseUrl}/`);
        await scanMoments(page, findings, MOMENTS, `/ (${variantName})`, problems);
    } catch (error) {
        problems.push(`${variantName}: se detuvo (${firstLineOf(error)})`);
    } finally {
        await page.context().close();
    }

    const phonePage = await openVariantPage(browser, variant, {viewport: PHONE_VIEWPORT, isMobile: true, hasTouch: true});
    try {
        await openAndSettle(phonePage, `${baseUrl}/`);
        await acceptCookies(phonePage);
        await openAndSettle(phonePage, `${baseUrl}/`);
        await scan(phonePage, findings, `/ en el teléfono (${variantName})`);
        await scanMoments(phonePage, findings, PHONE_MOMENTS, `/ en el teléfono (${variantName})`, problems);
    } catch (error) {
        problems.push(`teléfono (${variantName}): se detuvo (${firstLineOf(error)})`);
    } finally {
        await phonePage.context().close();
    }
    console.log(`  ${variantName}: terminado en ${Math.round((performance.now() - variantStartedAt) / 1000)} s`);
}

if (!existsSync(join(EXAMPLES_BUILD, 'index.html'))) {
    console.error('No están construidos los ejemplos (examples/dist). Corre «pnpm run check:a11y», que construye todo antes de revisar.');
    process.exit(1);
}

const startedAt = performance.now();
const server = await startExamplesServer();
const baseUrl = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({channel: 'chrome', headless: true});
const findings = createFindings();
const problems = [];
let paths = [];

console.log(`Revisión de accesibilidad (axe-core ${axe.version}, WCAG 2.0 y 2.1, A y AA). Busco las pantallas de los ejemplos…`);
try {
    paths = await crawlPaths(browser, baseUrl, problems);
    console.log(`${paths.length} pantallas. Las reviso con los estilos ${Object.values(LOOK_NAMES).join(', ')}, en claro y oscuro: seis `
        + 'ventanas a la vez, unos 6 minutos.');
    // cada estilo con cada modo en su propia ventana, todas a la vez: una tras otra tardaban el triple
    const variants = Object.keys(LOOK_NAMES).flatMap((look) => Object.keys(COLOR_SCHEME_NAMES).map((colorScheme) => ({look, colorScheme})));
    await Promise.all(variants.map((variant) => scanVariant(browser, baseUrl, paths, variant, findings, problems)));
} finally {
    await browser.close();
    server.close();
}

console.log('');
printReport(findings, paths.length, problems, Math.round((performance.now() - startedAt) / 1000));
process.exit(findings.failures.length > 0 || problems.length > 0 ? 1 : 0);
