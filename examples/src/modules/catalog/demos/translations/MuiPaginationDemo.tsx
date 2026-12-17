// El paginador de MUI (TablePagination) suelto, debajo de unas tarjetas que no son una tabla: no se le pasa ninguna palabra y
// habla el idioma de la app («Filas por página:», «1–5 de 1,382» y el nombre de cada flecha para el lector de pantalla). Se las
// pone ToolkitProvider: cambie el idioma en el menú de la cuenta y el pie lo sigue.
import {useState} from 'react';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TablePagination, {tablePaginationClasses} from '@mui/material/TablePagination';
import Typography from '@mui/material/Typography';
import type {SxProps, Theme} from '@mui/material/styles';
import {useToolkitTranslation} from '@stackcraftmx/calcita';

// cuántos registros hay (como si los contara el servidor) y cuántos caben por página: las opciones de la lista para elegir
const TOTAL_RECORDS = 1382;
const PAGE_SIZE_OPTIONS = [5, 10, 25];
// en el teléfono, sin «Filas por página» ni su lista, como el pie de la tabla de Calcita: con las cuatro flechas el pie medía
// 476 px en 324 y se deslizaba por dentro, con las flechas fuera de la vista
const PHONE_PAGINATION_SX: SxProps<Theme> = {
    [`& .${tablePaginationClasses.selectLabel}`]: {display: {xs: 'none', sm: 'block'}},
    [`& .${tablePaginationClasses.input}`]: {display: {xs: 'none', sm: 'inline-flex'}},
};

const MuiPaginationDemo = () => {
    const {t} = useToolkitTranslation('catalog');
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);
    // los folios de la página que se ve (la última puede traer menos)
    const firstFolio = page * pageSize + 1;
    const folios = Array.from({length: Math.min(pageSize, TOTAL_RECORDS - page * pageSize)}, (_, index) => firstFolio + index);

    return (
        <Stack spacing={1}>
            <Stack component="ul" spacing={1} sx={{listStyle: 'none', m: 0, p: 0}}>
                {folios.map((folio) => (
                    <Paper key={folio} component="li" variant="outlined" sx={{px: 2, py: 1}}>
                        <Typography variant="body2">{t('translations.pagination.sample.record', {folio})}</Typography>
                    </Paper>
                ))}
            </Stack>
            {/* ninguna palabra: «Filas por página», «1–5 de 1,382» y las flechas salen del idioma de la app */}
            <TablePagination component="div" count={TOTAL_RECORDS} page={page} rowsPerPage={pageSize} rowsPerPageOptions={PAGE_SIZE_OPTIONS}
                             onPageChange={(_, nextPage) => setPage(nextPage)}
                             onRowsPerPageChange={(event) => {
                                 setPageSize(Number(event.target.value));
                                 setPage(0);
                             }}
                             showFirstButton showLastButton sx={PHONE_PAGINATION_SX} />
        </Stack>
    );
};

export default MuiPaginationDemo;
