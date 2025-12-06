import { createContext, useContext } from "react";

export const SaleContext = createContext({
  sales: [],
  loading: true,
  addSale: async () => {},
  updateSale: async () => {},
  deleteSale: async () => {},
  calculateSaleTotal: () => ({
    subtotal: 0,
    totalItemDiscount: 0,
    subtotalAfterItemDiscounts: 0,
    globalDiscountAmount: 0,
    totalDiscount: 0,
    finalTotal: 0,
    itemsWithDetails: [],
  }),
});

export const useSale = () => {
  const context = useContext(SaleContext);
  if (!context) {
    throw new Error("useSale debe usarse dentro de un SaleProvider");
  }
  return context;
};
