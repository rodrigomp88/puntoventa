import { useState } from "react";
import { FaChevronDown, FaFilter, FaTimes } from "react-icons/fa";

const ProductFilters = ({
  searchTerm,
  setSearchTerm,
  onClearFilters,
  isLoading,
}) => {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
      <button
        onClick={() => setIsFiltersOpen(!isFiltersOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-b border-slate-200 dark:border-slate-700 focus:outline-none transition-colors"
      >
        <div className="flex items-center">
          <FaFilter className="mr-2 text-slate-500 dark:text-slate-400" />
          <h3 className="text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Filtros de Búsqueda y Visualización
          </h3>
        </div>
        <FaChevronDown
          className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
            isFiltersOpen ? "transform rotate-180" : ""
          }`}
        />
      </button>

      {isFiltersOpen && (
        <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-900/50 space-y-6">
          <input
            type="search"
            placeholder="Buscar por nombre, descripción o categoría..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-form w-full"
            disabled={isLoading}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Visibilidad en E-commerce
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Presencia en Menú Rápido
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center pt-4 border-t border-slate-200 dark:border-slate-700">
            <label className="flex items-center space-x-3 cursor-pointer"></label>
            <div className="flex justify-start md:justify-end">
              <button
                onClick={onClearFilters}
                className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors py-2 px-4 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <FaTimes />
                Limpiar Filtros
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductFilters;
