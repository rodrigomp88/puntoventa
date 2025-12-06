import { useMemo } from "react";

export const useProductSummary = (
  products = [],
  sales = [],
  { lowStockThreshold = 5, topItemsCount = 3 } = {}
) => {
  const summary = useMemo(() => {
    if (!products || products.length === 0) {
      const emptyState = {
        count: 0,
        topItems: [],
        color: "text-slate-700 dark:text-slate-200",
      };
      return {
        totalProducts: emptyState,
        visibleProducts: emptyState,
        hiddenProducts: emptyState,
        inMenuProducts: emptyState,
        outOfStock: emptyState,
        lowStock: emptyState,
        bestSellers: emptyState,
        slowMovers: emptyState,
      };
    }

    const visibleProducts = products.filter((p) => p.isVisible);
    const hiddenProducts = products.filter((p) => !p.isVisible);
    const inMenuProducts = products.filter((p) => p.isInMenu);

    // --- CORRECCIÓN AQUÍ ---
    // Se ha cambiado 'p.stock' por 'p.quantity' para que coincida con el resto de tu app.
    const outOfStock = products.filter((p) => p.quantity === 0);
    const lowStock = products.filter(
      (p) => p.quantity > 0 && p.quantity <= lowStockThreshold
    );
    // --- FIN DE LA CORRECCIÓN ---

    const salesByProduct = sales.reduce((acc, sale) => {
      sale.items.forEach((item) => {
        acc[item.productId] = (acc[item.productId] || 0) + item.quantity;
      });
      return acc;
    }, {});

    const productsWithSales = Object.keys(salesByProduct)
      .map((productId) => {
        const product = products.find((p) => p.id === productId);
        return product
          ? { ...product, totalSold: salesByProduct[productId] }
          : null;
      })
      .filter(Boolean);

    const sortedBySales = [...productsWithSales].sort(
      (a, b) => b.totalSold - a.totalSold
    );
    const bestSellers = sortedBySales.slice(0, topItemsCount);

    const soldProductIds = new Set(productsWithSales.map((p) => p.id));
    const slowMovers = products
      .filter((p) => !soldProductIds.has(p))
      .slice(0, topItemsCount);

    return {
      totalProducts: {
        count: products.length,
        topItems: [],
        color: "text-slate-700 dark:text-slate-200",
      },
      visibleProducts: {
        count: visibleProducts.length,
        topItems: visibleProducts.slice(0, topItemsCount),
        color: "text-cyan-500 dark:text-cyan-400",
      },
      hiddenProducts: {
        count: hiddenProducts.length,
        topItems: hiddenProducts.slice(0, topItemsCount),
        color: "text-gray-500 dark:text-gray-400",
      },
      inMenuProducts: {
        count: inMenuProducts.length,
        topItems: inMenuProducts.slice(0, topItemsCount),
        color: "text-purple-500 dark:text-purple-400",
      },
      outOfStock: {
        count: outOfStock.length,
        topItems: outOfStock.slice(0, topItemsCount),
        color: "text-red-500 dark:text-red-400",
      },
      lowStock: {
        count: lowStock.length,
        topItems: lowStock.slice(0, topItemsCount),
        color: "text-yellow-500 dark:text-yellow-400",
      },
      bestSellers: {
        count: sortedBySales.length,
        topItems: bestSellers,
        color: "text-green-500 dark:text-green-400",
      },
      slowMovers: {
        count: products.length - soldProductIds.size,
        topItems: slowMovers,
        color: "text-blue-500 dark:text-blue-400",
      },
    };
  }, [products, sales, lowStockThreshold, topItemsCount]);

  return summary;
};
