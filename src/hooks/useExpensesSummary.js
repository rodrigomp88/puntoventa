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

export const useExpensesSummary = (expenses = []) => {
  const today = new Date();
  const weekStartsOn = 1;

  const ranges = useMemo(() => {
    const currentMonthStart = startOfMonth(today);
    return {
      today: { start: startOfToday(), end: endOfToday() },
      thisWeek: {
        start: startOfWeek(today, { weekStartsOn }),
        end: endOfWeek(today, { weekStartsOn }),
      },
      thisMonth: { start: currentMonthStart, end: endOfMonth(today) },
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
      totalAmount: 0,
      count: 0,
    });

    const processExpense = (expense, periodSummary) => {
      const expenseAmount = parseFloat(expense.amount || 0);
      if (isNaN(expenseAmount)) return;
      periodSummary.totalAmount += expenseAmount;
      periodSummary.count += 1;
    };

    const todaySummary = initialPeriodSummary();
    const weekSummary = initialPeriodSummary();
    const monthSummary = initialPeriodSummary();
    const biMonthlySummary = initialPeriodSummary();
    const quarterSummary = initialPeriodSummary();
    const semiAnnualSummary = initialPeriodSummary();

    expenses.forEach((expense) => {
      let expenseDate;
      if (expense.date instanceof Date) {
        expenseDate = expense.date;
      } else if (typeof expense.date === "string") {
        expenseDate = parseISO(expense.date);
      } else if (expense.date && typeof expense.date.toDate === "function") {
        expenseDate = expense.date.toDate();
      } else {
        return;
      }

      if (!isValid(expenseDate)) {
        return;
      }

      if (isWithinInterval(expenseDate, ranges.today))
        processExpense(expense, todaySummary);
      if (isWithinInterval(expenseDate, ranges.thisWeek))
        processExpense(expense, weekSummary);
      if (isWithinInterval(expenseDate, ranges.thisMonth))
        processExpense(expense, monthSummary);
      if (isWithinInterval(expenseDate, ranges.last2Months))
        processExpense(expense, biMonthlySummary);
      if (isWithinInterval(expenseDate, ranges.thisQuarter))
        processExpense(expense, quarterSummary);
      if (isWithinInterval(expenseDate, ranges.last6Months))
        processExpense(expense, semiAnnualSummary);
    });

    return {
      today: todaySummary,
      thisWeek: weekSummary,
      thisMonth: monthSummary,
      last2Months: biMonthlySummary,
      thisQuarter: quarterSummary,
      last6Months: semiAnnualSummary,
    };
  }, [expenses, ranges]);

  return summary;
};
