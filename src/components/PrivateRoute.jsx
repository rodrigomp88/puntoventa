import { useState, useEffect, useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase-config";
import NavbarLayout from "./UI/NavbarLayout";
import GlobalActionButtons from "../components/UI/GlobalActionButtons";
import { UIContext } from "../context/uiContext";
import { useSale } from "../context/saleContext";
import { useExpense } from "../context/expenseContext";
import { ProductContext, useProduct } from "../context/products/productContext";
import SaleAddForm from "../components/Sales/SaleAddForm";
import ExpenseAddForm from "../components/Expenses/ExpenseAddForm";
import ProductAddForm from "../components/Products/ProductAddForm";
import { toast } from "react-toastify";

function PrivateRoute() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const {
    isAddSaleModalOpen,
    openAddSaleModal,
    closeAddSaleModal,
    isAddExpenseModalOpen,
    openAddExpenseModal,
    closeAddExpenseModal,
    isAddProductModalOpen,
    openAddProductModal,
    closeAddProductModal,
  } = useContext(UIContext);

  const { addSale: contextAddSale } = useSale();
  const { addExpense: contextAddExpense } = useExpense();
  const { addProduct: contextAddProduct } = useProduct();
  const { loading: productsLoading } = useContext(ProductContext);

  const [isGlobalSubmitting, setIsGlobalSubmitting] = useState(false);

  const handleGlobalAddSale = async (saleData) => {
    setIsGlobalSubmitting(true);
    await contextAddSale(saleData);
    setIsGlobalSubmitting(false);
  };

  const handleGlobalAddExpense = async (expenseData) => {
    setIsGlobalSubmitting(true);
    await contextAddExpense(expenseData);
    closeAddExpenseModal();
    setIsGlobalSubmitting(false);
  };

  const handleGlobalAddProduct = async (productData, files) => {
    setIsGlobalSubmitting(true);
    try {
      await contextAddProduct(productData, files);
      toast.success("Producto creado exitosamente!");
      closeAddProductModal();
    } catch (error) {
      toast.error(`Error al crear producto: ${error.message}`);
    } finally {
      setIsGlobalSubmitting(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading || productsLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
        Cargando aplicación...
      </div>
    );
  }

  return currentUser ? (
    <>
      <NavbarLayout>
        <Outlet />
      </NavbarLayout>

      <GlobalActionButtons
        onAddSaleClick={openAddSaleModal}
        onAddExpenseClick={openAddExpenseModal}
        onAddProductClick={openAddProductModal}
      />

      {isAddSaleModalOpen && (
        <SaleAddForm
          showModal={isAddSaleModalOpen}
          setShowModal={closeAddSaleModal}
          onAddSale={handleGlobalAddSale}
          isSubmitting={isGlobalSubmitting}
        />
      )}

      {isAddExpenseModalOpen && (
        <ExpenseAddForm
          showModal={isAddExpenseModalOpen}
          setShowModal={closeAddExpenseModal}
          onAddExpense={handleGlobalAddExpense}
          isSubmitting={isGlobalSubmitting}
        />
      )}

      {isAddProductModalOpen && (
        <ProductAddForm
          showModal={isAddProductModalOpen}
          setShowModal={closeAddProductModal}
          handleAddProduct={handleGlobalAddProduct}
          isLoading={isGlobalSubmitting}
        />
      )}
    </>
  ) : (
    <Navigate to="/" replace />
  );
}

export default PrivateRoute;
