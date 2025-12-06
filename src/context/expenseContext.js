import { createContext, useContext } from "react";

export const ExpenseContext = createContext({
  expenses: [],
  loading: true,
  addExpense: async () => {},
  updateExpense: async () => {},
  deleteExpense: async () => {},
});

export const useExpense = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error("useExpense debe usarse dentro de un ExpenseProvider");
  }
  return context;
};
