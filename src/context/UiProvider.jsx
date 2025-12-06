import { useCallback, useState } from "react";
import { UIContext } from "./uiContext";

export const UIProvider = ({ children }) => {
  const [isAddSaleModalOpen, setIsAddSaleModalOpen] = useState(false);
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);

  const openAddSaleModal = useCallback(() => setIsAddSaleModalOpen(true), []);
  const closeAddSaleModal = useCallback(() => setIsAddSaleModalOpen(false), []);

  const openAddExpenseModal = useCallback(
    () => setIsAddExpenseModalOpen(true),
    []
  );
  const closeAddExpenseModal = useCallback(
    () => setIsAddExpenseModalOpen(false),
    []
  );

  const openAddProductModal = useCallback(
    () => setIsAddProductModalOpen(true),
    []
  );
  const closeAddProductModal = useCallback(
    () => setIsAddProductModalOpen(false),
    []
  );

  const value = {
    isAddSaleModalOpen,
    openAddSaleModal,
    closeAddSaleModal,
    isAddExpenseModalOpen,
    openAddExpenseModal,
    closeAddExpenseModal,
    isAddProductModalOpen,
    openAddProductModal,
    closeAddProductModal,
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
};
