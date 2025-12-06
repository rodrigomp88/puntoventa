import { useState, useEffect, useCallback } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase-config";
import { CategoryContext } from "./categoryContext";

const CATEGORIES_COLLECTION_NAME =
  import.meta.env.VITE_DB_NAME_CATEGORIES || "categories";

export const CategoryProvider = ({ children }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const categoriesCollection = collection(db, CATEGORIES_COLLECTION_NAME);
    const q = query(categoriesCollection, orderBy("name"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const categoriesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setCategories(categoriesData);
        setLoading(false);
      },
      (error) => {
        console.error("Error al obtener las categorías:", error);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const addCategory = useCallback(async (categoryData) => {
    try {
      const docRef = await addDoc(
        collection(db, CATEGORIES_COLLECTION_NAME),
        categoryData
      );
      return { id: docRef.id, ...categoryData };
    } catch (error) {
      console.error("Error añadiendo categoría:", error);
      throw error;
    }
  }, []);

  const updateCategory = useCallback(async (categoryId, categoryData) => {
    if (!categoryId) throw new Error("ID de categoría inválido");
    try {
      const categoryRef = doc(db, CATEGORIES_COLLECTION_NAME, categoryId);
      await updateDoc(categoryRef, categoryData);
    } catch (error) {
      console.error("Error actualizando categoría:", error);
      throw error;
    }
  }, []);

  const deleteCategory = useCallback(async (categoryId) => {
    if (!categoryId) throw new Error("ID de categoría inválido");
    try {
      const categoryRef = doc(db, CATEGORIES_COLLECTION_NAME, categoryId);
      await deleteDoc(categoryRef);
    } catch (error) {
      console.error("Error eliminando categoría:", error);
      throw error;
    }
  }, []);

  return (
    <CategoryContext.Provider
      value={{
        categories,
        loading,
        addCategory,
        updateCategory,
        deleteCategory,
      }}
    >
      {children}
    </CategoryContext.Provider>
  );
};
