// Ejemplo de descargas y del reporte en Excel.
//
// Lo que se ve aquí:
//   - DownloadMenu: «Descargar ▾» con Excel, CSV y JSON (un tipo propio de la app: APP_FILE_TYPES); cada formato pasa por su
//     confirmación y el archivo va al panel;
//   - el reporte (reportSheetOf, reportWorkbookOf, reportCsvOf): la misma hoja se pinta aquí y se descarga, entre los dos
//     meses que se eligen con MonthInput (el servidor filtra; viajan 'AAAA-MM');
//   - el panel de descargas (DownloadManager, montado en AppShell) con startDownload: una descarga lenta que se puede
//     cancelar, un lote de varios meses que cuenta como una sola descarga y dice en qué mes va (onLabelChange), y una que
//     falla con el motivo del servidor.
//
// Lo renderiza la app: arrow (regla de la casa).
import {useEffect, useMemo, useState} from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import {
    ConfirmDialog, DownloadMenu, PageHeading, SectionCard, formatMonthName, formatNumber, formatPercent, materialBackgroundOf, startDownload,
    useConfirmAction, useToolkitTranslation,
} from '@stackcraftmx/calcita';
import {MonthInput} from '@stackcraftmx/calcita/date-pickers';
import {SHEET_ROW_KIND, VALUE_FORMAT} from '@stackcraftmx/calcita/excel';
import {Money} from '@stackcraftmx/calcita/money';

import {monthlyReportSheetOf} from '@/modules/reports/monthlyReport.js';
import {downloadOrdersLogByMonth} from '@/modules/reports/ordersLogByMonth.js';
import {REPORT_FORMATS, reportFileOf} from '@/modules/reports/reportFiles.js';
import {downloadOrdersLog, downloadOrdersLogOfMonth, downloadUnavailableFile, getMonthlyReport} from '@/modules/reports/reportsApi.js';

// el estado de cuenta sería un PDF: el panel pinta el ícono de ese tipo de archivo
const STATEMENT_FORMAT = 'pdf';

// la columna Concepto se queda fija al deslizar la tabla de lado (en el teléfono), como en el Resumen del Excel. OJO: tiene
// que tapar lo que pasa por debajo; con fondo transparente se ven pasar las cifras de las otras columnas. Con tarjetas de
// vidrio lleva el material grueso (el mismo desenfoque, casi opaco); sin vidrio, el papel sólido
const fixedConceptCellSxOf = (theme) => ({
    position: 'sticky', left: 0, zIndex: 1, borderRight: 1, borderRightColor: 'divider',
    ...(theme.toolkit?.glass?.surfaces ? materialBackgroundOf(theme, {thick: true}) : {bgcolor: 'background.paper'}),
});
// el gris de los renglones de sección va como sombra de adentro: se pinta ENCIMA del fondo de la celda (el material o el
// papel) sin quitárselo, así la celda fija sigue tapando lo de abajo
const sectionShadeSxOf = (theme) => ({boxShadow: `inset 0 0 0 100vmax ${(theme.vars ?? theme).palette.action.hover}`});

/**
 * Una cifra de la hoja como se lee en pantalla; null es «no aplica» y se escribe con raya, nunca con 0.
 *
 * @param {number|string|null} value
 * @param {string} format uno de VALUE_FORMAT
 * @returns {string}
 */
function figureTextOf(value, format) {
    if (value === null || value === undefined) {
        return '—';
    }
    if (format === VALUE_FORMAT.money) {
        return Money.fromString(value).format();
    }
    if (format === VALUE_FORMAT.percent) {
        return formatPercent(value);
    }
    return formatNumber(value);
}

export const ReportsPage = () => {
    const {t} = useToolkitTranslation('reports');
    const [metrics, setMetrics] = useState(null);
    const [loadError, setLoadError] = useState(null);
    // '' = sin límite de ese lado: al abrir, todos los meses con pedidos
    const [months, setMonths] = useState({from: '', to: ''});

    // al cambiar un mes se vuelve a pedir; mientras llega se queda la hoja de antes (sin brincar a la ruedita)
    useEffect(() => {
        const abortController = new AbortController();
        getMonthlyReport({fromMonth: months.from, toMonth: months.to}, abortController.signal)
            .then(setMetrics)
            .catch((error) => {
                if (!abortController.signal.aborted) {
                    setLoadError(error);
                }
            });
        return () => abortController.abort();
    }, [months.from, months.to]);

    // la hoja se vuelve a armar al cambiar de idioma (t cambia con él): los títulos y los meses van en el idioma activo
    const sheet = useMemo(() => (metrics ? monthlyReportSheetOf(metrics, t) : null), [metrics, t]);

    const excelTexts = {
        title: t('excel.title'), subtitle: t('excel.subtitle'), summarySheetName: t('excel.summarySheet'), dataSheetName: t('excel.dataSheet'),
    };

    // OJO: run no regresa la promesa de startDownload a propósito. Si la regresara, el diálogo se quedaría ocupado hasta
    // que termine la descarga; así se cierra al confirmar y el avance se ve en el panel
    const ordersLog = useConfirmAction({
        run: () => {
            startDownload({
                label: t('panel.logLabel'),
                format: REPORT_FORMATS.csv,
                request: (transferOptions) => downloadOrdersLog(transferOptions, t('panel.logFileName')),
            });
        },
    });
    // los meses que se ven en el reporte (los que eligió arriba), uno por petición; el panel lo enseña como una sola descarga
    const logByMonth = useConfirmAction({
        run: () => {
            startDownload({
                label: t('panel.byMonthLabel'),
                format: REPORT_FORMATS.csv,
                request: (transferOptions) => downloadOrdersLogByMonth({
                    months: metrics.months.map(({month}) => month),
                    downloadMonth: downloadOrdersLogOfMonth,
                    labelOf: (month, position, total) => {
                        const [year, monthNumber] = month.split('-').map(Number);
                        return t('panel.byMonthProgress', {position, total, month: formatMonthName(year, monthNumber)});
                    },
                    fileName: t('panel.byMonthFileName'),
                }, transferOptions),
            });
        },
    });
    const unavailableFile = useConfirmAction({
        run: () => {
            startDownload({label: t('panel.unavailableLabel'), format: STATEMENT_FORMAT, request: downloadUnavailableFile});
        },
    });

    if (loadError) {
        return <Alert severity="error" role="alert">{loadError.message}</Alert>;
    }

    const downloadMenu = (
        <DownloadMenu
            formats={Object.values(REPORT_FORMATS)}
            label={t('download.label')}
            downloadLabel={t('download.panelLabel')}
            disabled={!sheet}
            download={(format) => reportFileOf(sheet, format, excelTexts)}
            confirmation={(format) => ({
                title: t('download.confirmTitle', {format: t(`common:download.formats.${format}.label`)}),
                description: t(`download.confirmDescription.${format}`),
            })}
        />
    );

    return (
        <>
            <PageHeading title={t('page.title')} description={t('page.subtitle')} actions={downloadMenu} />
            <Stack spacing={2}>
                <SectionCard title={t('excel.title')}>
                    {/* «desde» no pasa de «hasta» y los dos se quedan en los meses que tienen pedidos */}
                    <Stack direction={{xs: 'column', sm: 'row'}} spacing={2} sx={{mb: 1, maxWidth: 560}}>
                        <MonthInput label={t('filters.fromMonth')} value={months.from} onChange={(from) => setMonths((current) => ({...current, from}))}
                                    minMonth={metrics?.first_month} maxMonth={months.to || metrics?.last_month} />
                        <MonthInput label={t('filters.toMonth')} value={months.to} onChange={(to) => setMonths((current) => ({...current, to}))}
                                    minMonth={months.from || metrics?.first_month} maxMonth={metrics?.last_month} />
                    </Stack>
                    {sheet ? (
                        // la tabla se desliza de lado en el teléfono: con tabIndex se alcanza con Tab y se desliza con las
                        // flechas (sin él, con el teclado no se veían las columnas de la derecha; axe:
                        // scrollable-region-focusable). role region y su nombre: el lector dice qué es al llegar
                        <TableContainer tabIndex={0} role="region" aria-label={t('page.title')}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        {sheet.header.map((title, position) => (
                                            <TableCell key={title} align={position < 2 ? 'left' : 'right'}
                                                       sx={[{fontWeight: 700, whiteSpace: 'nowrap'}, position === 0 && fixedConceptCellSxOf]}>
                                                {title}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {sheet.rows.map((row) => (row.kind === SHEET_ROW_KIND.section ? (
                                        // la sección en la celda fija y el resto del renglón en otra: así su nombre no se va al deslizar
                                        <TableRow key={row.label}>
                                            <TableCell sx={[fixedConceptCellSxOf, sectionShadeSxOf, {fontWeight: 700, whiteSpace: 'nowrap'}]}>
                                                {row.label}
                                            </TableCell>
                                            <TableCell colSpan={sheet.header.length - 1} sx={sectionShadeSxOf} />
                                        </TableRow>
                                    ) : (
                                        <TableRow key={row.label}>
                                            <TableCell sx={[fixedConceptCellSxOf, {pl: 3, whiteSpace: 'nowrap'}]}>{row.label}</TableCell>
                                            <TableCell sx={{color: 'text.secondary'}}>{row.howLabel}</TableCell>
                                            {row.values.map((value, position) => (
                                                <TableCell key={sheet.periods[position]} align="right"
                                                           sx={{whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>
                                                    {figureTextOf(value, row.format)}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    )))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    ) : (
                        <Box role="status" sx={{display: 'grid', placeItems: 'center', py: 6}}>
                            <CircularProgress aria-label={t('page.loading')} />
                        </Box>
                    )}
                </SectionCard>

                <SectionCard title={t('panel.title')}>
                    <Typography variant="body2" color="textSecondary" sx={{mb: 2}}>{t('panel.text')}</Typography>
                    <Stack direction={{xs: 'column', sm: 'row'}} spacing={1.5}>
                        <Button variant="outlined" onClick={() => ordersLog.open({})}>{t('panel.log')}</Button>
                        <Button variant="outlined" disabled={!metrics?.months.length} onClick={() => logByMonth.open({})}>{t('panel.byMonth')}</Button>
                        <Button variant="outlined" color="error" onClick={() => unavailableFile.open({})}>{t('panel.unavailable')}</Button>
                    </Stack>
                </SectionCard>
            </Stack>

            <ConfirmDialog {...ordersLog.dialogProps} title={t('panel.logTitle')} description={t('panel.logDescription')}
                           confirmLabel={t('panel.confirm')} />
            <ConfirmDialog {...logByMonth.dialogProps} title={t('panel.byMonthTitle')} description={t('panel.byMonthDescription')}
                           confirmLabel={t('panel.confirm')} />
            <ConfirmDialog {...unavailableFile.dialogProps} title={t('panel.unavailableTitle')} description={t('panel.unavailableDescription')}
                           confirmLabel={t('panel.confirm')} />
        </>
    );
};
