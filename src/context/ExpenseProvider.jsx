import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../firebase-config";
import { ExpenseContext } from "./expenseContext";
import { expenseService } from "./expenseService";

export const ExpenseProvider = ({ children }) => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const expensesCollectionRef = collection(
      db,
      import.meta.env.VITE_DB_NAME_EXPENSES
    );
    const q = query(expensesCollectionRef, orderBy("date", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const expensesData = snapshot.docs
          .map((docSnapshot) => {
            const data = docSnapshot.data();
            let expenseDate = null;
            if (data.date && typeof data.date.toDate === "function") {
              expenseDate = data.date.toDate();
            } else if (data.date) {
              expenseDate = new Date(data.date);
            }
            return {
              id: docSnapshot.id,
              ...data,
              date: expenseDate,
              amount: parseFloat(data.amount) || 0,
            };
          })
          .filter((expense) => expense.date && !isNaN(expense.date.getTime()));
        setExpenses(expensesData);
        setLoading(false);
      },
      (error) => {
        console.error("Error al obtener los gastos en tiempo real:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addExpense = async (expenseData) => {
    try {
      const newExpense = await expenseService.addExpense(expenseData);
      return newExpense;
    } catch (error) {
      console.error("Error adding expense in provider:", error);
      throw error;
    }
  };

  const updateExpense = async (expenseId, expenseData) => {
    try {
      const updatedExpense = await expenseService.updateExpense(
        expenseId,
        expenseData
      );
      return updatedExpense;
    } catch (error) {
      console.error("Error updating expense in provider:", error);
      throw error;
    }
  };

  const deleteExpense = async (expenseId) => {
    try {
      await expenseService.deleteExpense(expenseId);
    } catch (error) {
      console.error("Error deleting expense in provider:", error);
      throw error;
    }
  };

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        loading,
        addExpense,
        updateExpense,
        deleteExpense,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};
