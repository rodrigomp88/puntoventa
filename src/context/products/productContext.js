import { createContext, useContext } from "react";

export const ProductContext = createContext(null);

export const useProduct = () => {
  const context = useContext(ProductContext);
  if (context === null) {
    throw new Error("useProduct debe usarse dentro de un ProductProvider");
  }
  return context;
};
