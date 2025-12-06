import { db } from "../firebase-config";
import {
  addDoc,
  collection,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp,
} from "firebase/firestore";

export const expenseService = {
  addExpense: async (expense) => {
    const dataToSave = {
      ...expense,
      date:
        expense.date instanceof Date
          ? Timestamp.fromDate(expense.date)
          : Timestamp.now(),
      amount: parseFloat(expense.amount) || 0,
    };
    const docRef = await addDoc(
      collection(db, import.meta.env.VITE_DB_NAME_EXPENSES),
      dataToSave
    );
    return { id: docRef.id, ...expense };
  },

  updateExpense: async (expenseId, expenseData) => {
    if (!expenseId) throw new Error("ID de gasto inválido");

    const expenseRef = doc(
      db,
      import.meta.env.VITE_DB_NAME_EXPENSES,
      expenseId
    );

    const dataToUpdate = {
      ...expenseData,
      date:
        expenseData.date instanceof Date
          ? Timestamp.fromDate(expenseData.date)
          : Timestamp.now(),
      amount: parseFloat(expenseData.amount) || 0,
    };

    await updateDoc(expenseRef, dataToUpdate);
    return { id: expenseId, ...expenseData };
  },

  deleteExpense: async (expenseId) => {
    const expenseRef = doc(
      db,
      import.meta.env.VITE_DB_NAME_EXPENSES,
      expenseId
    );
    await deleteDoc(expenseRef);
    return expenseId;
  },
};
