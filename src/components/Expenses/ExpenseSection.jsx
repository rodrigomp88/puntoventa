import { useState, useMemo, useEffect } from "react";
import { useExpense } from "../../context/expenseContext";
import { groupExpensesByCustomDay } from "../../utils/groupSalesByCustomDay";
import { useExpensesSummary } from "../../hooks/useExpensesSummary";
import ExpenseList from "./ExpenseList";
import ExpenseAddForm from "./ExpenseAddForm";
import PaginationControls from "../UI/PaginationsControl";
import ExpenseReportControls from "./ExpenseReportControls";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { es } from "date-fns/locale";
import { isSameDay } from "date-fns";
import { FaPlus, FaChevronDown, FaFilter } from "react-icons/fa";
import {
  FaArrowTrendDown,
  FaCalendarDay,
  FaCalendarWeek,
  FaCalendarDays,
} from "react-icons/fa6";

const ITEMS_PER_PAGE_OPTIONS = [3, 5, 7, 10];

function ExpenseSection() {
  const PeriodSummaryItem = ({ periodName, icon, summaryData }) => (
    <div className="flex-1 p-3 sm:p-4">
      <div className="flex items-center mb-1">
        {icon && (
          <div className="mr-2 text-xl text-slate-400 dark:text-slate-500">
            {icon}
          </div>
        )}
        <h4 className="font-semibold text-md text-slate-600 dark:text-slate-300">
          {periodName}
        </h4>
      </div>
      <div>
        <p className="text-lg font-bold text-red-600 dark:text-red-400 leading-tight">
          {summaryData.totalAmount.toLocaleString("es-AR", {
            style: "currency",
            currency: "ARS",
          })}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {summaryData.count} {summaryData.count === 1 ? "gasto" : "gastos"}
        </p>
      </div>
    </div>
  );

  const { expenses, loading, addExpense } = useExpense();
  const expensesSummary = useExpensesSummary(expenses);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(ITEMS_PER_PAGE_OPTIONS[0]);
  const [isSummaryOpen, setIsSummaryOpen] = useState(true);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filterDate, setFilterDate] = useState(null);
  const [filterById, setFilterById] = useState("");

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  const handleFilterDateChange = (date) => {
    setFilterDate(date);
    setCurrentPage(1);
  };

  const handleFilterByIdChange = (event) => {
    setFilterById(event.target.value);
    setCurrentPage(1);
  };

  const sortedGroups = useMemo(() => {
    if (!expenses || expenses.length === 0) return [];
    const grouped = groupExpensesByCustomDay(expenses);
    return Object.entries(grouped).sort(
      ([aDate], [bDate]) => new Date(bDate) - new Date(aDate)
    );
  }, [expenses]);

  const dayGroupsWithFilteredExpenses = useMemo(() => {
    let processedGroups = [...sortedGroups];

    if (filterDate) {
      processedGroups = processedGroups.filter(([, groupData]) => {
        return isSameDay(groupData.startDate, filterDate);
      });
    }

    if (filterById.trim() !== "") {
      const searchTerm = filterById.trim().toLowerCase();
      processedGroups = processedGroups
        .map(([key, groupData]) => {
          const filtered = groupData.expenses.filter((expense) =>
            expense.id.toLowerCase().includes(searchTerm)
          );
          if (filtered.length === 0) return null;
          return [
            key,
            {
              ...groupData,
              expenses: filtered,
              total: filtered.reduce((sum, e) => sum + e.amount, 0),
            },
          ];
        })
        .filter(Boolean);
    }

    return processedGroups;
  }, [sortedGroups, filterDate, filterById]);

  const totalFilteredDays = dayGroupsWithFilteredExpenses.length;
  const indexOfLastFilteredDayGroup = currentPage * itemsPerPage;
  const indexOfFirstFilteredDayGroup = Math.max(
    indexOfLastFilteredDayGroup - itemsPerPage,
    0
  );
  const currentFilteredDayGroups = dayGroupsWithFilteredExpenses.slice(
    indexOfFirstFilteredDayGroup,
    indexOfLastFilteredDayGroup
  );
  const totalFilteredPages =
    totalFilteredDays > 0
      ? Math.max(Math.ceil(totalFilteredDays / itemsPerPage), 1)
      : 0;

  useEffect(() => {
    if (currentPage > totalFilteredPages && totalFilteredPages > 0) {
      setCurrentPage(totalFilteredPages);
    } else if (totalFilteredPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [totalFilteredDays, itemsPerPage, currentPage, totalFilteredPages]);

  if (loading) {
    return <div className="text-center p-4">Cargando Gastos...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4 sm:gap-0">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center w-full sm:w-auto justify-center sm:justify-start">
          <FaArrowTrendDown className="mr-3 text-slate-600 dark:text-slate-300 flex-shrink-0" />
          <span>Gestión de Gastos</span>
        </h1>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-150 ease-in-out flex items-center justify-center"
          disabled={loading}
        >
          <FaPlus className="mr-2 flex-shrink-0" />
          <span>Nuevo Gasto</span>
        </button>
      </div>

      <div className="mb-8 bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <button
          onClick={() => setIsSummaryOpen(!isSummaryOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-b border-slate-200 dark:border-slate-700 focus:outline-none transition-colors"
        >
          <h3 className="text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Resumen Detallado de Gastos
          </h3>
          <FaChevronDown
            className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
              isSummaryOpen ? "transform rotate-180" : ""
            }`}
          />
        </button>
        {isSummaryOpen && (
          <div id="expenses-summary-panel">
            <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-700">
              <PeriodSummaryItem
                periodName="Hoy"
                icon={<FaCalendarDay />}
                summaryData={expensesSummary.today}
              />
              <PeriodSummaryItem
                periodName="Esta Semana"
                icon={<FaCalendarWeek />}
                summaryData={expensesSummary.thisWeek}
              />
              <PeriodSummaryItem
                periodName="Este Mes"
                icon={<FaCalendarDays />}
                summaryData={expensesSummary.thisMonth}
              />
            </div>
            <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-700 border-t border-slate-200">
              <PeriodSummaryItem
                periodName="Últimos 2 Meses"
                icon={<FaCalendarDays />}
                summaryData={expensesSummary.last2Months}
              />
              <PeriodSummaryItem
                periodName="Este Trimestre"
                icon={<FaCalendarDays />}
                summaryData={expensesSummary.thisQuarter}
              />
              <PeriodSummaryItem
                periodName="Últimos 6 Meses"
                icon={<FaCalendarDays />}
                summaryData={expensesSummary.last6Months}
              />
            </div>
          </div>
        )}
      </div>

      <ExpenseReportControls />

      <div className="mb-6 bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <button
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-b border-slate-200 dark:border-slate-700 focus:outline-none transition-colors"
        >
          <div className="flex items-center">
            <FaFilter className="mr-2 text-slate-500 dark:text-slate-400" />
            <h3 className="text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Aplicar Filtros de Búsqueda
            </h3>
          </div>
          <FaChevronDown
            className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
              isFiltersOpen ? "transform rotate-180" : ""
            }`}
          />
        </button>
        {isFiltersOpen && (
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 items-end">
              <div>
                <label
                  htmlFor="filterDatePicker"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Filtrar por día:
                </label>
                <DatePicker
                  id="filterDatePicker"
                  selected={filterDate}
                  onChange={handleFilterDateChange}
                  dateFormat="dd/MM/yyyy"
                  className="input-form w-full"
                  locale={es}
                  isClearable
                  placeholderText="Seleccionar fecha..."
                />
              </div>
              <div>
                <label
                  htmlFor="filterById"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Buscar por ID:
                </label>
                <input
                  type="text"
                  id="filterById"
                  value={filterById}
                  onChange={handleFilterByIdChange}
                  placeholder="Ej: abc123def456"
                  className="input-form w-full"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <ExpenseList dayGroups={currentFilteredDayGroups} />

      {totalFilteredDays > 0 && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalFilteredPages}
          onPageChange={handlePageChange}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={handleItemsPerPageChange}
          totalItems={totalFilteredDays}
          itemsPerPageOptions={ITEMS_PER_PAGE_OPTIONS}
        />
      )}

      {isAddModalOpen && (
        <ExpenseAddForm
          showModal={isAddModalOpen}
          setShowModal={setIsAddModalOpen}
          onAddExpense={addExpense}
        />
      )}
    </div>
  );
}

export default ExpenseSection;
