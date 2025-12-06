import ProductItem from "./ProductItem";

function ProductList({
  currentProducts = [],
  totalItems,
  searchTerm = "",
  handleEditProduct,
  handleOpenDetailModal,
}) {
  return (
    <div className="bg-slate-50 dark:bg-slate-900/50 md:bg-transparent dark:md:bg-transparent p-2 md:p-0 rounded-lg">
      <div className="bg-white dark:bg-slate-800 md:shadow-md md:rounded-lg md:border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center">
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2 md:mb-0">
            Lista de Productos
          </h3>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full">
            {totalItems}{" "}
            {totalItems === 1 ? "producto encontrado" : "productos encontrados"}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full table-responsive-stack">
            <thead className="hidden md:table-header-group bg-slate-100 dark:bg-slate-700/60">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[40%]">
                  Producto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[30%]">
                  Categorías
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[15%]">
                  Precio
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[15%]">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group space-y-4 md:space-y-0">
              {currentProducts.length > 0 ? (
                currentProducts.map((product) => (
                  <ProductItem
                    key={product.id}
                    product={product}
                    handleEditProduct={handleEditProduct}
                    handleOpenDetailModal={handleOpenDetailModal}
                  />
                ))
              ) : (
                <tr className="block md:table-row">
                  <td
                    colSpan="4"
                    className="block md:table-cell text-center py-16 text-slate-500 dark:text-slate-400"
                  >
                    {totalItems === 0 && !searchTerm
                      ? "No hay productos creados."
                      : `No se encontraron productos que coincidan con los filtros y la búsqueda.`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ProductList;
