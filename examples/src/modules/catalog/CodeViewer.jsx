// El código de un ejemplo del catálogo, como en la documentación de MUI: en JavaScript o en TypeScript (la persona elige y
// se recuerda para todas las secciones), con sus colores y el botón de copiar.
//
// El color del código, con su propio fondo (así se lee igual sobre el vidrio de las tarjetas): los colores de «a11y-light»
// y «a11y-dark» de Eric Bailey (ACCESSIBLE_CODE_THEMES), pensados para la norma. OJO: One Light y One Dark de
// prism-react-renderer, los de antes, tenían colores que no se leían sobre su fondo (en claro de 2.46 a 3.93:1; en oscuro,
// los comentarios a 2.31:1; la norma pide 4.5:1): lo midió axe en el catálogo, más de 1,300 fallas. Con estos, el más bajo
// da 4.71:1 en claro (las funciones) y 7.04:1 en oscuro (las propiedades).
//
// Lo renderiza la app: arrow (regla de la casa).
import {useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import {useColorScheme} from '@mui/material/styles';
import {Highlight} from 'prism-react-renderer';
import {CopyButton, SegmentedControl, useToolkitTranslation} from '@stackcraftmx/calcita';

/** Los lenguajes en que se enseña el código. */
// html: un código que no es de React (el armazón del primer arranque, para pegar en el index.html o en la vista de Blade)
export const CODE_LANGUAGES = Object.freeze({js: 'js', ts: 'ts', html: 'html'});

const CODE_LANGUAGE_STORAGE_KEY = 'calcita-examples:code-language';
// avisa a las demás secciones abiertas que la persona cambió de lenguaje
const CODE_LANGUAGE_EVENT = 'calcita-examples:code-language';
// lo que mide el código antes de deslizar (px): un ejemplo largo no empuja la página hasta abajo
const CODE_MAX_HEIGHT_PIXELS = 520;
// el lenguaje con que prism colorea cada uno (el JSX va con su variante)
const PRISM_LANGUAGE = Object.freeze({[CODE_LANGUAGES.js]: 'jsx', [CODE_LANGUAGES.ts]: 'tsx', [CODE_LANGUAGES.html]: 'markup'});

// los colores del código: los de «a11y-light» y «a11y-dark» (ver el encabezado), sobre los fondos de One Light y One Dark.
// Contraste medido. En claro, sobre #FAFAFA: texto 10.86, comentario 5.26, puntuación 7.26, propiedad 5.20, texto entre
// comillas 4.92, palabra clave 4.85, función 4.71. En oscuro, sobre #282C34: texto 13.13, comentario 8.94, puntuación
// 13.88, propiedad 7.04, texto entre comillas 9.18, palabra clave 8.49, función 9.98
const ACCESSIBLE_CODE_THEMES = Object.freeze({
    light: Object.freeze({
        plain: {color: '#383A42', backgroundColor: '#FAFAFA'},
        styles: [
            {types: ['comment', 'prolog', 'doctype', 'cdata'], style: {color: '#696969', fontStyle: 'italic'}},
            {types: ['punctuation', 'operator', 'entity', 'url'], style: {color: '#545454'}},
            {types: ['property', 'tag', 'boolean', 'number', 'constant', 'symbol', 'deleted'], style: {color: '#007299'}},
            {types: ['selector', 'attr-name', 'string', 'char', 'builtin', 'inserted'], style: {color: '#008000'}},
            {types: ['atrule', 'attr-value', 'keyword', 'regex', 'important', 'variable'], style: {color: '#D91E18'}},
            {types: ['function', 'class-name', 'maybe-class-name'], style: {color: '#AA5D00'}},
        ],
    }),
    dark: Object.freeze({
        plain: {color: '#F8F8F2', backgroundColor: '#282C34'},
        styles: [
            {types: ['comment', 'prolog', 'doctype', 'cdata'], style: {color: '#D4D0AB', fontStyle: 'italic'}},
            {types: ['punctuation'], style: {color: '#FEFEFE'}},
            {types: ['property', 'tag', 'boolean', 'number', 'constant', 'symbol', 'deleted'], style: {color: '#FFA07A'}},
            {types: ['selector', 'attr-name', 'string', 'char', 'builtin', 'inserted'], style: {color: '#ABE338'}},
            {types: ['operator', 'entity', 'url', 'keyword', 'variable'], style: {color: '#00E0E0'}},
            {types: ['atrule', 'attr-value', 'function', 'class-name', 'maybe-class-name', 'regex', 'important'], style: {color: '#FFD700'}},
        ],
    }),
});

const readCodeLanguage = () => {
    try {
        const stored = window.localStorage.getItem(CODE_LANGUAGE_STORAGE_KEY);
        return Object.values(CODE_LANGUAGES).includes(stored) ? stored : CODE_LANGUAGES.js;
    } catch {
        return CODE_LANGUAGES.js;
    }
};

/**
 * El lenguaje elegido, el mismo en todas las secciones de la página y recordado en este navegador.
 *
 * @returns {[string, (language: string) => void]}
 */
const useCodeLanguage = () => {
    const [language, setLanguage] = useState(readCodeLanguage);

    useEffect(() => {
        const syncLanguage = () => setLanguage(readCodeLanguage());
        window.addEventListener(CODE_LANGUAGE_EVENT, syncLanguage);
        return () => window.removeEventListener(CODE_LANGUAGE_EVENT, syncLanguage);
    }, []);

    const chooseLanguage = (nextLanguage) => {
        setLanguage(nextLanguage);
        try {
            window.localStorage.setItem(CODE_LANGUAGE_STORAGE_KEY, nextLanguage);
        } catch {
            // almacenamiento bloqueado: cambia en esta sección, solo no se recuerda
        }
        window.dispatchEvent(new Event(CODE_LANGUAGE_EVENT));
    };

    return [language, chooseLanguage];
};

/**
 * @param {object} props
 * @param {{js?: string, ts?: string}} props.sources el código en cada lenguaje; con uno solo no se enseña a elegir
 */
export const CodeViewer = ({sources}) => {
    const {t} = useToolkitTranslation('catalog');
    const [chosenLanguage, setChosenLanguage] = useCodeLanguage();
    const {mode, systemMode} = useColorScheme();
    const isDark = (mode === 'system' ? systemMode : mode) === 'dark';

    const availableLanguages = Object.values(CODE_LANGUAGES).filter((language) => sources[language]);
    const language = availableLanguages.includes(chosenLanguage) ? chosenLanguage : availableLanguages[0];
    const code = sources[language].trimEnd();

    return (
        <Stack spacing={1}>
            <Stack direction="row" spacing={1} sx={{alignItems: 'center', justifyContent: 'space-between'}}>
                {availableLanguages.length > 1 ? (
                    <SegmentedControl ariaLabel={t('code.language')} value={language} onChange={setChosenLanguage}
                                      options={availableLanguages.map((value) => ({value, label: t(`code.languages.${value}`)}))} />
                ) : <span />}
                <CopyButton value={code} label={t('code.copy')} />
            </Stack>
            <Highlight theme={isDark ? ACCESSIBLE_CODE_THEMES.dark : ACCESSIBLE_CODE_THEMES.light} code={code} language={PRISM_LANGUAGE[language]}>
                {({style, tokens, getLineProps, getTokenProps}) => (
                    <Box component="pre" tabIndex={0} aria-label={t('code.label')} sx={{
                        ...style, m: 0, p: 2, borderRadius: 3, overflow: 'auto', maxHeight: CODE_MAX_HEIGHT_PIXELS,
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 13, lineHeight: 1.6, tabSize: 4,
                    }}>
                        {tokens.map((line, lineIndex) => (
                            <div key={lineIndex} {...getLineProps({line})}>
                                {line.map((token, tokenIndex) => <span key={tokenIndex} {...getTokenProps({token})} />)}
                            </div>
                        ))}
                    </Box>
                )}
            </Highlight>
        </Stack>
    );
};
