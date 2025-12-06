import NetProfitChart from "../components/Dashboard/NetProfitChart";
import ExpensesByCategoryChart from "../components/Dashboard/ExpensesByCategoryChart";
import TopProductsChart from "../components/Dashboard/TopProductsChart";
import SalesByDayOfWeekChart from "../components/Dashboard/SalesByDayOfWeekChart";
import FinancialChart from "../components/Dashboard/FinancialChart";
import { useContext } from "react";
import { SaleContext } from "../context/saleContext";
import { ExpenseContext } from "../context/expenseContext";
import ExpensesSummaryWidget from "../components/Dashboard/ExpensesSummaryWidget";
import SalesSummaryWidget from "../components/Dashboard/SalesSummaryWidget";

const Dashboard = () => {
  const { sales, loading: loadingSales } = useContext(SaleContext);
  const { expenses, loading: loadingExpenses } = useContext(ExpenseContext);

  if (loadingSales || loadingExpenses) {
    <p>Cargando...</p>;
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <SalesSummaryWidget />
      <ExpensesSummaryWidget />
      <div className="space-y-8">
        <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
          <FinancialChart sales={sales} expenses={expenses} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            <NetProfitChart sales={sales} expenses={expenses} />
          </div>
          <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            <ExpensesByCategoryChart expenses={expenses} />
          </div>
          <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            <TopProductsChart sales={sales} />
          </div>
          <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
            <SalesByDayOfWeekChart sales={sales} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
