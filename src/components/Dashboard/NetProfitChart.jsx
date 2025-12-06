import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const NetProfitChart = ({ sales, expenses }) => {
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

  const monthlyData = labels.map((_, monthIndex) => {
    const monthSales = sales
      .filter(
        (s) => s.date.getMonth() === monthIndex && s.status !== "cancelada"
      )
      .reduce((sum, s) => sum + s.total, 0);

    const monthExpenses = expenses
      .filter((e) => e.date.getMonth() === monthIndex)
      .reduce((sum, e) => sum + e.amount, 0);

    return monthSales - monthExpenses;
  });

  const data = {
    labels,
    datasets: [
      {
        label: "Beneficio Neto",
        data: monthlyData,
        fill: false,
        borderColor: "rgba(75, 192, 192, 1)",
        tension: 0.1,
        pointBackgroundColor: monthlyData.map((profit) =>
          profit >= 0 ? "rgba(75, 192, 192, 1)" : "rgba(255, 99, 132, 1)"
        ),
        pointBorderColor: monthlyData.map((profit) =>
          profit >= 0 ? "rgba(75, 192, 192, 1)" : "rgba(255, 99, 132, 1)"
        ),
        pointRadius: 5,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: "Beneficio Neto Mensual (Ventas - Gastos)",
        font: { size: 16 },
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `Beneficio: ${new Intl.NumberFormat("es-AR", {
              style: "currency",
              currency: "ARS",
            }).format(context.parsed.y)}`,
        },
      },
    },
    scales: {
      y: {
        ticks: {
          callback: (value) =>
            new Intl.NumberFormat("es-AR", {
              style: "currency",
              currency: "ARS",
              notation: "compact",
            }).format(value),
        },
        grid: {
          color: (context) =>
            context.tick.value === 0
              ? "rgba(0, 0, 0, 0.5)"
              : "rgba(0, 0, 0, 0.1)",
          lineWidth: (context) => (context.tick.value === 0 ? 2 : 1),
        },
      },
    },
  };

  return <Line options={options} data={data} />;
};

export default NetProfitChart;
