// El proveedor del paquete: el único lugar donde cada aplicación conecta su idioma, sus textos, su zona horaria y su
// router. Va por encima de la aplicación, dentro del ThemeProvider de MUI (el tema lo arma cada proyecto; sin tema,
// los componentes usan los colores por omisión de MUI).
//
//   <ToolkitProvider language="es" navigation={reactRouterNavigation} texts={{es: {common: {actions: {back: 'Volver'}}}}}>
//
// Sin proveedor todo funciona en español, con la zona del navegador y la navegación del navegador.
//
// Un proveedor dentro de otro (una parte de la app en otro idioma, una vista previa) toma del de afuera lo que no le digan, y
// sus componentes leen el suyo: el más cercano. Solo el de la raíz pone la configuración que leen las funciones sueltas
// (avisos, errores, formatos sueltos): antes el de adentro se la cambiaba a toda la app. Dos islas de React en una página
// vieja son dos raíces: cada isla pinta con la suya, y las funciones sueltas usan la última que se pintó (en ese caso los
// componentes de la casa ya formatean con su proveedor; para un aviso, mándelo con el texto ya traducido).
//
// El paginador de MUI (TablePagination) habla el idioma de la app sin que la pantalla le pase nada: el proveedor le pone sus
// palabras por omisión («Filas por página:», «1–25 de 1,382», el nombre de cada flecha; paginationTexts.js). Sin esto salía en
// inglés y nada avisaba. Lo que la pantalla le pase al paginador gana, y también lo que el tema de la app ya le ponga
// (components.MuiTablePagination.defaultProps).
//   - Por eso va DENTRO del ThemeProvider: lee de ahí los valores por omisión de la app y les suma las palabras. Por fuera no
//     las pone, y el paginador sale en inglés como antes.
//   - Un ThemeProvider con otro tema dentro de la app (una vista previa) trae sus propios valores y ahí vuelve el inglés:
//     esa parte lleva su propio ToolkitProvider adentro.
//   - Se ponen con el DefaultPropsProvider de MUI, el que pone los defaultProps del tema: el tema de la app no se toca ni se
//     vuelve a armar.
//
// Lo renderiza la app: arrow (regla de la casa).
import {useContext, useMemo} from 'react';
import DefaultPropsProvider from '@mui/material/DefaultPropsProvider';
import {useTheme} from '@mui/material/styles';
import {allowOnlyUnrestricted} from '@/access/accessRules.js';
import {formattersOf} from '@/formatting.js';
import {limitModeOf} from '@/inputs/fieldLimits.js';
import {browserNavigation} from '@/toolkit/browserNavigation.js';
import {paginationTextsOf} from '@/toolkit/paginationTexts.js';
import {ToolkitContext} from '@/toolkit/toolkitContext.js';
import {useFontSize} from '@/ui/navigation/useFontSize.js';
import {DEFAULT_CURRENCY, DEFAULT_HOUR_CYCLE, DEFAULT_LANGUAGE, DEFAULT_LANGUAGES, browserTimeZone, configureToolkit, translateWith} from '@/toolkit/toolkitSettings.js';
import {warnUnknownProps} from '@/toolkit/unknownProps.js';

// el nombre del paginador de MUI en el tema (theme.components.MuiTablePagination)
const MUI_TABLE_PAGINATION = 'MuiTablePagination';

/**
 * Los valores por omisión de las piezas de MUI que da el tema de la app, con las palabras del paginador sumadas. Las del tema
 * ganan: si la app ya le puso las suyas al paginador, se quedan.
 *
 * @param {object|undefined} themeComponents theme.components de la app (con defaultProps y styleOverrides de cada pieza)
 * @param {ReturnType<typeof paginationTextsOf>} paginationTexts
 * @returns {object}
 */
function withPaginationTexts(themeComponents, paginationTexts) {
    const pagination = themeComponents?.[MUI_TABLE_PAGINATION];
    return {
        ...themeComponents,
        [MUI_TABLE_PAGINATION]: {...pagination, defaultProps: {...paginationTexts, ...pagination?.defaultProps}},
    };
}

/**
 * @param {object} props
 * @param {string} [props.language] idioma activo, uno de `languages` (por omisión es)
 * @param {Array<{code: string, label: string, locale?: string}>} [props.languages] los idiomas que ofrece la app: su código,
 *     su nombre en su propio idioma («Português») y su locale de Intl ('pt-BR'). Por omisión español e inglés
 *     (DEFAULT_LANGUAGES). Sus traducciones van en `texts`
 * @param {Record<string, {Icon: import('react').ElementType, color?: string, label?: string, hint?: string}>} [props.fileTypes]
 *     tipos de archivo del proyecto para las descargas, además de Excel, CSV y PDF (downloads/fileTypes.js)
 * @param {(language: string) => void} [props.onLanguageChange] lo llama LanguageToggle; el proyecto cambia su idioma
 * @param {object} [props.texts] textos propios por idioma, con la forma de locales/ ({es: {table: {...}}})
 * @param {(error: unknown) => unknown} [props.readValidationMessage] cómo leer los mensajes de validación de un sistema que ya
 *     existe (su propio setLocale de yup, su forma de error): regresa un texto, {key, values} o undefined para la lectura de
 *     siempre. Ej. ({msg, values}) de muchos sistemas con i18next ya se entiende solo; esto es para lo demás
 * @param {(missing: {namespace: string, key: string, language: string}) => void} [props.onMissingText] avisa cada texto que
 *     no existe (la pantalla enseña la llave): para mandarlo a Sentry o tronar una prueba. Sin él, Calcita avisa en la
 *     consola una vez por idioma y llave
 * @param {(namespace: string, key: string, values?: object) => string|undefined} [props.translate] traductor del
 *     proyecto (por ejemplo i18next); undefined deja el texto del paquete
 * @param {boolean} [props.requiredFromSchema] los campos leen del esquema de yup del formulario qué es obligatorio y le ponen
 *     su asterisco: el esquema manda y la pantalla no los marca a mano. Con formik, el validationSchema; con react-hook-form,
 *     el que se les enseña con FormSchemaProvider. Lo que la pantalla diga con required gana. Por omisión no (cada campo con
 *     su required, como antes)
 * @param {boolean} [props.limitsFromSchema] los campos leen del esquema de yup del formulario sus topes (número min y max,
 *     texto min y max de letras, lista min y max de opciones) para corregir, contar letras o apagar opciones: el tope se
 *     escribe una vez, en el esquema (con react-hook-form, enseñado con FormSchemaProvider). Lo que la pantalla diga en el
 *     campo gana. Por omisión no (como antes)
 * @param {'warn'|'fix'} [props.limitMode] qué hacen los campos de toda la app cuando lo escrito se sale de su tope:
 *     LIMIT_MODE.warn lo dice en rojo (por omisión) y LIMIT_MODE.fix lo corrige solo. El limitMode de un campo gana
 * @param {string} [props.timeZone] zona de las fechas (por omisión la del navegador)
 * @param {string} [props.currency] moneda de los montos, código ISO 4217 (por omisión MXN)
 * @param {'h23'|'h12'} [props.hourCycle] la hora de 24 horas («15:10», por omisión) o de 12 con a.m. y p.m. («3:10 p.m.»):
 *     HOUR_CYCLE.twentyFourHours o HOUR_CYCLE.twelveHours
 * @param {string} [props.appName] nombre de la aplicación para el título de la pestaña
 * @param {object} [props.navigation] {useNavigate, useLocation, Link}; por omisión la del navegador
 * @param {string} [props.buildId] la compilación del front que corre en esta pestaña; con ella NewBuildNotice sabe si el
 *     servidor ya publicó otra (reportPublishedBuild). Vacía (en desarrollo) nunca avisa
 * @param {(access: object|undefined|null) => boolean} [props.canAccess] quién ve qué (menú, rutas, botones): la regla del
 *     proyecto, normalmente createAccessChecker({abilities, roles, policies, context}). Sin ella solo se ve lo que no
 *     tiene regla
 * @param {import('react').ReactNode} props.children
 */
export const ToolkitProvider = ({
    language, languages, onLanguageChange, onMissingText, readValidationMessage, requiredFromSchema, limitsFromSchema, limitMode, texts, translate, timeZone, currency, hourCycle,
    appName, navigation, buildId, canAccess, fileTypes,
    children,
    ...unknownProps
}) => {
    warnUnknownProps('ToolkitProvider', unknownProps);
    // el proveedor de afuera, si este va dentro de otro: de él sale lo que este no diga
    const parent = useContext(ToolkitContext);
    const settings = useMemo(() => ({
        language: language ?? parent?.language ?? DEFAULT_LANGUAGE,
        languages: languages ?? parent?.languages ?? DEFAULT_LANGUAGES,
        onLanguageChange: onLanguageChange ?? parent?.onLanguageChange ?? null,
        onMissingText: onMissingText ?? parent?.onMissingText ?? null,
        readValidationMessage: readValidationMessage ?? parent?.readValidationMessage ?? null,
        requiredFromSchema: requiredFromSchema ?? parent?.requiredFromSchema ?? false,
        limitsFromSchema: limitsFromSchema ?? parent?.limitsFromSchema ?? false,
        // revisado aquí: un modo mal escrito truena al arrancar, no en el primer campo que lo use
        limitMode: limitModeOf(limitMode ?? parent?.limitMode),
        texts: texts ?? parent?.texts ?? {},
        translate: translate ?? parent?.translate ?? null,
        timeZone: timeZone ?? parent?.timeZone ?? browserTimeZone(),
        currency: currency ?? parent?.currency ?? DEFAULT_CURRENCY,
        hourCycle: hourCycle ?? parent?.hourCycle ?? DEFAULT_HOUR_CYCLE,
        appName: appName ?? parent?.appName ?? '',
        navigation: navigation ?? parent?.navigation ?? browserNavigation,
        buildId: buildId ?? parent?.buildId ?? '',
        canAccess: canAccess ?? parent?.canAccess ?? allowOnlyUnrestricted,
        fileTypes: fileTypes ?? parent?.fileTypes ?? null,
    }), [parent, language, languages, onLanguageChange, onMissingText, readValidationMessage, requiredFromSchema, limitsFromSchema, limitMode, texts, translate, timeZone, currency,
        hourCycle, appName, navigation, buildId, canAccess, fileTypes]);

    // solo el de la raíz: un proveedor de adentro le cambiaba el idioma y la zona a las funciones sueltas de toda la app.
    // OJO: se configura durante el render (no en un efecto) para que los formatos y avisos que se llaman en este mismo
    // render ya vean el idioma y la zona nuevos
    if (!parent) {
        configureToolkit({
            language: settings.language, texts: settings.texts, translate: settings.translate, timeZone: settings.timeZone, currency: settings.currency,
            hourCycle: settings.hourCycle, appName: settings.appName, buildId: settings.buildId, languages: settings.languages,
            onMissingText: settings.onMissingText,
        });
    }

    // el tamaño de letra que la persona guardó: se aplica aquí, que siempre está montado. Antes lo aplicaba su botón en la
    // barra; al pasar los ajustes al menú de la cuenta, al recargar se perdía hasta abrir el menú (error pagado)
    useFontSize();

    // las palabras del paginador de MUI, en el idioma de ESTE proveedor (uno de adentro en inglés pone las suyas en inglés)
    const {components: themeComponents} = useTheme();
    const muiDefaultProps = useMemo(() => withPaginationTexts(themeComponents, paginationTextsOf(
        (key, values) => translateWith(settings, 'table', key, values),
        formattersOf(() => settings).formatNumber,
    )), [themeComponents, settings]);

    return (
        <ToolkitContext.Provider value={settings}>
            <DefaultPropsProvider value={muiDefaultProps}>{children}</DefaultPropsProvider>
        </ToolkitContext.Provider>
    );
};
