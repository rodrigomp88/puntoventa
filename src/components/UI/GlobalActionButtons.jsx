import { FaCashRegister, FaArrowTrendDown } from "react-icons/fa6";
import { FaPlus } from "react-icons/fa";

const GlobalActionButtons = ({
  onAddSaleClick,
  onAddExpenseClick,
  onAddProductClick,
}) => {
  return (
    <div className="fixed bottom-6 right-6 flex flex-col items-end space-y-3 z-30">
      <div className="flex flex-col items-center space-y-3">
        <button
          onClick={onAddProductClick}
          className="bg-sky-500 hover:bg-sky-600 border border-sky-600 text-white font-bold p-3 rounded-full shadow-lg transition-transform duration-150 ease-in-out hover:scale-110 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75"
          aria-label="Nuevo Producto"
          title="Nuevo Producto"
        >
          <FaPlus size={15} />
        </button>

        <button
          onClick={onAddExpenseClick}
          className="bg-orange-500 hover:bg-orange-600 border border-orange-600 text-white font-bold p-3 rounded-full shadow-lg transition-transform duration-150 ease-in-out hover:scale-110 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-opacity-75"
          aria-label="Nuevo Gasto"
          title="Nuevo Gasto"
        >
          <FaArrowTrendDown size={15} />
        </button>
      </div>

      <button
        onClick={onAddSaleClick}
        className="bg-gray-800 dark:bg-gray-100 border border-lime-500 hover:border-lime-600 text-white dark:text-black font-bold p-4 rounded-full shadow-lg transition-transform duration-150 ease-in-out hover:scale-110 focus:outline-none focus:ring-2 focus:ring-lime-400 focus:ring-opacity-75"
        aria-label="Nueva Venta"
        title="Nueva Venta"
      >
        <FaCashRegister size={24} />
      </button>
    </div>
  );
};

export default GlobalActionButtons;
