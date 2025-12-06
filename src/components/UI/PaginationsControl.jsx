function PaginationControls({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  onItemsPerPageChange,
  totalItems,
  itemsPerPageOptions = [10, 25, 50, 100],
}) {
  const handleItemsPerPageSelect = (e) => {
    const value = e.target.value;
    if (value === "all") {
      onItemsPerPageChange(totalItems);
      if (currentPage !== 1) {
        onPageChange(1);
      }
    } else {
      onItemsPerPageChange(parseInt(value, 10));
    }
  };

  const canShowAllOption =
    totalItems > 0 && !itemsPerPageOptions.includes(totalItems);
  const showPaginationButtons =
    totalItems >
    Math.min(...itemsPerPageOptions.filter((opt) => typeof opt === "number"));
  const showItemsPerPageSelector =
    totalItems > 0 &&
    totalItems >
      Math.min(...itemsPerPageOptions.filter((opt) => typeof opt === "number"));

  return (
    <div className="mt-8 flex flex-wrap justify-center md:justify-between items-center gap-2 sm:gap-4 px-10">
      {showItemsPerPageSelector && (
        <div className="flex items-center space-x-1 order-2 sm:order-2">
          <label
            htmlFor="itemsPerPage"
            className="text-sm text-violet-700 dark:text-violet-300"
          >
            Mostrar:
          </label>
          <select
            id="itemsPerPage"
            value={
              itemsPerPage === totalItems && totalItems > 0
                ? "all"
                : itemsPerPage
            }
            onChange={handleItemsPerPageSelect}
            className="border border-violet-300 text-black dark:text-violet-300 dark:bg-violet-700 dark:border-violet-600 rounded-md shadow-sm py-1 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500"
            disabled={totalItems === 0}
          >
            {itemsPerPageOptions.map((option) => (
              <option
                key={option}
                value={option}
                disabled={
                  option > totalItems &&
                  totalItems > 0 &&
                  option !== itemsPerPage
                }
              >
                {option}
              </option>
            ))}
            {canShowAllOption && (
              <option value="all">Todos ({totalItems})</option>
            )}
          </select>
        </div>
      )}

      {showPaginationButtons && (
        <div className="flex items-center space-x-1 order-1 sm:order-2 py-3 md:py-0">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1 || totalPages === 0}
            className="px-3 py-1 rounded-md text-sm bg-violet-200 dark:bg-violet-600 hover:bg-violet-300 dark:hover:bg-violet-500 disabled:opacity-50"
          >
            Anterior
          </button>
          {totalPages > 0 && (
            <span className="text-sm text-violet-700 dark:text-violet-300">
              {currentPage} de {totalPages}
            </span>
          )}
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className="px-3 py-1 rounded-md text-sm bg-violet-200 dark:bg-violet-600 hover:bg-violet-300 dark:hover:bg-violet-500 disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}

export default PaginationControls;
