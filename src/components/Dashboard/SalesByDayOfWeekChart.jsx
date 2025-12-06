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
import { getDay } from "date-fns";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const SalesByDayOfWeekChart = ({ sales }) => {
  const daysOfWeek = [
    "Domingo",
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
  ];
  const salesByDay = new Array(7).fill(0);

  sales.forEach((sale) => {
    if (sale.status !== "cancelada") {
      const dayIndex = getDay(sale.date);
      salesByDay[dayIndex] += sale.total;
    }
  });

  const data = {
    labels: daysOfWeek,
    datasets: [
      {
        label: "Total de Ventas",
        data: salesByDay,
        backgroundColor: "rgba(255, 159, 64, 0.7)",
        borderColor: "rgba(255, 159, 64, 1)",
        borderWidth: 1,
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
        text: "Ventas por Día de la Semana",
        font: { size: 16 },
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `Ventas: ${new Intl.NumberFormat("es-AR", {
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
      },
    },
  };

  if (sales.length === 0) {
    return (
      <div className="text-center p-4">
        No hay datos de ventas para mostrar.
      </div>
    );
  }

  return <Bar options={options} data={data} />;
};

export default SalesByDayOfWeekChart;
