import { useState } from "react";
import {
  FaChevronDown,
  FaEye,
  FaEyeSlash,
  FaList,
  FaAd,
  FaArrowAltCircleUp,
  FaArrowAltCircleDown,
  FaBatteryEmpty,
  FaBatteryQuarter,
} from "react-icons/fa";
import { useProductSummary } from "../../hooks/useProductSummary";

const ProductSummaryItem = ({
  title,
  icon,
  summaryData,
  unit = "productos",
}) => (
  <div className="flex-1 p-3 sm:p-4">
    <div className="flex items-center mb-1">
      {icon && (
        <div className="mr-2 text-xl text-slate-400 dark:text-slate-500">
          {icon}
        </div>
      )}
      <h4 className="font-semibold text-md text-slate-600 dark:text-slate-300">
        {title}
      </h4>
    </div>
    <div>
      <p className={`text-lg font-bold ${summaryData.color} leading-tight`}>
        {summaryData.count}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{unit}</p>
    </div>
    {summaryData.topItems && summaryData.topItems.length > 0 && (
      <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-semibold">Top:</span>{" "}
        {summaryData.topItems.map((item) => item.name).join(" / ")}
      </div>
    )}
  </div>
);

const LOW_STOCK_THRESHOLD = 5;

const ProductSummary = ({ products, sales, isLoading }) => {
  const [isSummaryOpen, setIsSummaryOpen] = useState(true);

  const productSummary = useProductSummary(products, sales, {
    lowStockThreshold: LOW_STOCK_THRESHOLD,
  });

  return (
    <div className="bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
      <button
        onClick={() => setIsSummaryOpen(!isSummaryOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-b border-slate-200 dark:border-slate-700 focus:outline-none transition-colors"
      >
        <h3 className="text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Resumen de Inventario y Ventas
        </h3>
        <FaChevronDown
          className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
            isSummaryOpen ? "transform rotate-180" : ""
          }`}
        />
      </button>
      {isSummaryOpen && (
        <div id="product-summary-panel">
          {isLoading ? (
            <div className="text-center p-4 text-slate-500 dark:text-slate-400">
              Calculando resumen...
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-slate-200 dark:divide-slate-700">
              <div className="flex flex-col lg:flex-row lg:divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-700">
                <ProductSummaryItem
                  title="Total en Catálogo"
                  icon={<FaAd />}
                  summaryData={productSummary.totalProducts}
                />
                <ProductSummaryItem
                  title="Visibles en Tienda"
                  icon={<FaEye />}
                  summaryData={productSummary.visibleProducts}
                />
                <ProductSummaryItem
                  title="Ocultos en Tienda"
                  icon={<FaEyeSlash />}
                  summaryData={productSummary.hiddenProducts}
                />
                <ProductSummaryItem
                  title="En Menú Rápido"
                  icon={<FaList />}
                  summaryData={productSummary.inMenuProducts}
                />
              </div>
              <div className="flex flex-col lg:flex-row lg:divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-700">
                <ProductSummaryItem
                  title="Más Vendidos"
                  icon={<FaArrowAltCircleUp />}
                  summaryData={productSummary.bestSellers}
                />
                <ProductSummaryItem
                  title="Menos Vendidos"
                  icon={<FaArrowAltCircleDown />}
                  summaryData={productSummary.slowMovers}
                />
                <ProductSummaryItem
                  title="Stock Bajo"
                  icon={<FaBatteryQuarter />}
                  summaryData={productSummary.lowStock}
                />
                <ProductSummaryItem
                  title="Agotados"
                  icon={<FaBatteryEmpty />}
                  summaryData={productSummary.outOfStock}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductSummary;
