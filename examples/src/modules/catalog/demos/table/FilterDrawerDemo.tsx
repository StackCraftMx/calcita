// La búsqueda en cajón: un panel que sale de un lado con los campos que filtran una lista, para cuando ya no caben arriba
// de la tabla. Lo que se cambia adentro es un borrador: la lista no se mueve hasta «Buscar». Aquí sale de la izquierda y
// suelto, con el calendario del navegador; Pedidos usa el de la app (slots={{dateInput: DateInput}}). Conectado a
// ServerTable va con su botón «Filtros (N)» y sus chips. Lo que la pantalla exige (una moneda escogida, un plazo con tope) va
// en schema (yup) y validate: el aviso sale debajo del campo al cambiarlo o al picar «Buscar», y no deja buscar. La sucursal
// depende de la región (una cascada): al cambiar la región se limpia sin darla por tocada y no sale en rojo hasta «Buscar».
//
//
//   <ServerTable … filterDefaults={{...DEFAULTS, ...filterDrawerDefaultsOf(FIELDS)}} filterKinds={{...KINDS, ...filterDrawerKindsOf(FIELDS)}}
//                  chipConfig={buildChipConfig(filterDrawerChipsOf(FIELDS, {t}))} toolbarExtra={<ServerTableFilterDrawer fields={FIELDS} />} />
import {useState} from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import {CatalogInput, FILTER_DRAWER_ANCHOR, FILTER_FIELD_KIND, FilterDrawer, SelectInput, activeDrawerFilterCountOf} from '@stackcraftmx/calcita';
import {MonthInput} from '@stackcraftmx/calcita/date-pickers';
import * as Yup from 'yup';

// lo que el cajón le da a un campo propio: su valor, el borrador completo, sus llaves y lo que esté mal en cada una. Con
// {touched: false}, setValue escribe sin darlo por tocado (su aviso espera a «Buscar»)
type CustomFieldProps = {
    value: unknown, onChange: (next: unknown) => void, values: Record<string, unknown>,
    setValue: (key: string, value: unknown, options?: {touched?: boolean}) => void, keys: string[], errors: Record<string, string>,
};

// la cascada: cada región con sus sucursales
const REGIONS = [{value: 'north', label: 'Norte'}, {value: 'center', label: 'Centro'}, {value: 'south', label: 'Sur'}];
const BRANCHES_BY_REGION: Record<string, Array<{code: string, label: string}>> = {
    north: [{code: 'MTY', label: 'Monterrey'}, {code: 'SLT', label: 'Saltillo'}],
    center: [{code: 'CDMX', label: 'Ciudad de México'}, {code: 'PUE', label: 'Puebla'}],
    south: [{code: 'MID', label: 'Mérida'}, {code: 'OAX', label: 'Oaxaca'}],
};

// 1. Los campos, una vez: su tipo dice cómo se pinta y cómo viaja
const FIELDS = [
    // una cascada: al cambiar la región, la sucursal de antes ya no es de ahí y se limpia SIN darla por tocada
    // ({touched: false}); así «Escoja la sucursal» no sale en rojo por algo que la persona no hizo. «Buscar» sí lo dice
    {
        name: 'region', label: 'Región', kind: FILTER_FIELD_KIND.custom,
        render: ({value, setValue, errors}: CustomFieldProps) => (
            <SelectInput label="Región" value={String(value ?? '')} options={REGIONS} error={errors.region}
                         onChange={(region: string) => {
                             setValue('branch', '', {touched: false});
                             setValue('region', region);
                         }} />
        ),
    },
    {
        name: 'branch', label: 'Sucursal', kind: FILTER_FIELD_KIND.custom,
        render: ({value, onChange, values, errors}: CustomFieldProps) => (
            <CatalogInput label="Sucursal" value={String(value ?? '')} onChange={onChange} options={BRANCHES_BY_REGION[String(values.region)] ?? []}
                          error={errors.branch} />
        ),
    },
    {name: 'currency', label: 'Moneda', kind: FILTER_FIELD_KIND.select, options: [{value: 'MXN', label: 'Pesos'}, {value: 'USD', label: 'Dólares'}]},
    {name: 'channel', label: 'Canal', kind: FILTER_FIELD_KIND.checkboxes, options: [{value: 'store', label: 'Tienda'}, {value: 'web', label: 'En línea'}]},
    {name: 'term', label: 'Plazo', kind: FILTER_FIELD_KIND.numberRange, suffix: 'días'},
    // con topes: desde el 1 de enero y nunca después de hoy; cada extremo acota al otro
    {name: 'paid', label: 'Fecha de pago', kind: FILTER_FIELD_KIND.dateRange, minDate: '2026-01-01', disableFuture: true},
    {name: 'discount', label: 'Descuento', kind: FILTER_FIELD_KIND.comparison, suffix: '%', decimals: 1},
    {name: 'amount', label: 'Monto', kind: FILTER_FIELD_KIND.comparison, prefix: '$'},
    // un rango propio: dos meses en sus dos llaves; isBackwards dice cuándo está al revés y entonces no deja buscar
    {
        name: 'period', label: 'Periodo', kind: FILTER_FIELD_KIND.custom, keys: {from: 'period_from', to: 'period_to'},
        isBackwards: (from: string, to: string) => to < from,
        render: ({values, setValue, keys: [fromKey, toKey], errors}: CustomFieldProps) => (
            <Stack spacing={1}>
                <MonthInput label="Periodo desde" value={String(values[fromKey] ?? '')} onChange={(month: string) => setValue(fromKey, month)} helperText="" />
                <MonthInput label="Periodo hasta" value={String(values[toKey] ?? '')} onChange={(month: string) => setValue(toKey, month)} error={errors[toKey]} />
            </Stack>
        ),
    },
];

// 2. Lo que la pantalla exige, con las llaves de los filtros: la región, su sucursal y la moneda con yup (los montos se
// comparan en una sola) y el tope del plazo con una función (el «hasta» de un rango es term_max)
const SCHEMA = Yup.object({
    region: Yup.string().required('Escoja la región'),
    branch: Yup.string().required('Escoja la sucursal'),
    currency: Yup.string().required('Escoja la moneda: los montos se comparan en una sola'),
});
const validate = (values: Record<string, unknown>) => (Number(values.term_max) > 360 ? {term_max: 'El plazo llega hasta 360 días'} : {});

const FilterDrawerDemo = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [filters, setFilters] = useState<Record<string, unknown>>({region: 'north', branch: 'MTY', currency: 'MXN'});
    const activeCount = activeDrawerFilterCountOf(FIELDS, filters);

    return (
        <Stack spacing={1.5} sx={{alignItems: 'flex-start'}}>
            {/* 3. El botón dice cuántos hay puestos */}
            <Button variant={activeCount > 0 ? 'contained' : 'outlined'} startIcon={<TuneRoundedIcon />} onClick={() => setIsOpen(true)}>
                {activeCount > 0 ? `Filtros (${activeCount})` : 'Filtros'}
            </Button>
            {/* 4. El cajón: de qué lado sale, su ancho y su título; con stackPairsBelow, más angosto que eso cada par va uno
                arriba del otro (aquí siempre: mide 360). «Buscar» manda todos juntos, si la pantalla no dice que falta algo */}
            <FilterDrawer open={isOpen} onClose={() => setIsOpen(false)} fields={FIELDS} values={filters} onApply={setFilters}
                          anchor={FILTER_DRAWER_ANCHOR.left} width={360} stackPairsBelow={400} title="Buscar operaciones"
                          schema={SCHEMA} validate={validate} />
            {/* 5. Lo que viaja: el total va como operador:cantidad ('gte:500'), los rangos en dos */}
            <Typography variant="body2" color="textSecondary" sx={{overflowWrap: 'anywhere'}}>Viaja: {JSON.stringify(filters)}</Typography>
        </Stack>
    );
};

export default FilterDrawerDemo;
