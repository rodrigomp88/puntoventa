import { useState } from "react";
import ExpenseItem from "./ExpenseItem";
import EditExpenseForm from "./ExpenseEditForm";
import { useExpense } from "../../context/expenseContext";

function ExpenseList({ dayGroups = [] }) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState(null);

  const { updateExpense } = useExpense();

  const handleEditExpenseClick = (expense) => {
    setExpenseToEdit(expense);
    setShowEditModal(true);
  };

  const handleActualUpdateExpense = async (id, data) => {
    await updateExpense(id, data);
  };

  return (
    <>
      <div className="mt-4">
        <div className="shadow-md rounded-lg border border-slate-200 dark:border-slate-700">
          {dayGroups.length > 0 ? (
            dayGroups.map(([groupKey, group]) => {
              const startDate = new Date(group.startDate);
              const totalDiario = group.total || 0;

              return (
                <div key={groupKey} className="mb-8 last:mb-0">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700">
                    <div className="mb-2 md:mb-0">
                      <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">
                        {startDate.toLocaleDateString("es-AR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {group.expenses.length}{" "}
                        {group.expenses.length === 1 ? "gasto" : "gastos"}
                      </p>
                    </div>
                    <div className="flex flex-col items-end w-full md:w-auto">
                      <span className="text-sm text-slate-600 dark:text-slate-300">
                        Total Gastos (Día):
                      </span>
                      <span className="text-lg font-semibold text-red-600 dark:text-red-400">
                        {totalDiario.toLocaleString("es-AR", {
                          style: "currency",
                          currency: "ARS",
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full table-responsive-stack md:bg-white md:dark:bg-gray-800">
                      <thead className="hidden md:table-header-group md:bg-gray-100 md:dark:bg-gray-700">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Gasto / Hora
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Detalle
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Monto
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody className="block md:table-row-group md:bg-white md:dark:bg-gray-800 md:divide-y md:divide-gray-200 md:dark:divide-gray-700">
                        {group.expenses.map((expense) => (
                          <ExpenseItem
                            key={expense.id}
                            expense={expense}
                            handleEditExpense={handleEditExpenseClick}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No hay gastos registrados para los filtros seleccionados.
            </div>
          )}
        </div>
      </div>
      {showEditModal && expenseToEdit && (
        <EditExpenseForm
          expense={expenseToEdit}
          showModal={showEditModal}
          setShowModal={setShowEditModal}
          onUpdateExpense={handleActualUpdateExpense}
        />
      )}
    </>
  );
}

export default ExpenseList;
