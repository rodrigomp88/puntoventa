import { useState, useEffect } from "react";
import { saleService } from "./saleService";
import { SaleContext } from "./saleContext";
import { useProduct } from "./products/productContext";
import { toast } from "react-toastify";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase-config";

export const SaleProvider = ({ children }) => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const { products } = useProduct();

  useEffect(() => {
    const salesQuery = query(
      collection(db, import.meta.env.VITE_DB_NAME_SALES),
      orderBy("date", "desc")
    );

    const unsubscribe = onSnapshot(salesQuery, (snapshot) => {
      const salesData = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: data.date?.toDate?.() || new Date(data.date),
        };
      });
      setSales(salesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const addSale = async (saleData) => {
    try {
      if (typeof saleData.total !== "number" || isNaN(saleData.total)) {
        throw new Error("El total de la venta no es un número válido.");
      }
      const newSale = await saleService.addSale(saleData);
      toast.success("Venta creada exitosamente!");
      return newSale;
    } catch (error) {
      toast.error("Error al crear la venta: " + error.message);
      throw error;
    }
  };

  const updateSale = async (saleId, saleData) => {
    try {
      const updatedSale = await saleService.updateSale(saleId, saleData);
      toast.success("Venta actualizada exitosamente!");
      return updatedSale;
    } catch (error) {
      toast.error("Error al actualizar la venta: " + error.message);
      throw error;
    }
  };

  const deleteSale = async (saleId) => {
    try {
      await saleService.deleteSale(saleId);
      toast.success("Venta eliminada exitosamente!");
    } catch (error) {
      toast.error("Error al eliminar la venta: " + error.message);
      throw error;
    }
  };

  const calculateSaleTotal = (items, globalDiscountPercentage = 0) => {
    if (!items || items.length === 0) {
      return {
        subtotal: 0,
        totalItemDiscount: 0,
        subtotalAfterItemDiscounts: 0,
        globalDiscountAmount: 0,
        totalDiscount: 0,
        finalTotal: 0,
        itemsWithDetails: [],
      };
    }

    let subtotal = 0;
    let totalItemDiscount = 0;

    const itemsWithDetails = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product && !item.unitPrice)
        return {
          ...item,
          originalItemPrice: 0,
          itemDiscountAmount: 0,
          itemFinalPrice: 0,
          unitPrice: 0,
          productName: item.productName || "Desconocido",
          itemDiscountPercentage: 0,
        };

      const unitPrice = item.unitPrice || product?.price || 0;
      const productName = item.productName || product?.name || "Desconocido";
      const itemDiscountPercentage =
        parseFloat(item.itemDiscountPercentage) || 0;

      const originalItemPrice = unitPrice * item.quantity;
      let itemDiscountAmount = 0;

      if (itemDiscountPercentage > 0) {
        itemDiscountAmount = originalItemPrice * (itemDiscountPercentage / 100);
      }

      const itemFinalPrice = originalItemPrice - itemDiscountAmount;
      subtotal += originalItemPrice;
      totalItemDiscount += itemDiscountAmount;

      return {
        ...item,
        unitPrice,
        productName,
        originalItemPrice,
        itemDiscountPercentage,
        itemDiscountAmount,
        itemFinalPrice,
      };
    });

    let globalDiscountAmount = 0;
    const subtotalAfterItemDiscounts = subtotal - totalItemDiscount;
    const numericGlobalDiscountPercentage =
      parseFloat(globalDiscountPercentage) || 0;

    if (numericGlobalDiscountPercentage > 0) {
      globalDiscountAmount =
        subtotalAfterItemDiscounts * (numericGlobalDiscountPercentage / 100);
    }

    const finalTotal = subtotalAfterItemDiscounts - globalDiscountAmount;
    const totalDiscount = totalItemDiscount + globalDiscountAmount;

    return {
      subtotal,
      totalItemDiscount,
      subtotalAfterItemDiscounts,
      globalDiscountPercentage: numericGlobalDiscountPercentage,
      globalDiscountAmount,
      totalDiscount,
      finalTotal,
      itemsWithDetails,
    };
  };

  return (
    <SaleContext.Provider
      value={{
        sales,
        loading,
        addSale,
        updateSale,
        deleteSale,
        calculateSaleTotal,
      }}
    >
      {children}
    </SaleContext.Provider>
  );
};

export default SaleProvider;
