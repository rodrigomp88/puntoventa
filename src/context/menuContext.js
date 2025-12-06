import { createContext, useContext } from "react";

export const MenuContext = createContext({
  menus: [],
  loading: true,
  addMenu: async () => {},
  updateMenu: async () => {},
  deleteMenu: async () => {},
});

export const useMenu = () => {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error("useMenu debe usarse dentro de un MenuProvider");
  }
  return context;
};
