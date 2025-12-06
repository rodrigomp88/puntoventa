import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

const ExpensesByCategoryChart = ({ expenses }) => {
  const expensesByCategory = expenses.reduce((acc, expense) => {
    const category = expense.category || "Sin Categoría";
    acc[category] = (acc[category] || 0) + expense.amount;
    return acc;
  }, {});

  const data = {
    labels: Object.keys(expensesByCategory),
    datasets: [
      {
        label: "Gastos",
        data: Object.values(expensesByCategory),
        backgroundColor: [
          "rgba(255, 99, 132, 0.7)",
          "rgba(54, 162, 235, 0.7)",
          "rgba(255, 206, 86, 0.7)",
          "rgba(75, 192, 192, 0.7)",
          "rgba(153, 102, 255, 0.7)",
          "rgba(255, 159, 64, 0.7)",
          "rgba(199, 199, 199, 0.7)",
        ],
        borderColor: [
          "rgba(255, 99, 132, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(255, 206, 86, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)",
          "rgba(199, 199, 199, 1)",
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Distribución de Gastos por Categoría",
        font: { size: 16 },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const label = context.label || "";
            const value = context.parsed || 0;
            const total = context.chart.data.datasets[0].data.reduce(
              (a, b) => a + b,
              0
            );
            const percentage = ((value / total) * 100).toFixed(2);
            const formattedValue = new Intl.NumberFormat("es-AR", {
              style: "currency",
              currency: "ARS",
            }).format(value);
            return `${label}: ${formattedValue} (${percentage}%)`;
          },
        },
      },
    },
  };

  if (expenses.length === 0) {
    return (
      <div className="text-center p-4">
        No hay datos de gastos para mostrar.
      </div>
    );
  }

  return <Doughnut data={data} options={options} />;
};

export default ExpensesByCategoryChart;
