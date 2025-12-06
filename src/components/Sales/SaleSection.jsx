import { useContext, useState, useMemo, useEffect } from "react";
import { SaleContext } from "../../context/saleContext";
import SaleList from "./SaleList";
import { FaCashRegister, FaPlus, FaCircleExclamation } from "react-icons/fa6";
import {
  FaCalendarDay,
  FaCalendarWeek,
  FaCalendarAlt,
  FaChevronDown,
  FaFilter,
} from "react-icons/fa";
import PaginationControls from "../UI/PaginationsControl";
import { groupSalesByCustomDay } from "../../utils/groupSalesByCustomDay";
import SaleReportControls from "./SaleReportControls";
import { useSalesSummary } from "../../hooks/useSalesSummary";
import { UIContext } from "../../context/uiContext";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { es } from "date-fns/locale";
import { isSameDay } from "date-fns";
import { ProductContext } from "../../context/products/productContext";

const ITEMS_PER_PAGE_OPTIONS = [3, 5, 7, 10];

function SaleSection() {
  const PeriodSummaryItemHorizontal = ({ periodName, icon, summaryData }) => (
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
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between">
        <div className="mb-1 sm:mb-0">
          <p className="text-lg font-bold text-green-600 dark:text-green-400 leading-tight">
            {summaryData.totalSalesAmount.toLocaleString("es-AR", {
              style: "currency",
              currency: "ARS",
            })}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {summaryData.salesCount}{" "}
            {summaryData.salesCount === 1 ? "venta pagada" : "ventas pagadas"}
          </p>
        </div>
        <div className="flex flex-col items-end sm:ml-2">
          {summaryData.pendingAmount > 0 && (
            <div className="text-left sm:text-right mt-1 sm:mt-0">
              <p className="text-xs font-medium text-orange-500 dark:text-orange-400 leading-tight flex items-center justify-end sm:justify-start">
                <FaCircleExclamation className="mr-1 opacity-75" />
                Pendiente:{" "}
                {summaryData.pendingAmount.toLocaleString("es-AR", {
                  style: "currency",
                  currency: "ARS",
                })}
              </p>
              <p className="text-2xs text-slate-400 dark:text-slate-500">
                ({summaryData.pendingCount}{" "}
                {summaryData.pendingCount === 1 ? "pendiente" : "pendientes"})
              </p>
            </div>
          )}
          {summaryData.canceledAmount > 0 && (
            <div className="text-left sm:text-right mt-1 sm:mt-0">
              <p className="text-xs font-medium text-red-500 dark:text-red-400 leading-tight">
                Cancelado:{" "}
                {summaryData.canceledAmount.toLocaleString("es-AR", {
                  style: "currency",
                  currency: "ARS",
                })}
              </p>
              <p className="text-2xs text-slate-400 dark:text-slate-500">
                ({summaryData.canceledCount}{" "}
                {summaryData.canceledCount === 1 ? "cancelada" : "canceladas"})
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const { sales, loading: salesLoading } = useContext(SaleContext);
  const { loading: productsLoading } = useContext(ProductContext);
  const { openAddSaleModal } = useContext(UIContext);
  const salesSummary = useSalesSummary(sales);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(ITEMS_PER_PAGE_OPTIONS[0]);
  const [isSummaryOpen, setIsSummaryOpen] = useState(true);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filterDate, setFilterDate] = useState(null);
  const [filterSaleStatus, setFilterSaleStatus] = useState("todos");
  const [filterByIdOrOrder, setFilterByIdOrOrder] = useState("");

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

  const handleFilterSaleStatusChange = (event) => {
    setFilterSaleStatus(event.target.value);
    setCurrentPage(1);
  };

  const handleFilterByIdOrOrderChange = (event) => {
    setFilterByIdOrOrder(event.target.value);
    setCurrentPage(1);
  };

  const sortedGroups = useMemo(() => {
    if (!sales || sales.length === 0) return [];
    const grouped = groupSalesByCustomDay(sales);
    return Object.entries(grouped).sort(
      ([aDate], [bDate]) => new Date(bDate) - new Date(aDate)
    );
  }, [sales]);

  const dayGroupsWithFilteredSales = useMemo(() => {
    let processedGroups = [...sortedGroups];

    if (filterDate) {
      processedGroups = processedGroups.filter(([, groupData]) => {
        return isSameDay(groupData.startDate, filterDate);
      });
    }

    if (filterByIdOrOrder.trim() !== "") {
      const searchTerm = filterByIdOrOrder.trim().toLowerCase();
      processedGroups = processedGroups
        .map(([key, groupData]) => {
          const filteredSales = groupData.sales.filter((sale) => {
            const saleIdLower = sale.id.toLowerCase();
            const orderNumberDisplay = sale.id
              ? `#${sale.id.slice(-5).toUpperCase()}`
              : "";
            const orderNumberDisplayLower = orderNumberDisplay.toLowerCase();
            return (
              saleIdLower.includes(searchTerm) ||
              orderNumberDisplayLower.includes(searchTerm.replace("#", ""))
            );
          });
          if (filteredSales.length === 0) {
            return null;
          }
          return [
            key,
            {
              ...groupData,
              sales: filteredSales,
              total: filteredSales.reduce(
                (sum, s) => sum + parseFloat(s.total || 0),
                0
              ),
            },
          ];
        })
        .filter(Boolean);
    }

    if (filterSaleStatus !== "todos") {
      processedGroups = processedGroups
        .map(([key, groupData]) => {
          const filteredSales = groupData.sales.filter(
            (sale) => sale.status === filterSaleStatus
          );
          if (filteredSales.length === 0) {
            return null;
          }
          return [
            key,
            {
              ...groupData,
              sales: filteredSales,
              total: filteredSales.reduce(
                (sum, s) => sum + parseFloat(s.total || 0),
                0
              ),
            },
          ];
        })
        .filter(Boolean);
    }

    return processedGroups;
  }, [sortedGroups, filterDate, filterSaleStatus, filterByIdOrOrder]);

  const totalFilteredDays = dayGroupsWithFilteredSales.length;

  const indexOfLastFilteredDayGroup = currentPage * itemsPerPage;
  const indexOfFirstFilteredDayGroup = Math.max(
    indexOfLastFilteredDayGroup - itemsPerPage,
    0
  );
  const currentFilteredDayGroups = dayGroupsWithFilteredSales.slice(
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
    } else if (
      totalFilteredPages === 0 &&
      currentPage !== 1 &&
      (filterDate ||
        filterSaleStatus !== "todos" ||
        filterByIdOrOrder.trim() !== "")
    ) {
      setCurrentPage(1);
    } else if (
      totalFilteredPages === 0 &&
      !filterDate &&
      filterSaleStatus === "todos" &&
      filterByIdOrOrder.trim() === "" &&
      currentPage !== 1
    ) {
      setCurrentPage(1);
    }
  }, [
    totalFilteredDays,
    itemsPerPage,
    currentPage,
    totalFilteredPages,
    filterDate,
    filterSaleStatus,
    filterByIdOrOrder,
  ]);

  const isOverallLoading = salesLoading || productsLoading;

  if (isOverallLoading) {
    return <div className="text-center p-4">Cargando Ventas...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4 sm:gap-0">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center w-full sm:w-auto justify-center sm:justify-start">
          <FaCashRegister className="mr-3 text-slate-600 dark:text-slate-300 flex-shrink-0" />
          <span>Gestión de Ventas</span>
        </h1>
        <button
          onClick={openAddSaleModal}
          className="w-full sm:w-auto bg-lime-500 hover:bg-lime-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-150 ease-in-out flex items-center justify-center"
          disabled={isOverallLoading}
        >
          <FaPlus className="mr-2 flex-shrink-0" />
          <span>Nueva Venta</span>
        </button>
      </div>

      <div className="mb-8 bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <button
          onClick={() => setIsSummaryOpen(!isSummaryOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-b border-slate-200 dark:border-slate-700 focus:outline-none transition-colors"
          aria-expanded={isSummaryOpen}
          aria-controls="sales-summary-panel"
        >
          <h3 className="text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Resumen Detallado de Ventas
          </h3>
          <FaChevronDown
            className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
              isSummaryOpen ? "transform rotate-180" : ""
            }`}
          />
        </button>
        {isSummaryOpen && (
          <div id="sales-summary-panel">
            <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-700">
              <PeriodSummaryItemHorizontal
                periodName="Hoy"
                icon={<FaCalendarDay />}
                summaryData={salesSummary.today}
              />
              <PeriodSummaryItemHorizontal
                periodName="Esta Semana"
                icon={<FaCalendarWeek />}
                summaryData={salesSummary.thisWeek}
              />
              <PeriodSummaryItemHorizontal
                periodName="Este Mes"
                icon={<FaCalendarAlt />}
                summaryData={salesSummary.thisMonth}
              />
            </div>
            <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-700 border-t border-slate-200">
              <PeriodSummaryItemHorizontal
                periodName="Últimos 2 Meses"
                icon={<FaCalendarAlt />}
                summaryData={salesSummary.last2Months}
              />
              <PeriodSummaryItemHorizontal
                periodName="Este Trimestre"
                icon={<FaCalendarAlt />}
                summaryData={salesSummary.thisQuarter}
              />
              <PeriodSummaryItemHorizontal
                periodName="Últimos 6 Meses"
                icon={<FaCalendarAlt />}
                summaryData={salesSummary.last6Months}
              />
            </div>
          </div>
        )}
      </div>

      <SaleReportControls />

      <div className="mb-6 bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <button
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-b border-slate-200 dark:border-slate-700 focus:outline-none transition-colors"
          aria-expanded={isFiltersOpen}
          aria-controls="sales-filters-panel"
        >
          <div className="flex items-center">
            <FaFilter className="mr-2 text-slate-500 dark:text-slate-400" />
            <h3 className="text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Aplicar Filtros de Busqueda
            </h3>
          </div>
          <FaChevronDown
            className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
              isFiltersOpen ? "transform rotate-180" : ""
            }`}
          />
        </button>
        {isFiltersOpen && (
          <div id="sales-filters-panel" className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4 items-end">
              <div>
                <label
                  htmlFor="filterDatePicker"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Filtrar por día:
                </label>
                <div className="flex items-center gap-2">
                  <DatePicker
                    id="filterDatePicker"
                    selected={filterDate}
                    onChange={handleFilterDateChange}
                    dateFormat="dd/MM/yyyy"
                    className="w-full mt-1 block pl-3 pr-3 py-2 text-base border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-slate-700 dark:text-slate-300"
                    locale={es}
                    isClearable
                    placeholderText="Seleccionar fecha..."
                  />
                  {filterDate && (
                    <button
                      onClick={() => handleFilterDateChange(null)}
                      className="mt-1 px-3 py-2 bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-300 dark:hover:bg-slate-500 text-sm"
                    >
                      Limpiar
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="filterSaleStatus"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Filtrar por estado:
                </label>
                <select
                  id="filterSaleStatus"
                  value={filterSaleStatus}
                  onChange={handleFilterSaleStatusChange}
                  className="w-full mt-1 block pl-3 pr-10 py-2 text-base border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-slate-700 dark:text-slate-300"
                >
                  <option value="todos">Todos los estados</option>
                  <option value="pagada">Pagadas</option>
                  <option value="pendiente">Pendientes</option>
                  <option value="cancelada">Canceladas</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="filterByIdOrOrder"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Buscar por ID / Nº Orden:
                </label>
                <input
                  type="text"
                  id="filterByIdOrOrder"
                  value={filterByIdOrOrder}
                  onChange={handleFilterByIdOrOrderChange}
                  placeholder="Ej: abc123 o #C123X"
                  className="w-full mt-1 block pl-3 pr-3 py-2 text-base border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md dark:bg-slate-700 dark:text-slate-300"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <SaleList dayGroups={currentFilteredDayGroups} />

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
    </div>
  );
}

export default SaleSection;
