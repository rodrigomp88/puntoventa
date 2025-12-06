import { useContext } from "react";
import { CopaDeLaAmistadContext } from "./CopaDeLaAmistadContext";

export const useCopaDeLaAmistad = () => {
  const context = useContext(CopaDeLaAmistadContext);
  if (context === null) {
    throw new Error(
      "useCopaDeLaAmistad debe usarse dentro de un CopaDeLaAmistadProvider"
    );
  }
  return context;
};
