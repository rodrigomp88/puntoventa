import { createContext, useContext } from "react";

export const UIContext = createContext(null);

export const useUI = () => {
  const context = useContext(UIContext);

  if (context === null) {
    throw new Error("useUI debe ser utilizado dentro de un UIProvider");
  }

  return context;
};
