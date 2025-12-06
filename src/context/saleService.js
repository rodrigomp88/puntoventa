import { collection, doc, runTransaction, Timestamp } from "firebase/firestore";
import { db } from "../firebase-config";

export const saleService = {
  addSale: async (sale) => {
    let saleId;
    await runTransaction(db, async (transaction) => {
      const productUpdates = await Promise.all(
        sale.items.map(async (item) => {
          const productRef = doc(
            db,
            import.meta.env.VITE_DB_NAME_PRODUCTS,
            item.productId
          );
          const productDoc = await transaction.get(productRef);
          return { productRef, productDoc, item };
        })
      );
      productUpdates.forEach(({ productDoc, item }) => {
        if (!productDoc.exists()) {
          throw new Error(
            `Producto no encontrado: ${item.productName || item.productId}`
          );
        }
        const productData = productDoc.data();
        if (productData.quantity < item.quantity) {
          throw new Error(
            `Stock insuficiente para: ${productData.name} (Solicitado: ${item.quantity}, Disponible: ${productData.quantity})`
          );
        }
      });
      productUpdates.forEach(({ productRef, productDoc, item }) => {
        const newQuantity = productDoc.data().quantity - item.quantity;
        transaction.update(productRef, { quantity: newQuantity });
      });
      const saleCollectionRef = collection(
        db,
        import.meta.env.VITE_DB_NAME_SALES
      );
      const newSaleDocRef = doc(saleCollectionRef);
      saleId = newSaleDocRef.id;
      const saleToSave = {
        id: saleId,
        items: sale.items.map((it) => ({
          productId: it.productId,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          productName: it.productName,
          itemDiscountPercentage: it.itemDiscountPercentage || 0,
          itemSubtotal: it.itemSubtotal,
          itemDiscountAmount: it.itemDiscountAmount,
          itemFinalPrice: it.itemFinalPrice,
        })),
        description: sale.description || "",
        payment: sale.payment,
        status: sale.status,
        subtotal: sale.subtotal,
        totalItemDiscount: sale.totalItemDiscount,
        globalDiscount: {
          percentage: sale.globalDiscount.percentage || 0,
          amount: sale.globalDiscount.amount || 0,
        },
        totalDiscount: sale.totalDiscount,
        total: sale.total,
        date: Timestamp.fromDate(sale.date || new Date()),
      };
      transaction.set(newSaleDocRef, saleToSave);
    });
    return { id: saleId, ...sale };
  },

  updateSale: async (id, updatedSaleData) => {
    await runTransaction(db, async (transaction) => {
      const saleRef = doc(db, import.meta.env.VITE_DB_NAME_SALES, id);
      const saleDoc = await transaction.get(saleRef);

      if (!saleDoc.exists()) {
        throw new Error("Venta no encontrada para actualizar.");
      }
      const originalSaleData = saleDoc.data();

      const stockAdjustments = {};
      (originalSaleData.items || []).forEach((item) => {
        stockAdjustments[item.productId] =
          (stockAdjustments[item.productId] || 0) + item.quantity;
      });
      (updatedSaleData.items || []).forEach((item) => {
        stockAdjustments[item.productId] =
          (stockAdjustments[item.productId] || 0) - item.quantity;
      });

      for (const productId in stockAdjustments) {
        if (stockAdjustments[productId] !== 0) {
          const productRef = doc(
            db,
            import.meta.env.VITE_DB_NAME_PRODUCTS,
            productId
          );
          const productDoc = await transaction.get(productRef);
          if (!productDoc.exists()) {
            const productNameInSale =
              originalSaleData.items.find((i) => i.productId === productId)
                ?.productName ||
              updatedSaleData.items.find((i) => i.productId === productId)
                ?.productName ||
              `ID ${productId}`;
            throw new Error(
              `Producto ${productNameInSale} no encontrado al ajustar stock.`
            );
          }
          const currentStock = productDoc.data().quantity;
          const newStock = currentStock + stockAdjustments[productId];
          if (newStock < 0) {
            throw new Error(
              `Stock insuficiente para ${
                productDoc.data().name
              } tras la actualización. Necesitaría: ${Math.abs(
                stockAdjustments[productId]
              )}, Disponible (antes del cambio): ${
                currentStock - stockAdjustments[productId] > 0
                  ? currentStock
                  : currentStock +
                    originalSaleData.items.find(
                      (i) => i.productId === productId
                    ).quantity
              }`
            );
          }
          transaction.update(productRef, { quantity: newStock });
        }
      }

      const dataToUpdate = { ...updatedSaleData };
      delete dataToUpdate.id;

      transaction.update(saleRef, {
        ...dataToUpdate,
        date: updatedSaleData.date
          ? Timestamp.fromDate(new Date(updatedSaleData.date))
          : originalSaleData.date,
      });
    });
    return { id, ...updatedSaleData };
  },

  deleteSale: async (saleId) => {
    await runTransaction(db, async (transaction) => {
      const saleRef = doc(db, import.meta.env.VITE_DB_NAME_SALES, saleId);
      const saleDoc = await transaction.get(saleRef);
      if (!saleDoc.exists()) throw new Error("La venta a eliminar no existe.");
      const items = saleDoc.data().items;
      for (const item of items) {
        const productRef = doc(
          db,
          import.meta.env.VITE_DB_NAME_PRODUCTS,
          item.productId
        );
        const productDoc = await transaction.get(productRef);
        if (productDoc.exists()) {
          const newQuantity = productDoc.data().quantity + item.quantity;
          transaction.update(productRef, { quantity: newQuantity });
        } else {
          console.warn(
            `Producto con ID ${item.productId} no encontrado al restaurar stock para la venta ${saleId}.`
          );
        }
      }
      transaction.delete(saleRef);
    });
    return saleId;
  },
};
