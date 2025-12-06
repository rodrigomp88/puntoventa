import MenuItem from "./MenuItem";

function MenuList({
  menus = [],
  searchTerm = "",
  handleEditMenu,
  currentPage,
  itemsPerPage,
  totalItems,
}) {
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = Math.max(indexOfLastItem - itemsPerPage, 0);
  const currentItems = menus.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <>
      <div className="overflow-x-auto shadow rounded-lg border border-gray-200 dark:border-gray-700 p-2 md:p-0 md:border-0 md:shadow-none md:rounded-none">
        <table className="min-w-full table-responsive-stack md:bg-white md:dark:bg-gray-800">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-16">
                Img
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Nombre
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Descripción
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Precio
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="md:bg-white md:dark:bg-gray-800 md:divide-y md:divide-gray-200 md:dark:divide-gray-700">
            {currentItems.length > 0 ? (
              currentItems.map((menu) => (
                <MenuItem
                  key={menu.id}
                  menu={menu}
                  handleEditMenu={handleEditMenu}
                />
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="text-center py-4 text-gray-500 dark:text-gray-400 block md:table-cell"
                >
                  {totalItems === 0 && !searchTerm
                    ? "No hay ítems en el menú."
                    : `No se encontraron ítems que coincidan con "${searchTerm}".`}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default MenuList;
