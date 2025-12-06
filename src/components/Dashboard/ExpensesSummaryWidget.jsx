import { useContext } from "react";
import { ExpenseContext } from "../../context/expenseContext";
import { useExpensesSummary } from "../../hooks/useExpensesSummary";
import {
  FaCalendarDay,
  FaCalendarWeek,
  FaCalendarAlt,
  FaSignOutAlt,
} from "react-icons/fa";

const StatCard = ({ title, count, amount, icon, colorClasses }) => (
  <div
    className={`p-4 rounded-lg shadow-md ${colorClasses.bg} border ${colorClasses.border}`}
  >
    <div className="flex items-center justify-between mb-2">
      <h4 className={`text-sm font-semibold ${colorClasses.textTitle}`}>
        {title}
      </h4>
      {icon && <div className={`text-xl ${colorClasses.icon}`}>{icon}</div>}
    </div>
    <p className={`text-2xl font-bold ${colorClasses.textAmount}`}>
      {amount.toLocaleString("es-AR", { style: "currency", currency: "ARS" })}
    </p>
    <p className={`text-xs ${colorClasses.textCount}`}>
      {count} {count === 1 ? "gasto" : "gastos"}
    </p>
  </div>
);

const ExpensesSummaryWidget = () => {
  const { expenses, loading } = useContext(ExpenseContext);
  const summary = useExpensesSummary(expenses);

  if (loading) {
    return (
      <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow text-center">
        Cargando resumen de gastos...
      </div>
    );
  }

  const expenseCardColors = {
    bg: "bg-red-50 dark:bg-red-900/30",
    border: "border-red-200 dark:border-red-700",
    textTitle: "text-red-700 dark:text-red-300",
    icon: "text-red-500 dark:text-red-400",
    textAmount: "text-red-600 dark:text-red-300",
    textCount: "text-red-500 dark:text-red-400",
  };

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-200 text-center">
        Resumen General de Gastos
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-3 text-slate-700 dark:text-slate-200 flex items-center justify-center md:justify-start">
            <FaCalendarDay className="mr-2 text-blue-500" />
            Hoy
          </h3>
          <StatCard
            title="Gastos Realizados"
            count={summary.today.count}
            amount={summary.today.totalAmount}
            icon={<FaSignOutAlt />}
            colorClasses={expenseCardColors}
          />
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3 text-slate-700 dark:text-slate-200 flex items-center justify-center md:justify-start">
            <FaCalendarWeek className="mr-2 text-purple-500" />
            Esta Semana
          </h3>
          <StatCard
            title="Gastos Realizados"
            count={summary.thisWeek.count}
            amount={summary.thisWeek.totalAmount}
            icon={<FaSignOutAlt />}
            colorClasses={expenseCardColors}
          />
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3 text-slate-700 dark:text-slate-200 flex items-center justify-center md:justify-start">
            <FaCalendarAlt className="mr-2 text-indigo-500" />
            Este Mes
          </h3>
          <StatCard
            title="Gastos Realizados"
            count={summary.thisMonth.count}
            amount={summary.thisMonth.totalAmount}
            icon={<FaSignOutAlt />}
            colorClasses={expenseCardColors}
          />
        </div>
      </div>
    </div>
  );
};

export default ExpensesSummaryWidget;
