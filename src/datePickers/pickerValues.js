// Lo que comparten los campos de fecha, fecha con hora, hora y mes (@stackcraftmx/calcita/date-pickers): cómo viaja cada
// valor, cómo se ve en cada idioma y cómo se nombra la zona horaria en pantalla.
//
// Cada campo viaja en texto, nunca como Date (que movería una fecha de día según la zona del navegador):
//   fecha            'AAAA-MM-DD'            una fecha de calendario: no tiene hora ni zona
//   mes              'AAAA-MM'               lo mismo, sin el día
//   hora             'HH:mm', de 24 horas    una hora del día («abre a las 09:00»): tampoco tiene zona
//   fecha con hora   '2026-11-01T18:30:00Z'  un INSTANTE: viaja en UTC y se pinta en la zona del proveedor, rotulada
// '' = vacío en los cuatro. Lo que llega del servidor con otra forma (un instante con -06:00) también se lee.
//
// Puro (sin React): se prueba con node (pickerValues.test.js).
//
// Genérico del paquete: function (regla de la casa).
// los tipos de los dos complementos viajan con los de Calcita: sin estas dos líneas, un proyecto en TypeScript no ve .tz() ni
// .utc() en lo que regresa zonedDayjs() (los import de abajo solo sirven al correr y no quedan en los tipos)
/// <reference types="dayjs/plugin/timezone" preserve="true" />
/// <reference types="dayjs/plugin/utc" preserve="true" />
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';

/** Cómo viaja una fecha de calendario. */
export const CALENDAR_DATE_FORMAT = 'YYYY-MM-DD';
/** Cómo viaja un mes. */
export const CALENDAR_MONTH_FORMAT = 'YYYY-MM';
/** Cómo viaja una hora del día (de 24 horas, aunque en pantalla se vea con a.m. y p.m.). */
export const TIME_OF_DAY_FORMAT = 'HH:mm';
/** Cómo viaja un instante: en UTC, con la Z al final. */
export const INSTANT_FORMAT = 'YYYY-MM-DDTHH:mm:ss[Z]';
/** De cuánto en cuánto van los minutos en la fecha con hora y en la hora: de uno en uno (MUI X trae de 5 en 5). */
export const DEFAULT_MINUTES_STEP = 1;
/** Un minuto. */
export const MILLISECONDS_PER_MINUTE = 60_000;

// una hora del día no tiene fecha, pero el selector de MUI X trabaja con fechas: se le pega a un día cualquiera sin cambio
// de horario de verano en ningún país
const TIME_OF_DAY_REFERENCE_DATE = '2000-01-03';
const CALENDAR_MONTH_PATTERN = /^\d{4}-\d{2}$/;
const TIME_OF_DAY_PATTERN = /^\d{2}:\d{2}$/;

// cómo se ve cada campo en pantalla según el idioma; el que no está aquí sale como el español (como DateInput desde antes)
const DISPLAY_FORMATS_BY_LANGUAGE = Object.freeze({
    es: {date: 'DD/MM/YYYY', month: 'MMMM YYYY'},
    en: {date: 'MM/DD/YYYY', month: 'MMMM YYYY'},
});
// la hora en pantalla según el hourCycle del proveedor: 15:10 o 03:10 p. m.
const TIME_DISPLAY_FORMATS = Object.freeze({h23: 'HH:mm', h12: 'hh:mm a'});
// lo que dice el mes de un campo vacío cuando va en número
const NUMBER_MONTH_PLACEHOLDER = 'MM';

/**
 * Lo que dice el mes de un campo vacío. Con letras, lo mismo que pide su formato: «DD/MMM/AAAA» si el campo enseña
 * 16/jul/2029. MUI X escribe cuatro letras para todo mes en letras, aunque el formato pida tres.
 *
 * @param {{contentType: string, format: string}} section la parte del mes, como la da MUI X (contentType: letter o digit)
 * @returns {string}
 */
export function monthPlaceholderOf({contentType, format}) {
    return contentType === 'letter' ? format : NUMBER_MONTH_PLACEHOLDER;
}

/**
 * dayjs con las zonas horarias puestas (sus complementos utc y timezone). Los campos de fecha con hora la usan por dentro
 * para pintar un instante en otra zona; el proyecto la pide cuando arma un instante a mano:
 *   zonedDayjs().tz('2026-11-23 18:00', 'America/Mexico_City').utc().format(INSTANT_FORMAT)  // '2026-11-24T00:00:00Z'
 * OJO: los complementos se ponen al llamarla y no al importar este archivo. Calcita se declara sin efectos al importar
 * (sideEffects: false), y un import que solo sirve por su efecto se lo puede saltar el empaquetador de quien instala
 * Calcita. Por eso se llama zonedDayjs() cada vez, en vez de confiar en que dayjs ya los trae puestos.
 *
 * @returns {typeof dayjs}
 */
export function zonedDayjs() {
    // extend no repite: cada complemento se instala una sola vez
    dayjs.extend(utc);
    dayjs.extend(timezone);
    return dayjs;
}

/**
 * Cómo se ven en pantalla los cuatro campos.
 *
 * @param {string} language el del proveedor más cercano
 * @param {'h23'|'h12'} [hourCycle] el del proveedor; por omisión de 24 horas
 * @returns {{date: string, month: string, time: string, dateTime: string, ampm: boolean}}
 */
export function displayFormatsOf(language, hourCycle = 'h23') {
    const formats = DISPLAY_FORMATS_BY_LANGUAGE[language] ?? DISPLAY_FORMATS_BY_LANGUAGE.es;
    const time = TIME_DISPLAY_FORMATS[hourCycle] ?? TIME_DISPLAY_FORMATS.h23;
    return {...formats, time, dateTime: `${formats.date} ${time}`, ampm: hourCycle === 'h12'};
}

/**
 * El nombre de la zona horaria como lo dice una persona («Hora estándar central», «Pacific Time»), para rotular la fecha
 * con hora. Si el navegador no sabe nombrarla, la zona tal cual (America/Mexico_City).
 *
 * @param {string} timeZone la zona IANA del proveedor
 * @param {string} intlLocale es-MX, en-US…
 * @param {Date} [at] el momento que se nombra (en las zonas con horario de verano el nombre puede cambiar)
 * @returns {string}
 */
export function timeZoneNameOf(timeZone, intlLocale, at = new Date()) {
    try {
        const name = new Intl.DateTimeFormat(intlLocale, {timeZone, timeZoneName: 'longGeneric'})
            .formatToParts(at)
            .find((part) => part.type === 'timeZoneName')?.value;
        return name ? name.charAt(0).toLocaleUpperCase(intlLocale) + name.slice(1) : timeZone;
    } catch {
        return timeZone;
    }
}

/**
 * Un instante como lo quiere el selector, en la zona en que se pinta; null si está vacío o no se entiende.
 *
 * @param {string|null|undefined} instantText '2026-11-01T18:30:00Z' o con su desfase ('…-06:00')
 * @param {string} timeZone la zona en que se pinta
 * @returns {import('dayjs').Dayjs|null}
 */
export function pickerInstantOf(instantText, timeZone) {
    // OJO: las zonas se ponen ANTES de ver si está vacío. El selector con timezone las pide al pintarse aunque no tenga
    // valor («Missing UTC plugin»): un «Posponer hasta…» vacío tumbaba la pantalla
    const zoned = zonedDayjs();
    if (!instantText) {
        return null;
    }
    const instant = zoned.utc(instantText);
    return instant.isValid() ? instant.tz(timeZone) : null;
}

/**
 * Lo que eligió la persona como instante en UTC; '' si está vacío o a medias.
 *
 * @param {import('dayjs').Dayjs|null} pickedValue
 * @returns {string}
 */
export function instantTextOf(pickedValue) {
    return pickedValue?.isValid() ? pickedValue.utc().format(INSTANT_FORMAT) : '';
}

/**
 * El primer instante que se puede elegir cuando la regla es «al menos N minutos después de ahora» (publicar algo con
 * anticipación): este minuto, sin segundos, más N minutos. Sin segundos para que la regla no cambie entre que la persona
 * mira la hora y la elige.
 *
 * @param {number} minutes
 * @param {Date|number} [now]
 * @returns {string} el instante en UTC ('2026-11-02T18:35:00Z')
 */
export function earliestInstantFromNow(minutes, now = Date.now()) {
    const nowMilliseconds = now instanceof Date ? now.getTime() : now;
    const startOfMinute = Math.floor(nowMilliseconds / MILLISECONDS_PER_MINUTE) * MILLISECONDS_PER_MINUTE;
    return instantTextOf(zonedDayjs()(startOfMinute + minutes * MILLISECONDS_PER_MINUTE));
}

/**
 * Un instante más N minutos (el fin de algo que dura al menos N minutos desde su inicio). '' si el instante viene vacío
 * o no se entiende.
 *
 * @param {string|null|undefined} instantText
 * @param {number} minutes
 * @returns {string}
 */
export function instantPlusMinutes(instantText, minutes) {
    if (!instantText) {
        return '';
    }
    const instant = zonedDayjs()(instantText);
    return instant.isValid() ? instantTextOf(instant.add(minutes, 'minute')) : '';
}

/**
 * El más tarde de varios instantes (los vacíos no cuentan): el mínimo que de verdad aplica cuando hay más de una regla.
 *
 * @param {...(string|null|undefined)} instantTexts
 * @returns {string} '' si todos vienen vacíos
 */
export function latestInstantOf(...instantTexts) {
    const present = instantTexts.filter(Boolean);
    if (present.length === 0) {
        return '';
    }
    return present.reduce((latest, candidate) => (Date.parse(candidate) > Date.parse(latest) ? candidate : latest));
}

/**
 * Una hora del día 'HH:mm' como la quiere el selector; null si está vacía o no tiene esa forma.
 *
 * @param {string|null|undefined} timeText
 * @returns {import('dayjs').Dayjs|null}
 */
export function pickerTimeOf(timeText) {
    if (!timeText || !TIME_OF_DAY_PATTERN.test(timeText)) {
        return null;
    }
    const time = dayjs(`${TIME_OF_DAY_REFERENCE_DATE}T${timeText}`);
    return time.isValid() ? time : null;
}

/**
 * Lo que eligió la persona como 'HH:mm'; '' si está vacío o a medias.
 *
 * @param {import('dayjs').Dayjs|null} pickedValue
 * @returns {string}
 */
export function timeTextOf(pickedValue) {
    return pickedValue?.isValid() ? pickedValue.format(TIME_OF_DAY_FORMAT) : '';
}

/**
 * Un mes 'AAAA-MM' como lo quiere el selector (su día 1); null si está vacío o no tiene esa forma.
 *
 * @param {string|null|undefined} monthText
 * @returns {import('dayjs').Dayjs|null}
 */
export function pickerMonthOf(monthText) {
    if (!monthText || !CALENDAR_MONTH_PATTERN.test(monthText)) {
        return null;
    }
    // dayjs lee 'AAAA-MM-DD' como día local (new Date lo tomaría en UTC y lo movería de día)
    const month = dayjs(`${monthText}-01`);
    return month.isValid() ? month : null;
}

/**
 * Lo que eligió la persona como 'AAAA-MM'; '' si está vacío o a medias.
 *
 * @param {import('dayjs').Dayjs|null} pickedValue
 * @returns {string}
 */
export function monthTextOf(pickedValue) {
    return pickedValue?.isValid() ? pickedValue.format(CALENDAR_MONTH_FORMAT) : '';
}
