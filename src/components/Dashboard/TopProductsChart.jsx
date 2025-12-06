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

const TopProductsChart = ({ sales }) => {
  const productSales = sales.reduce((acc, sale) => {
    if (sale.status !== "cancelada") {
      sale.items.forEach((item) => {
        const productName = item.productName || "Producto Desconocido";
        const revenue = item.itemFinalPrice || item.unitPrice * item.quantity;
        acc[productName] = (acc[productName] || 0) + revenue;
      });
    }
    return acc;
  }, {});

  const sortedProducts = Object.entries(productSales)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const data = {
    labels: sortedProducts.map(([name]) => name),
    datasets: [
      {
        label: "Ingresos por Producto",
        data: sortedProducts.map(([, revenue]) => revenue),
        backgroundColor: "rgba(153, 102, 255, 0.7)",
        borderColor: "rgba(153, 102, 255, 1)",
        borderWidth: 1,
      },
    ],
  };

  const options = {
    indexAxis: "y",
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: "Top 5 Productos por Ingresos",
        font: { size: 16 },
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `Ingresos: ${new Intl.NumberFormat("es-AR", {
              style: "currency",
              currency: "ARS",
            }).format(context.parsed.x)}`,
        },
      },
    },
    scales: {
      x: {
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

  if (sortedProducts.length === 0) {
    return (
      <div className="text-center p-4">
        No hay datos de ventas para mostrar.
      </div>
    );
  }

  return <Bar options={options} data={data} />;
};

export default TopProductsChart;
