// Los productos de la tienda con su categoría, para el cajón de búsqueda: los pide una vez al abrir la pantalla y avisa
// mientras llegan.
//
// Hook del módulo, no renderiza: function (regla de la casa).
import {useEffect, useState} from 'react';
import {toastProblem} from '@stackcraftmx/calcita';

import {getOrderProducts} from '@/modules/orders/ordersApi.js';

/**
 * @returns {{products: Array<{name: string, category: string}>, isLoading: boolean}}
 */
export function useOrderProducts() {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const abortController = new AbortController();
        getOrderProducts(abortController.signal)
            .then(setProducts)
            .catch((error) => {
                if (!abortController.signal.aborted) {
                    toastProblem(error);
                }
            })
            .finally(() => setIsLoading(false));
        return () => abortController.abort();
    }, []);

    return {products, isLoading};
}
