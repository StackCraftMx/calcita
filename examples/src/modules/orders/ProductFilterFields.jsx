// La categoría y el producto en el cajón de búsqueda de Pedidos: una CASCADA. La categoría acota la lista de productos; al
// cambiarla, el producto de antes ya no es de esa categoría y se limpia SIN darlo por tocado (setValue con
// {touched: false}). Así su aviso («escoja un producto de esa categoría») no sale en rojo por algo que la persona no hizo:
// sale cuando ella escoge o borra el producto, o al picar «Buscar». Los dos son campos propios del cajón (kind custom):
// reciben su valor, todo el borrador y setValue.
import {CatalogInput, SelectInput} from '@stackcraftmx/calcita';

// «Todas»: no es una categoría y viaja como '' (sin filtro)
const ALL_CATEGORIES = 'all';

/**
 * @param {object} props lo que el cajón le da a render (value, setValue, keys, errors), las categorías ya traducidas, la
 *     llave del producto que cuelga de ella y sus textos
 */
export const ProductCategoryField = ({label, allLabel, categories, productKey, value, setValue, keys: [categoryKey], errors}) => (
    <SelectInput label={label} value={value || ALL_CATEGORIES} options={[{value: ALL_CATEGORIES, label: allLabel}, ...categories]}
                 error={errors[categoryKey]}
                 onChange={(chosen) => {
                     // el producto de antes no es de la categoría nueva: se limpia sin darlo por tocado
                     setValue(productKey, '', {touched: false});
                     setValue(categoryKey, chosen === ALL_CATEGORIES ? '' : chosen);
                 }} />
);

/**
 * @param {object} props lo que el cajón le da a render (value, onChange, values, keys, errors), los productos de la tienda,
 *     la llave de la categoría de la que cuelga y su texto
 */
export const ProductField = ({label, products, isLoading, categoryKey, value, onChange, values, keys: [productKey], errors}) => {
    const category = values[categoryKey];
    // con categoría, solo los suyos; con «Todas», todos
    const options = products
        .filter((product) => !category || product.category === category)
        .map((product) => ({code: product.name, label: product.name}));

    // el producto viaja con su nombre (es su clave): se pinta solo el nombre, sin «(clave)»
    return (
        <CatalogInput label={label} value={value ?? ''} onChange={onChange} options={options} formatLabel={(product) => product.label}
                      loading={isLoading} error={errors[productKey]} />
    );
};
