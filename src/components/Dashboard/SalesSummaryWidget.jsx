import { useContext } from "react";
import { SaleContext } from "../../context/saleContext";
import { useSalesSummary } from "../../hooks/useSalesSummary";
import {
  FaCalendarDay,
  FaCalendarWeek,
  FaCalendarAlt,
  FaCheckCircle,
} from "react-icons/fa";

const StatCard = ({
  title,
  count,
  amount,
  icon,
  colorClasses,
  canceledCount,
  canceledAmount,
}) => {
  return (
    <div
      className={`p-4 rounded-lg shadow-md ${colorClasses.bg} border ${colorClasses.border} relative min-h-[120px]`}
    >
      <div className="flex items-center justify-between mb-1">
        <h4 className={`text-sm font-semibold ${colorClasses.textTitle}`}>
          {title}
        </h4>
        {icon && <div className={`text-xl ${colorClasses.icon}`}>{icon}</div>}
      </div>
      <p className={`text-2xl font-bold ${colorClasses.textAmount}`}>
        {amount.toLocaleString("es-AR", {
          style: "currency",
          currency: "ARS",
        })}
      </p>
      <p className={`text-xs ${colorClasses.textCount} mb-1`}>
        {count} {count === 1 ? "transacción" : "transacciones"}
      </p>

      {canceledAmount > 0 && (
        <div className="absolute bottom-2 right-3 text-right pt-1">
          <p className="text-xs text-red-600 dark:text-red-400 font-semibold">
            Cancelado:{" "}
            {canceledAmount.toLocaleString("es-AR", {
              style: "currency",
              currency: "ARS",
            })}
          </p>
          <p className="text-2xs text-red-500 dark:text-red-500">
            ({canceledCount}{" "}
            {canceledCount === 1 ? "transacción" : "transacciones"})
          </p>
        </div>
      )}
    </div>
  );
};

const SalesSummaryWidget = () => {
  const { sales, loading } = useContext(SaleContext);
  const summary = useSalesSummary(sales);

  if (loading) {
    return (
      <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow text-center">
        Cargando resumen de ventas...
      </div>
    );
  }

  const commonSalesCardColors = {
    bg: "bg-green-50 dark:bg-green-900/30",
    border: "border-green-200 dark:border-green-700",
    textTitle: "text-green-700 dark:text-green-300",
    icon: "text-green-500 dark:text-green-400",
    textAmount: "text-green-600 dark:text-green-300",
    textCount: "text-green-500 dark:text-green-400",
  };

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-200 text-center">
        Resumen General de Ventas
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-3 text-slate-700 dark:text-slate-200 flex items-center justify-center md:justify-start">
            <FaCalendarDay className="mr-2 text-blue-500" />
            Hoy
          </h3>
          <StatCard
            title="Ventas Realizadas"
            count={summary.today.salesCount}
            amount={summary.today.totalSalesAmount}
            icon={<FaCheckCircle />}
            colorClasses={commonSalesCardColors}
            canceledCount={summary.today.canceledCount}
            canceledAmount={summary.today.canceledAmount}
          />
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3 text-slate-700 dark:text-slate-200 flex items-center justify-center md:justify-start">
            <FaCalendarWeek className="mr-2 text-purple-500" />
            Esta Semana
          </h3>
          <StatCard
            title="Ventas Realizadas"
            count={summary.thisWeek.salesCount}
            amount={summary.thisWeek.totalSalesAmount}
            icon={<FaCheckCircle />}
            colorClasses={commonSalesCardColors}
            canceledCount={summary.thisWeek.canceledCount}
            canceledAmount={summary.thisWeek.canceledAmount}
          />
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3 text-slate-700 dark:text-slate-200 flex items-center justify-center md:justify-start">
            <FaCalendarAlt className="mr-2 text-indigo-500" />
            Este Mes
          </h3>
          <StatCard
            title="Ventas Realizadas"
            count={summary.thisMonth.salesCount}
            amount={summary.thisMonth.totalSalesAmount}
            icon={<FaCheckCircle />}
            colorClasses={commonSalesCardColors}
            canceledCount={summary.thisMonth.canceledCount}
            canceledAmount={summary.thisMonth.canceledAmount}
          />
        </div>
      </div>
    </div>
  );
};

export default SalesSummaryWidget;
