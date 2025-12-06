import { useState, useEffect, useCallback } from "react";
import { ProductContext } from "./productContext";
import * as productService from "./productService";

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = productService.subscribeToProducts((productsData) => {
      setProducts(productsData);
      if (loading) setLoading(false);
    });

    return () => unsubscribe();
  }, [loading]);

  const addProduct = useCallback(async (productData, files) => {
    return await productService.addProduct(productData, files);
  }, []);

  const updateProduct = useCallback(
    async (productData, newFiles, imagesToDelete) => {
      return await productService.updateProduct(
        productData,
        newFiles,
        imagesToDelete
      );
    },
    []
  );

  const deleteProduct = useCallback(async (productId) => {
    return await productService.deleteProduct(productId);
  }, []);

  const value = {
    products,
    loading,
    addProduct,
    updateProduct,
    deleteProduct,
  };

  return (
    <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
  );
};
