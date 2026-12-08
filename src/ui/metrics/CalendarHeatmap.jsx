// Calendario de actividad: un cuadro por día, semanas en columnas (el de GitHub).
//
// Sirve para ver RITMO de un vistazo: qué días llegan cargas, si hubo semanas muertas, si la actividad crece. Las
// reglas de visualización:
//   - es MAGNITUD, así que va un solo tono de claro a oscuro (el del tono que se pida), en cuatro niveles más "sin
//     actividad". Nunca un arcoíris. Se arma con color-mix sobre el color del tema (su variable CSS si el tema las usa),
//     sin hexadecimales: en modo oscuro los mismos niveles se ven sobre su propia superficie;
//   - los niveles se cortan por CUARTILES de los días con actividad (heatmapScale.js), no por valores fijos;
//   - leyenda "Menos → Más", tooltip por día con el número exacto (el color solo nunca dice cuánto) y VISTA DE TABLA
//     (para lector de pantalla, para quien no distingue el tono y para copiar los números).
//
// Sin librería a propósito: el Heatmap de MUI X Charts es de la edición Pro, que pide licencia.
//
// Textos por props y del paquete, y fechas con los formatos del paquete.
//
// Se cambia desde el tema del proyecto, como las piezas de MUI: components.CalcitaCalendarHeatmap con defaultProps y
// styleOverrides de sus partes: header, toggle, tableArea, dateCell, valueCell, descriptionCell, gridArea, grid,
// monthLabel, week, dayLabel, cell, legend, legendLess, legendCell, legendMore.
//
// Genérico del paquete: function (regla de la casa).
import {useMemo, useState} from 'react';
import {useToolkitTranslation} from '@/toolkit/useToolkitTranslation.js';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import {useToolkitSettings} from '@/toolkit/toolkitContext.js';
import {useFormatters} from '@/toolkit/useFormatters.js';
import {HEATMAP_LEVELS, calendarRangeOf, calendarWeeksOf, levelOf, todayInZone} from '@/ui/metrics/heatmapScale.js';
import TableToggle, {CHART_VIEW} from '@/ui/metrics/TableToggle.jsx';
import {piecePart, usePieceProps, withPieceSlots} from '@/theme/themePieces.js';
import {warnUnknownProps} from '@/toolkit/unknownProps.js';

// el nombre de la pieza en el tema y sus partes (theme.components.CalcitaCalendarHeatmap)
const THEME_NAME = 'CalcitaCalendarHeatmap';
const HeatmapHeader = piecePart(THEME_NAME, 'Header', Stack);
const HeatmapToggle = piecePart(THEME_NAME, 'Toggle', Box);
const HeatmapTableArea = piecePart(THEME_NAME, 'TableArea', Box);
const HeatmapDateCell = piecePart(THEME_NAME, 'DateCell', TableCell);
const HeatmapValueCell = piecePart(THEME_NAME, 'ValueCell', TableCell);
const HeatmapDescriptionCell = piecePart(THEME_NAME, 'DescriptionCell', TableCell);
const HeatmapGridArea = piecePart(THEME_NAME, 'GridArea', Box);
const HeatmapGrid = piecePart(THEME_NAME, 'Grid', Box);
const HeatmapMonthLabel = piecePart(THEME_NAME, 'MonthLabel', Typography);
const HeatmapWeek = piecePart(THEME_NAME, 'Week', Box);
const HeatmapDayLabel = piecePart(THEME_NAME, 'DayLabel', Typography);
const HeatmapCell = piecePart(THEME_NAME, 'Cell', Box);
const HeatmapLegend = piecePart(THEME_NAME, 'Legend', Stack);
const HeatmapLegendLess = piecePart(THEME_NAME, 'LegendLess', Typography);
const HeatmapLegendCell = piecePart(THEME_NAME, 'LegendCell', Box);
const HeatmapLegendMore = piecePart(THEME_NAME, 'LegendMore', Typography);

// cuadros de 12 px en teléfono (el calendario se desliza) y de 16 px desde md, donde el panel ocupa todo el ancho
const CELL_PIXELS = {xs: 12, md: 16};
const GAP_PIXELS = 3;
// solo lunes, miércoles y viernes llevan rótulo: los siete encimados no se leen a 12 px
const LABELED_WEEKDAYS = new Set([1, 3, 5]);
// porcentaje del tono en cada nivel; el nivel 0 es el gris de "hover" del tema
const LEVEL_TONE_PERCENT = {1: 30, 2: 55, 3: 78, 4: 100};
// sin días: el calendario vacío (una lista fija para que no se vuelvan a contar las semanas en cada render)
const NO_DAYS = Object.freeze([]);

/**
 * Relleno de un nivel con los colores del tema.
 *
 * @param {object} theme tema de MUI (con o sin variables CSS)
 * @param {string} tone primary, info, success...
 * @param {number} level 0 a 4
 * @returns {string} color CSS
 */
function levelFill(theme, tone, level) {
    // un tema con variables CSS las trae en theme.vars; el tema por omisión de MUI, solo en theme.palette
    const {palette} = theme.vars ?? theme;
    if (level === 0) {
        return palette.action.hover;
    }
    return `color-mix(in srgb, ${palette[tone].main} ${LEVEL_TONE_PERCENT[level]}%, transparent)`;
}

/**
 * @param {object} props
 * @param {string} [props.startsOn] primer día del rango ("2025-09-16"), fecha de calendario; sin él, un año antes de endsOn
 * @param {string} [props.endsOn] último día del rango ("2026-09-15"); sin él, hoy en la zona del proveedor
 * @param {Array<{date: string, value: number, detail?: string}>} [props.days] solo los días con actividad; el resto vale
 *     0
 * @param {string} props.ariaLabel qué muestra el calendario, ya traducido
 * @param {string} props.valueLabel encabezado de la columna de valor en la tabla ("Registros leídos")
 * @param {(value: number) => string} [props.describeValue] el valor en palabras para el tooltip ("120 registros leídos");
 *     sin ella, solo el número
 * @param {import('react').ReactNode} [props.summary] renglón de resumen arriba del calendario
 * @param {string} [props.emptyLabel] qué decir si ningún día tiene actividad
 * @param {'primary'|'info'|'success'|'warning'|'error'} [props.tone]
 * @param {'chart'|'table'} [props.defaultView] cómo se ve al abrir (CHART_VIEW); por omisión dibujada
 * @param {(view: 'chart'|'table') => void} [props.onViewChange] la persona cambió a la tabla o a la gráfica
 * @param {object} [props.texts] los textos que cambian, con la forma de `common` en los textos del paquete
 * @param {import('@mui/material').SxProps<import('@mui/material').Theme>} [props.sx] los estilos de esta pantalla en la caja de afuera de la pieza
 */
function CalendarHeatmapContent(props) {
    // lo que el proyecto puso en su tema (components.CalcitaCalendarHeatmap.defaultProps) y encima lo que llega aquí
    const {startsOn, endsOn, days = NO_DAYS, ariaLabel, valueLabel, describeValue, summary, emptyLabel, tone = 'primary', texts, defaultView = CHART_VIEW.chart, onViewChange, sx, ...unknownProps} = usePieceProps(props, THEME_NAME);
    warnUnknownProps(THEME_NAME, unknownProps);
    const {t} = useToolkitTranslation('common', texts);
    const {formatDate, formatMonthShortName, formatNumber, formatWeekdayShortName} = useFormatters();
    const [asTable, setAsTable] = useState(defaultView === CHART_VIEW.table);
    const toggleView = () => {
        setAsTable(!asTable);
        onViewChange?.(asTable ? CHART_VIEW.chart : CHART_VIEW.table);
    };

    const {timeZone} = useToolkitSettings();
    const {weeks, monthMarks, thresholds} = useMemo(
        () => calendarWeeksOf({...calendarRangeOf({startsOn, endsOn, today: todayInZone(timeZone)}), days}),
        [startsOn, endsOn, days, timeZone]);
    // el valor en palabras del globo de cada día; sin la del proyecto, el número solo
    const describe = describeValue ?? formatNumber;
    const activeDays = days.filter((day) => day.value > 0);

    return (
        <Box sx={sx}>
            <HeatmapHeader direction="row" spacing={2} ownSx={{justifyContent: 'space-between', alignItems: 'center', mb: 1}}>
                <Typography variant="body2" color="textSecondary">
                    {activeDays.length ? summary : emptyLabel}
                </Typography>
                <HeatmapToggle ownSx={{flexShrink: 0}}>
                    <TableToggle asTable={asTable} onToggle={toggleView} texts={texts} />
                </HeatmapToggle>
            </HeatmapHeader>

            {asTable ? (
                <HeatmapTableArea ownSx={{maxHeight: 260, overflowY: 'auto'}}>
                    <Table size="small" aria-label={ariaLabel}>
                        <TableHead>
                            <TableRow>
                                <TableCell>{t('charts.day')}</TableCell>
                                <TableCell align="right">{valueLabel}</TableCell>
                                <TableCell />
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {[...activeDays].reverse().map((day) => (
                                <TableRow key={day.date}>
                                    <HeatmapDateCell ownSx={{whiteSpace: 'nowrap'}}>{formatDate(day.date)}</HeatmapDateCell>
                                    <HeatmapValueCell align="right" ownSx={{fontVariantNumeric: 'tabular-nums'}}>{formatNumber(day.value)}</HeatmapValueCell>
                                    <HeatmapDescriptionCell ownSx={{color: 'text.secondary'}}>{day.detail}</HeatmapDescriptionCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </HeatmapTableArea>
            ) : (
                // el calendario no se encoge: en pantallas angostas se desliza y arranca mostrando lo más reciente
                <HeatmapGridArea ownSx={{overflowX: 'auto', pb: 0.5}}
                     ref={(node) => {
                         if (node) {
                             node.scrollLeft = node.scrollWidth;
                         }
                     }}>
                    <HeatmapGrid role="img" aria-label={ariaLabel}
                         ownSx={{
                             display: 'inline-grid',
                             gridTemplateColumns: {
                                 xs: `auto repeat(${weeks.length}, ${CELL_PIXELS.xs}px)`,
                                 md: `auto repeat(${weeks.length}, ${CELL_PIXELS.md}px)`,
                             },
                             columnGap: `${GAP_PIXELS}px`,
                             rowGap: `${GAP_PIXELS}px`,
                             alignItems: 'center',
                         }}>
                        <Box />
                        {monthMarks.map((month, column) => (
                            <HeatmapMonthLabel key={`month-${column}`} variant="caption" color="textSecondary"
                                        ownSx={{fontSize: 10, lineHeight: 1, whiteSpace: 'nowrap', overflow: 'visible', width: CELL_PIXELS}}>
                                {month ? formatMonthShortName(month) : ''}
                            </HeatmapMonthLabel>
                        ))}
                        {[1, 2, 3, 4, 5, 6, 7].map((isoWeekday) => (
                            <HeatmapWeek key={`weekday-${isoWeekday}`} ownSx={{display: 'contents'}}>
                                <HeatmapDayLabel variant="caption" color="textSecondary"
                                            ownSx={{fontSize: 10, lineHeight: {xs: `${CELL_PIXELS.xs}px`, md: `${CELL_PIXELS.md}px`}, pr: 0.75}}>
                                    {LABELED_WEEKDAYS.has(isoWeekday) ? formatWeekdayShortName(isoWeekday) : ''}
                                </HeatmapDayLabel>
                                {weeks.map((week, column) => {
                                    const day = week[isoWeekday - 1];
                                    if (!day) {
                                        return <Box key={`outside-${column}-${isoWeekday}`} />;
                                    }
                                    const level = levelOf(day.value, thresholds);
                                    // describeChild: la ayuda es la descripción del cuadrito y no su nombre. Como nombre, MUI le
                                    // ponía aria-label a una caja sin rol, que la norma no permite (axe: aria-prohibited-attr,
                                    // 454 cuadritos). Para el lector de pantalla todo el mapa es una imagen con su nombre y los
                                    // números van en la vista de tabla (CHART_VIEW table)
                                    return (
                                        <Tooltip key={day.date} arrow disableInteractive describeChild
                                                 title={`${formatDate(day.date)}: ${describe(day.value)}${day.detail ? ` · ${day.detail}` : ''}`}>
                                            <HeatmapCell ownSx={(theme) => ({width: CELL_PIXELS, height: CELL_PIXELS, borderRadius: '3px', bgcolor: levelFill(theme, tone, level)})} />
                                        </Tooltip>
                                    );
                                })}
                            </HeatmapWeek>
                        ))}
                    </HeatmapGrid>
                </HeatmapGridArea>
            )}

            {!asTable && (
                <HeatmapLegend direction="row" spacing={0.5} ownSx={{alignItems: 'center', justifyContent: 'flex-end', mt: 1}} aria-hidden="true">
                    <HeatmapLegendLess variant="caption" color="textSecondary" ownSx={{mr: 0.5}}>{t('charts.less')}</HeatmapLegendLess>
                    {HEATMAP_LEVELS.map((level) => (
                        <HeatmapLegendCell key={level} ownSx={(theme) => ({width: CELL_PIXELS, height: CELL_PIXELS, borderRadius: '3px', bgcolor: levelFill(theme, tone, level)})} />
                    ))}
                    <HeatmapLegendMore variant="caption" color="textSecondary" ownSx={{ml: 0.5}}>{t('charts.more')}</HeatmapLegendMore>
                </HeatmapLegend>
            )}
        </Box>
    );
}

// lo que se exporta: la pieza con slots y slotProps para cambiar sus partes (themePieces.js)
const CalendarHeatmap = withPieceSlots(CalendarHeatmapContent, THEME_NAME);
export default CalendarHeatmap;
