// La última URL de una lista (con sus filtros, orden, pestaña y página), para que el detalle sepa a dónde regresar.
//
// La usa BackButton: como liga, es a dónde lleva; por el historial (navigate(-1)), es el RESPALDO para cuando no hay
// historial (el detalle se abrió en una pestaña nueva, se recargó, o se llegó después de iniciar sesión).
//
// Quién la anota:
//   - ServerTable con `listKey`: la tabla misma, cada que cambia su búsqueda, sus filtros, su orden, su página o su vista.
//     OJO: es la única que ve esos cambios. nuqs los escribe en la dirección SIN avisarle al router, así que
//     useLocation() nunca los ve;
//   - useRememberListUrl: para las listas que no son ServerTable, donde lo que cambia la dirección es el router.
//
// Por qué sessionStorage y no localStorage: es de esta pestaña y se borra al cerrarla. La URL de una lista no trae
// datos personales, pero no tiene por qué sobrevivir en una máquina compartida.
//
// Funciones puras y un hook, no renderizan: function (regla de la casa).
import {useEffect} from 'react';
import {useToolkitNavigation} from '@/toolkit/toolkitContext.js';

import {safeInternalPath} from '@/navigation.js';

const STORAGE_KEY_PREFIX = 'calcita:lastListUrl:';

/**
 * Anota la URL de una lista.
 *
 * @param {string} listKey p. ej. 'upload-control'
 * @param {string} listUrl pathname + search, SIN el prefijo de la app (basename): así la regresa el router y así la
 *     recibe una liga (`to`), que le pone el prefijo
 */
export function rememberListUrl(listKey, listUrl) {
    const safeListUrl = safeInternalPath(listUrl);
    if (!safeListUrl) {
        return;
    }
    try {
        window.sessionStorage?.setItem(`${STORAGE_KEY_PREFIX}${listKey}`, safeListUrl);
    } catch {
        // almacenamiento bloqueado o ventana privada: sin respaldo, BackButton usa fallbackTo
    }
}

/**
 * La última URL anotada de una lista, ya validada como ruta interna; null si no hay.
 *
 * @param {string} listKey
 * @returns {string|null}
 */
export function recallListUrl(listKey) {
    try {
        return safeInternalPath(window.sessionStorage?.getItem(`${STORAGE_KEY_PREFIX}${listKey}`));
    } catch {
        return null;
    }
}

/**
 * Se monta en la página de una lista que NO es ServerTable (sus filtros los mueve el router): anota la URL con la que se
 * está viendo cada que el router la cambia. Con ServerTable va `listKey` en la tabla: este hook no ve lo que la tabla
 * escribe en la dirección.
 *
 * OJO: se anota al CAMBIAR y no al salir. Al desmontar, la dirección ya es la de la página que sigue; y una anotación al
 * salir taparía la que dejó la tabla (con la búsqueda que el router no ve) cuando una pantalla trae las dos.
 *
 * @param {string} listKey
 */
export function useRememberListUrl(listKey) {
    const {useLocation} = useToolkitNavigation();
    const {pathname, search} = useLocation();

    useEffect(() => {
        rememberListUrl(listKey, `${pathname}${search}`);
    }, [listKey, pathname, search]);
}
