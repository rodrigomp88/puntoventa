import { useMemo } from "react";
import {
  startOfToday,
  endOfToday,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfQuarter,
  endOfQuarter,
  subMonths,
  isWithinInterval,
  parseISO,
  isValid,
} from "date-fns";

export const useSalesSummary = (sales = []) => {
  const today = new Date();
  const weekStartsOn = 1;

  const ranges = useMemo(() => {
    const currentMonthStart = startOfMonth(today);
    return {
      today: {
        start: startOfToday(),
        end: endOfToday(),
      },
      thisWeek: {
        start: startOfWeek(today, { weekStartsOn }),
        end: endOfWeek(today, { weekStartsOn }),
      },
      thisMonth: {
        start: currentMonthStart,
        end: endOfMonth(today),
      },
      last2Months: {
        start: startOfMonth(subMonths(today, 1)),
        end: endOfMonth(today),
      },
      thisQuarter: {
        start: startOfQuarter(today),
        end: endOfQuarter(today),
      },
      last6Months: {
        start: startOfMonth(subMonths(today, 5)),
        end: endOfMonth(today),
      },
    };
  }, []);

  const summary = useMemo(() => {
    const initialPeriodSummary = () => ({
      totalSalesAmount: 0,
      pendingAmount: 0,
      canceledAmount: 0,
      salesCount: 0,
      pendingCount: 0,
      canceledCount: 0,
    });

    const dailyTotals = {};

    const processSale = (sale, periodSummary) => {
      const saleAmount = parseFloat(sale.total || 0);
      if (isNaN(saleAmount)) return;

      if (sale.status === "cancelada") {
        periodSummary.canceledAmount += saleAmount;
        periodSummary.canceledCount += 1;
      } else if (sale.status === "pendiente") {
        periodSummary.pendingAmount += saleAmount;
        periodSummary.pendingCount += 1;
      } else if (sale.status === "pagada") {
        periodSummary.totalSalesAmount += saleAmount;
        periodSummary.salesCount += 1;
      }
    };

    const todaySummary = initialPeriodSummary();
    const weekSummary = initialPeriodSummary();
    const monthSummary = initialPeriodSummary();
    const biMonthlySummary = initialPeriodSummary();
    const quarterSummary = initialPeriodSummary();
    const semiAnnualSummary = initialPeriodSummary();
    const allTimeSummary = initialPeriodSummary();

    sales.forEach((sale) => {
      let saleDate;
      if (sale.date instanceof Date) {
        saleDate = sale.date;
      } else if (typeof sale.date === "string") {
        saleDate = parseISO(sale.date);
      } else if (sale.date && typeof sale.date.toDate === "function") {
        saleDate = sale.date.toDate();
      } else {
        console.warn("Formato de fecha no reconocido para la venta:", sale);
        return;
      }
      if (!isValid(saleDate)) {
        console.warn("Fecha inválida para la venta:", sale, saleDate);
        return;
      }

      processSale(sale, allTimeSummary);

      if (isWithinInterval(saleDate, ranges.today))
        processSale(sale, todaySummary);
      if (isWithinInterval(saleDate, ranges.thisWeek))
        processSale(sale, weekSummary);
      if (isWithinInterval(saleDate, ranges.thisMonth))
        processSale(sale, monthSummary);
      if (isWithinInterval(saleDate, ranges.last2Months))
        processSale(sale, biMonthlySummary);
      if (isWithinInterval(saleDate, ranges.thisQuarter))
        processSale(sale, quarterSummary);
      if (isWithinInterval(saleDate, ranges.last6Months))
        processSale(sale, semiAnnualSummary);

      const dayKey = saleDate.toISOString().split("T")[0];
      if (!dailyTotals[dayKey]) {
        dailyTotals[dayKey] = { ...initialPeriodSummary(), date: saleDate };
      }
      processSale(sale, dailyTotals[dayKey]);
    });

    return {
      today: todaySummary,
      thisWeek: weekSummary,
      thisMonth: monthSummary,
      last2Months: biMonthlySummary,
      thisQuarter: quarterSummary,
      last6Months: semiAnnualSummary,
      allTime: allTimeSummary,
      daily: dailyTotals,
    };
  }, [sales, ranges]);

  return summary;
};
