import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const FinancialChart = ({ sales, expenses }) => {
  const salesByMonth = sales.reduce((acc, sale) => {
    if (sale.status !== "cancelada") {
      const month = sale.date.getMonth();
      acc[month] = (acc[month] || 0) + sale.total;
    }
    return acc;
  }, {});

  const expensesByMonth = expenses.reduce((acc, expense) => {
    const month = expense.date.getMonth();
    acc[month] = (acc[month] || 0) + expense.amount * -1;
    return acc;
  }, {});

  const labels = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];

  const data = {
    labels: labels,
    datasets: [
      {
        label: "Ventas",
        data: labels.map((_, index) => salesByMonth[index] || 0),
        backgroundColor: "rgba(54, 162, 235, 0.8)",
      },
      {
        label: "Gastos",
        data: labels.map((_, index) => expensesByMonth[index] || 0),
        backgroundColor: "rgba(255, 99, 132, 0.8)",
      },
    ],
  };

  const options = {
    indexAxis: "y",

    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Balance Mensual: Ventas vs. Gastos",
        font: { size: 18 },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || "";
            if (label) {
              label += ": ";
            }

            const value = Math.abs(context.parsed.x);
            label += new Intl.NumberFormat("es-AR", {
              style: "currency",
              currency: "ARS",
            }).format(value);
            return label;
          },
        },
      },
    },
    scales: {
      x: {
        stacked: false,
        ticks: {
          callback: function (value) {
            const positiveValue = Math.abs(value);
            return new Intl.NumberFormat("es-AR", {
              style: "currency",
              currency: "ARS",
              notation: "compact",
            }).format(positiveValue);
          },
        },
        title: {
          display: true,
          text: "Monto (ARS)",
        },
      },
      y: {
        stacked: true,
      },
    },
  };

  return <Bar options={options} data={data} />;
};

export default FinancialChart;
