import { useState, useContext } from "react";
import { useSale } from "../../context/saleContext";
import { ProductContext } from "../../context/products/productContext";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfQuarter,
  endOfQuarter,
} from "date-fns";
import { es } from "date-fns/locale";
import { generateSalePdf } from "../../utils/salePdfGenerator";
import { generateSaleExcel } from "../../utils/saleExcelGenerator";
import { toast } from "react-toastify";
import {
  FaChevronDown,
  FaFileAlt,
  FaFilePdf,
  FaFileExcel,
} from "react-icons/fa";

const SaleReportControls = () => {
  const { sales, loading: salesLoading } = useSale();
  const { products } = useContext(ProductContext);
  const [exportRangeType, setExportRangeType] = useState("dia");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isGeneratingExcel, setIsGeneratingExcel] = useState(false);
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);

  const toggleAccordion = () => {
    setIsAccordionOpen(!isAccordionOpen);
  };

  const getFormattedDateRange = () => {
    let from, to;
    const today = selectedDate;
    const dateFormatStr = "dd/MM/yyyy";

    switch (exportRangeType) {
      case "dia":
        from = today;
        to = today;
        return format(from, dateFormatStr, { locale: es });
      case "semana":
        from = startOfWeek(today, { weekStartsOn: 1 });
        to = endOfWeek(today, { weekStartsOn: 1 });
        break;
      case "mes":
        from = startOfMonth(today);
        to = endOfMonth(today);
        break;
      case "bimestral":
        from = startOfMonth(subMonths(today, 1));
        to = endOfMonth(today);
        break;
      case "trimestral":
        from = startOfQuarter(today);
        to = endOfQuarter(today);
        break;
      case "semestral":
        from = startOfMonth(subMonths(today, 5));
        to = endOfMonth(today);
        break;
      default:
        from = today;
        to = today;
    }
    return `${format(from, dateFormatStr, { locale: es })} - ${format(
      to,
      dateFormatStr,
      { locale: es }
    )}`;
  };

  const filterSalesByDateRange = () => {
    if (!sales || sales.length === 0) return [];
    let fromDateFilter, toDateFilter;
    const today = selectedDate;

    switch (exportRangeType) {
      case "dia":
        fromDateFilter = new Date(today);
        fromDateFilter.setHours(0, 0, 0, 0);
        toDateFilter = new Date(today);
        toDateFilter.setHours(23, 59, 59, 999);
        break;
      case "semana":
        fromDateFilter = startOfWeek(today, { weekStartsOn: 1 });
        toDateFilter = endOfWeek(today, { weekStartsOn: 1 });
        break;
      case "mes":
        fromDateFilter = startOfMonth(today);
        toDateFilter = endOfMonth(today);
        break;
      case "bimestral":
        fromDateFilter = startOfMonth(subMonths(today, 1));
        toDateFilter = endOfMonth(today);
        break;
      case "trimestral":
        fromDateFilter = startOfQuarter(today);
        toDateFilter = endOfQuarter(today);
        break;
      case "semestral":
        fromDateFilter = startOfMonth(subMonths(today, 5));
        toDateFilter = endOfMonth(today);
        break;
      default:
        fromDateFilter = new Date(today);
        fromDateFilter.setHours(0, 0, 0, 0);
        toDateFilter = new Date(today);
        toDateFilter.setHours(23, 59, 59, 999);
    }

    if (exportRangeType !== "dia") {
      toDateFilter.setHours(23, 59, 59, 999);
    }

    const filtered = sales.filter((sale) => {
      let saleDate;
      if (sale.date instanceof Date) {
        saleDate = sale.date;
      } else if (
        typeof sale.date === "string" ||
        typeof sale.date === "number"
      ) {
        saleDate = new Date(sale.date);
      } else if (
        sale.date &&
        sale.date.toDate &&
        typeof sale.date.toDate === "function"
      ) {
        saleDate = sale.date.toDate();
      } else {
        return false;
      }
      if (isNaN(saleDate.getTime())) return false;
      return saleDate >= fromDateFilter && saleDate <= toDateFilter;
    });

    return filtered.sort((a, b) => b.date.getTime() - a.date.getTime());
  };

  const handleExport = async (formatType) => {
    if (formatType === "pdf") setIsGeneratingPdf(true);
    if (formatType === "excel") setIsGeneratingExcel(true);

    const filteredSales = filterSalesByDateRange();

    if (filteredSales.length === 0) {
      toast.warning("No hay ventas para exportar en el rango seleccionado.");
      if (formatType === "pdf") setIsGeneratingPdf(false);
      if (formatType === "excel") setIsGeneratingExcel(false);
      return;
    }

    const reportData = filteredSales.map((sale) => {
      let saleDate =
        sale.date instanceof Date ? sale.date : new Date(sale.date);

      const orderNumberDisplay = sale.id
        ? `#${sale.id.slice(-5).toUpperCase()}`
        : "N/A";

      const productosString =
        sale.items && sale.items.length > 0
          ? sale.items
              .map((item) => {
                const productDetails = products.find(
                  (p) => p.id === item.productId
                );
                return `${
                  productDetails ? productDetails.name : "ID:" + item.productId
                } x ${item.quantity}`;
              })
              .join("; ")
          : "-";

      let paymentString = "-";
      if (sale.payment) {
        switch (sale.payment.method) {
          case "efectivo":
            paymentString = "Efectivo";
            break;
          case "transferencia":
            paymentString = "Transferencia";
            break;
          case "tarjeta":
            paymentString = "Tarjeta";
            break;
          case "mixto":
            paymentString = `Mixto (E: ${
              sale.payment.cashAmount?.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
              }) || "$0.00"
            }, T: ${
              sale.payment.cardAmount?.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
              }) || "$0.00"
            })`;
            break;
          case "pendiente":
            paymentString = "Pago Pendiente";
            break;
          default:
            paymentString = sale.payment.method || "No especificado";
        }
      }

      return {
        "Nº Orden": orderNumberDisplay,
        Fecha: format(saleDate, "dd/MM/yy", { locale: es }),
        Hora: format(saleDate, "HH:mm", { locale: es }),
        Productos: productosString,
        Pago: paymentString,
        Estado: sale.status
          ? sale.status.charAt(0).toUpperCase() + sale.status.slice(1)
          : "-",
        Total: parseFloat(sale.total || 0),
      };
    });

    const totalGeneralAmount = filteredSales.reduce(
      (sum, sale) =>
        sale.status !== "cancelada" ? sum + parseFloat(sale.total || 0) : sum,
      0
    );

    const dateRangeString = getFormattedDateRange();
    const filenameBase = `Ventas_${exportRangeType}_${format(
      selectedDate,
      "yyyy-MM-dd"
    )}`;

    try {
      if (formatType === "pdf") {
        await generateSalePdf(
          reportData,
          dateRangeString,
          filenameBase,
          totalGeneralAmount
        );
      } else if (formatType === "excel") {
        await generateSaleExcel(
          reportData,
          dateRangeString,
          filenameBase,
          totalGeneralAmount
        );
      }
      toast.success(
        `Reporte de ventas en ${formatType.toUpperCase()} generado.`
      );
    } catch (error) {
      console.error(
        `Error al generar ${formatType.toUpperCase()} de ventas:`,
        error
      );
      toast.error(`Hubo un error al generar el ${formatType.toUpperCase()}.`);
    } finally {
      if (formatType === "pdf") setIsGeneratingPdf(false);
      if (formatType === "excel") setIsGeneratingExcel(false);
    }
  };

  if (salesLoading && (!sales || sales.length === 0)) {
    return <p className="text-center p-4">Cargando controles...</p>;
  }

  const getDatepickerLabel = () => {
    switch (exportRangeType) {
      case "dia":
        return "Seleccionar Día:";
      case "semana":
        return "Cualquier día de la Semana:";
      case "mes":
        return "Cualquier día del Mes:";
      case "bimestral":
        return "Mes final del Bimestre:";
      case "trimestral":
        return "Mes final del Trimestre:";
      case "semestral":
        return "Mes final del Semestre:";
      default:
        return "Seleccionar Fecha:";
    }
  };

  return (
    <div className="my-6 bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
      <button
        onClick={toggleAccordion}
        className="w-full flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-b border-slate-200 dark:border-slate-700 focus:outline-none transition-colors"
        aria-expanded={isAccordionOpen}
        aria-controls="sale-report-panel"
      >
        <div className="flex items-center">
          <FaFileAlt className="mr-2 text-slate-500 dark:text-slate-400" />
          <h3 className="text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Generar Reporte de Ventas
          </h3>
        </div>
        <FaChevronDown
          className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
            isAccordionOpen ? "transform rotate-180" : ""
          }`}
        />
      </button>

      {isAccordionOpen && (
        <div id="sale-report-panel" className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 items-end">
            <div>
              <label
                htmlFor="saleExportRangeType"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Rango:
              </label>
              <select
                id="saleExportRangeType"
                value={exportRangeType}
                onChange={(e) => setExportRangeType(e.target.value)}
                className="input-form mt-1 w-full"
              >
                <option value="dia">Día</option>
                <option value="semana">Semana</option>
                <option value="mes">Mes</option>
                <option value="bimestral">Bimestral</option>
                <option value="trimestral">Trimestral</option>
                <option value="semestral">Semestral</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="saleSelectedDate"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                {getDatepickerLabel()}
              </label>
              <DatePicker
                id="saleSelectedDate"
                selected={selectedDate}
                onChange={(date) => setSelectedDate(date)}
                dateFormat={
                  ["mes", "bimestral", "trimestral", "semestral"].includes(
                    exportRangeType
                  )
                    ? "MM/yyyy"
                    : "dd/MM/yyyy"
                }
                showMonthYearPicker={[
                  "mes",
                  "bimestral",
                  "trimestral",
                  "semestral",
                ].includes(exportRangeType)}
                className="input-form mt-1 w-full"
                locale={es}
                popperPlacement="top-start"
              />
            </div>
            <div className="flex space-x-2 pt-2 sm:pt-0 col-span-1 sm:col-span-2 lg:col-span-1 lg:pt-6">
              <button
                onClick={() => handleExport("pdf")}
                disabled={isGeneratingPdf || isGeneratingExcel || salesLoading}
                className="bg-red-500 py-2 px3 rounded-md btn-danger w-full justify-center flex items-center"
              >
                <FaFilePdf className="mr-2" />
                {isGeneratingPdf ? "Generando..." : "PDF"}
              </button>
              <button
                onClick={() => handleExport("excel")}
                disabled={isGeneratingExcel || isGeneratingPdf || salesLoading}
                className="bg-green-500 py-2 px3 rounded-md  btn-success w-full justify-center flex items-center"
              >
                <FaFileExcel className="mr-2" />
                {isGeneratingExcel ? "Generando..." : "Excel"}
              </button>
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Rango a exportar: {getFormattedDateRange()}
          </p>
        </div>
      )}
    </div>
  );
};

export default SaleReportControls;
