import { createContext, useContext } from "react";

export const CategoryContext = createContext({
  categories: [],
  loading: true,
  addCategory: async () => {},
  updateCategory: async () => {},
  deleteCategory: async () => {},
});

export const useCategory = () => {
  const context = useContext(CategoryContext);
  if (!context) {
    throw new Error("useCategory debe usarse dentro de un CategoryProvider");
  }
  return context;
};
