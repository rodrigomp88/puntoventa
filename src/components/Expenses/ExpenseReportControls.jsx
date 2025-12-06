import { useState } from "react";
import { useExpense } from "../../context/expenseContext";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfQuarter,
  endOfQuarter,
  subMonths,
} from "date-fns";
import { es } from "date-fns/locale";
import { FaChevronDown, FaFilePdf, FaFileExcel } from "react-icons/fa";
import { generateExpensePdf } from "../../utils/pdfGenerator";
import { generateExpenseExcel } from "../../utils/excelGenerator";
import { toast } from "react-toastify";

const ExpenseReportControls = () => {
  const { expenses, loading: expensesLoading } = useExpense();
  const [exportRangeType, setExportRangeType] = useState("dia");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isGeneratingExcel, setIsGeneratingExcel] = useState(false);
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);

  const toggleAccordion = () => {
    setIsAccordionOpen(!isAccordionOpen);
  };

  const getFilterDates = () => {
    const today = selectedDate;
    switch (exportRangeType) {
      case "dia":
        return { from: today, to: today };
      case "semana":
        return {
          from: startOfWeek(today, { weekStartsOn: 1 }),
          to: endOfWeek(today, { weekStartsOn: 1 }),
        };
      case "mes":
        return { from: startOfMonth(today), to: endOfMonth(today) };
      case "bimestre":
        return {
          from: startOfMonth(subMonths(today, 1)),
          to: endOfMonth(today),
        };
      case "trimestre":
        return { from: startOfQuarter(today), to: endOfQuarter(today) };
      case "semestre":
        return {
          from: startOfMonth(subMonths(today, 5)),
          to: endOfMonth(today),
        };
      default:
        return { from: today, to: today };
    }
  };

  const getFormattedDateRange = () => {
    const { from, to } = getFilterDates();
    const dateFormatStr = "dd/MM/yyyy";
    if (from.getTime() === to.getTime() && exportRangeType === "dia") {
      return format(from, dateFormatStr, { locale: es });
    }
    return `${format(from, dateFormatStr, { locale: es })} - ${format(
      to,
      dateFormatStr,
      { locale: es }
    )}`;
  };

  const filterAndSortExpenses = () => {
    if (!expenses || expenses.length === 0) return [];

    const { from, to } = getFilterDates();
    const fromDateFilter = new Date(from);
    fromDateFilter.setHours(0, 0, 0, 0);
    const toDateFilter = new Date(to);
    toDateFilter.setHours(23, 59, 59, 999);

    const filtered = expenses.filter((expense) => {
      if (!expense.date) return false;
      let expenseDate;
      if (expense.date instanceof Date) {
        expenseDate = expense.date;
      } else if (
        typeof expense.date === "string" ||
        typeof expense.date === "number"
      ) {
        expenseDate = new Date(expense.date);
      } else if (
        expense.date.toDate &&
        typeof expense.date.toDate === "function"
      ) {
        expenseDate = expense.date.toDate();
      } else {
        return false;
      }
      if (isNaN(expenseDate.getTime())) return false;
      return expenseDate >= fromDateFilter && expenseDate <= toDateFilter;
    });

    return filtered.sort((a, b) => b.date.getTime() - a.date.getTime());
  };

  const handleExport = async (formatType) => {
    if (formatType === "pdf") setIsGeneratingPdf(true);
    if (formatType === "excel") setIsGeneratingExcel(true);

    const processedExpenses = filterAndSortExpenses();

    if (processedExpenses.length === 0) {
      toast.warning("No hay gastos para exportar en el rango seleccionado.");
      if (formatType === "pdf") setIsGeneratingPdf(false);
      if (formatType === "excel") setIsGeneratingExcel(false);
      return;
    }

    const reportData = processedExpenses.map((exp) => {
      let dateToFormat =
        exp.date instanceof Date ? exp.date : new Date(exp.date);
      return {
        Fecha: format(dateToFormat, "dd/MM/yy", { locale: es }),
        Hora: format(dateToFormat, "HH:mm", { locale: es }),
        Nombre: exp.name,
        Detalle: exp.detail || "-",
        Monto: parseFloat(exp.amount || 0),
      };
    });

    const totalAmount = processedExpenses.reduce(
      (sum, exp) => sum + parseFloat(exp.amount || 0),
      0
    );
    const dateRangeString = getFormattedDateRange();
    const filenameBase = `Gastos_${exportRangeType}_${format(
      selectedDate,
      "yyyy-MM-dd"
    )}`;

    try {
      if (formatType === "pdf") {
        await generateExpensePdf(
          reportData,
          dateRangeString,
          filenameBase,
          totalAmount
        );
        toast.success("PDF generado con éxito.");
      } else if (formatType === "excel") {
        await generateExpenseExcel(
          reportData,
          dateRangeString,
          filenameBase,
          totalAmount
        );
        toast.success("Excel generado con éxito.");
      }
    } catch (error) {
      console.error(`Error al generar ${formatType.toUpperCase()}:`, error);
      toast.error(
        `Hubo un error al generar el archivo ${formatType.toUpperCase()}.`
      );
    } finally {
      if (formatType === "pdf") setIsGeneratingPdf(false);
      if (formatType === "excel") setIsGeneratingExcel(false);
    }
  };

  if (expensesLoading) {
    return <p>Cargando controles de exportación...</p>;
  }

  return (
    <div className="my-6 bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
      <button
        onClick={toggleAccordion}
        className="w-full flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-b border-slate-200 dark:border-slate-700 focus:outline-none transition-colors"
        aria-expanded={isAccordionOpen}
        aria-controls="expense-report-panel"
      >
        <h3 className="text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Generar Reporte de Gastos
        </h3>
        <FaChevronDown
          className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
            isAccordionOpen ? "transform rotate-180" : ""
          }`}
        />
      </button>

      {isAccordionOpen && (
        <div id="expense-report-panel" className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 items-end">
            <div>
              <label
                htmlFor="exportRangeType"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Rango:
              </label>
              <select
                id="exportRangeType"
                value={exportRangeType}
                onChange={(e) => setExportRangeType(e.target.value)}
                className="input-form mt-1 w-full"
              >
                <option value="dia">Día</option>
                <option value="semana">Semana</option>
                <option value="mes">Mes</option>
                <option value="bimestre">Últimos 2 Meses</option>
                <option value="trimestre">Trimestre Actual</option>
                <option value="semestre">Últimos 6 Meses</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="selectedDate"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                {exportRangeType === "dia" && "Seleccionar Día"}
                {exportRangeType === "semana" && "Día de la Semana"}
                {exportRangeType === "mes" && "Día del Mes"}
                {exportRangeType === "bimestre" && "Mes de Referencia"}
                {exportRangeType === "trimestre" && "Mes del Trimestre"}
                {exportRangeType === "semestre" && "Mes de Referencia"}
              </label>
              <DatePicker
                id="selectedDate"
                selected={selectedDate}
                onChange={(date) => setSelectedDate(date)}
                dateFormat="dd/MM/yyyy"
                className="input-form mt-1 w-full"
                locale={es}
              />
            </div>
            <div className="flex space-x-2 pt-2 sm:pt-0 col-span-1 sm:col-span-2 lg:col-span-1 lg:pt-6">
              <button
                onClick={() => handleExport("pdf")}
                disabled={
                  isGeneratingPdf || isGeneratingExcel || expensesLoading
                }
                className="bg-red-500 py-2 px3 rounded-md w-full justify-center flex items-center"
              >
                <FaFilePdf className="mr-2" />
                {isGeneratingPdf ? "Generando..." : "PDF"}
              </button>
              <button
                onClick={() => handleExport("excel")}
                disabled={
                  isGeneratingExcel || isGeneratingPdf || expensesLoading
                }
                className="bg-green-500 py-2 px3 rounded-md btn-success w-full justify-center flex items-center"
              >
                <FaFileExcel className="mr-2" />
                {isGeneratingExcel ? "Generando..." : "Excel"}
              </button>
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Rango seleccionado: {getFormattedDateRange()}
          </p>
        </div>
      )}
    </div>
  );
};

export default ExpenseReportControls;
