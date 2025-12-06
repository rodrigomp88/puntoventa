import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useExpense } from "../../context/expenseContext";
import {
  FaPenToSquare,
  FaRegTrashCan,
  FaClipboard,
  FaClock,
} from "react-icons/fa6";

function ExpenseItem({ expense, handleEditExpense }) {
  const { deleteExpense } = useExpense();

  const handleDeleteExpense = async (expenseId) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "¡No podrás revertir esta acción!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        await deleteExpense(expenseId);
        toast.success("Gasto eliminado exitosamente!");
      } catch (error) {
        console.error("Error al eliminar el gasto:", error);
        toast.error("Error al eliminar el gasto.");
      }
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() =>
        toast.info("ID de gasto copiado", {
          autoClose: 1200,
          position: "bottom-center",
        })
      )
      .catch((err) => {
        console.error("Error al copiar ID: ", err);
        toast.error("No se pudo copiar el ID.");
      });
  };

  let formattedTime = "N/A";
  if (expense.date instanceof Date && !isNaN(expense.date.getTime())) {
    formattedTime = expense.date.toLocaleTimeString("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }

  const rowClass =
    "block md:table-row transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700 md:border-b-0";
  const tdBaseClass = "block md:table-cell px-4 py-3 align-middle";

  return (
    <tr className={rowClass}>
      <td
        className={`${tdBaseClass} text-sm text-slate-600 dark:text-slate-300`}
        data-label="Gasto / Hora"
      >
        <div className="text-right md:text-left">
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            {expense.name}
          </p>
          <div className="flex items-baseline justify-end md:justify-start">
            <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center">
              <FaClock className="mr-1 flex-shrink-0" />
              {formattedTime}
            </span>
          </div>
          <div
            className="text-2xs text-slate-400 dark:text-slate-500 flex items-center justify-end md:justify-start cursor-pointer hover:text-blue-500 dark:hover:text-blue-400 group"
            title="Copiar ID completo"
            onClick={() => copyToClipboard(expense.id)}
          >
            <span className="truncate max-w-[100px] sm:max-w-[120px] md:max-w-none md:w-auto">
              {expense.id}
            </span>
            <FaClipboard
              className="ml-1.5 text-slate-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 flex-shrink-0"
              size={11}
            />
          </div>
        </div>
      </td>
      <td
        className={`${tdBaseClass} text-sm text-slate-700 dark:text-slate-500`}
        data-label="Detalle"
      >
        <div className="text-right md:text-left">{expense.detail || "-"}</div>
      </td>
      <td
        className={`${tdBaseClass} text-sm font-semibold text-red-700 dark:text-red-400 text-right whitespace-nowrap`}
        data-label="Monto"
      >
        {parseFloat(expense.amount || 0).toLocaleString("es-AR", {
          style: "currency",
          currency: "ARS",
        })}
      </td>
      <td className={`${tdBaseClass} text-center`} data-label="Acciones">
        <div className="flex justify-end md:justify-center items-center space-x-1">
          <button
            className="p-1.5 rounded-md text-yellow-500 hover:text-yellow-600 dark:text-yellow-400 dark:hover:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-yellow-700/30 transition-colors focus:ring-2 focus:ring-yellow-500"
            onClick={() => handleEditExpense(expense)}
            title="Editar Gasto"
          >
            <FaPenToSquare size={16} />
          </button>
          <button
            className="p-1.5 rounded-md text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-100 dark:hover:bg-red-700/30 transition-colors focus:ring-2 focus:ring-red-500"
            onClick={() => handleDeleteExpense(expense.id)}
            title="Eliminar Gasto"
          >
            <FaRegTrashCan size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default ExpenseItem;
