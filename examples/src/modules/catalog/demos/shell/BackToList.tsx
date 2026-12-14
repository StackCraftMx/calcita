// Regresar a la lista como estaba. Si la persona filtró los pedidos, abrió uno y luego pica «Regresar», vuelve a SU lista
// filtrada, no a la lista vacía. Son dos piezas, una en cada pantalla, unidas por la misma llave.
import {BACK_BUTTON_MODE, BackButton, useRememberListUrl} from '@stackcraftmx/calcita';
import {ServerTable, textColumn} from '@stackcraftmx/calcita/table';

// la llave que une la lista con su detalle
const ORDERS_LIST_KEY = 'orders';
const COLUMNS = [textColumn({field: 'number', label: 'Pedido'})];

type OrdersAnswer = {rows: Array<{id: number, number: string}>, total: number};

// 1. En la LISTA con ServerTable: la tabla anota su dirección (búsqueda, filtros, orden, página y vista) cada que cambia
export const OrdersList = ({fetchOrdersPage}: {fetchOrdersPage: () => Promise<OrdersAnswer>}) => (
    <ServerTable prefix="orders" listKey={ORDERS_LIST_KEY} queryKey="orders" fetchPage={fetchOrdersPage} columns={COLUMNS} />
);

// 1b. En una lista que NO es ServerTable (sus filtros los mueve el router): el hook anota su dirección cada que cambia
export const PlainListMemory = () => {
    useRememberListUrl(ORDERS_LIST_KEY);
    return null;
};

// 2. En el DETALLE: el botón que regresa. Por omisión, por el historial del navegador; si no hay historial (llegó por una
// liga), a lo que anotó la lista y, si nada, a fallbackTo, la lista sin filtros
export const OrderDetailBack = () => <BackButton listKey={ORDERS_LIST_KEY} fallbackTo="/orders" label="Regresar a los pedidos" />;

// 3. O como LIGA: se abre en otra pestaña, se copia su dirección y el lector de pantalla la anuncia como enlace. Lleva a lo
// que anotó la lista (o a fallbackTo) y su texto dice a dónde. Para toda la app, una vez en el tema:
//    components: {CalcitaBackButton: {defaultProps: {mode: BACK_BUTTON_MODE.link}}}
export const OrderDetailBackLink = () => (
    <BackButton mode={BACK_BUTTON_MODE.link} listKey={ORDERS_LIST_KEY} fallbackTo="/orders" label="Regresar a los pedidos" />
);
