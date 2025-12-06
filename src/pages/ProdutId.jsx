import { useContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
  FaClipboard,
  FaEye,
  FaImage,
  FaPenToSquare,
  FaRegTrashCan,
  FaBoxOpen,
  FaDollarSign,
  FaTags,
  FaFile,
  FaStar,
} from "react-icons/fa6";
import { FaCheckCircle, FaTimes } from "react-icons/fa";
import { ProductContext } from "../context/products/productContext";
import { CategoryContext } from "../context/categoryContext";
import FullScreenModal from "../components/UI/FullScreenModal";
import ProductEditForm from "../components/Products/ProductEditForm";

function ProductId({ isOpen, onClose, productId }) {
  const {
    products,
    loading: productsLoading,
    deleteProduct,
    updateProduct,
  } = useContext(ProductContext);
  const { categories: allCategories, loading: catsLoading } =
    useContext(CategoryContext);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (productId && products.length > 0) {
      const foundProduct = products.find((p) => p.id === productId);
      setSelectedProduct(foundProduct);
    }
  }, [productId, products]);

  const handleOpenEditModal = () => {
    if (selectedProduct) setShowEditModal(true);
  };

  const handleActualUpdateProduct = async (
    updatedData,
    newFiles,
    imagesToDelete
  ) => {
    await updateProduct(updatedData, newFiles, imagesToDelete);
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "¡No podrás revertir esta acción!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (result.isConfirmed) {
      try {
        await deleteProduct(selectedProduct.id);
        toast.success("Producto eliminado exitosamente!");
        onClose();
      } catch (error) {
        toast.error(error.message || "Error al eliminar el producto.");
      }
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() =>
        toast.info("ID copiado", { autoClose: 1200, position: "bottom-center" })
      )
      .catch(() => toast.error("No se pudo copiar el ID."));
  };

  if (!isOpen) return null;

  const isLoading = productsLoading || catsLoading;

  if (isLoading && !selectedProduct) {
    return (
      <FullScreenModal
        isOpen={true}
        onClose={onClose}
        title="Cargando Producto..."
      >
        <div className="p-6 text-center">Cargando detalles...</div>
      </FullScreenModal>
    );
  }

  if (!selectedProduct) {
    return (
      <FullScreenModal isOpen={true} onClose={onClose} title="Error">
        <div className="p-6 text-center text-red-500">
          Producto no encontrado.
        </div>
      </FullScreenModal>
    );
  }

  const productCategories = (selectedProduct.categoryIds || [])
    .map((id) => allCategories.find((c) => c.id === id)?.name)
    .filter(Boolean);

  const modalTitle = (
    <div className="flex flex-col">
      <span className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100">
        {selectedProduct.name}
      </span>
      <div
        className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center cursor-pointer hover:text-blue-500 group"
        onClick={() => copyToClipboard(selectedProduct.id)}
        title="Copiar ID completo"
      >
        ID: {selectedProduct.id}
        <FaClipboard className="ml-1.5 group-hover:text-blue-500" size={10} />
      </div>
    </div>
  );

  const footerModalContent = (
    <div className="flex flex-col sm:flex-row sm:justify-end sm:space-x-2 space-y-2 sm:space-y-0 w-full">
      <button
        onClick={handleOpenEditModal}
        className="btn-primary flex items-center justify-center"
      >
        <FaPenToSquare className="mr-2" /> Editar
      </button>
      <button
        onClick={handleDeleteProduct}
        className="btn-danger flex items-center justify-center"
      >
        <FaRegTrashCan className="mr-2" /> Eliminar
      </button>
      <button
        onClick={onClose}
        className="btn-secondary flex items-center justify-center"
      >
        Cerrar
      </button>
    </div>
  );

  return (
    <>
      <FullScreenModal
        isOpen={isOpen && !showEditModal}
        onClose={onClose}
        title={modalTitle}
        footerContent={footerModalContent}
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center">
                <FaImage className="mr-2 text-sky-600 dark:text-sky-400" />{" "}
                Galería de Imágenes
              </h3>
              {selectedProduct.imageUrls &&
              selectedProduct.imageUrls.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {selectedProduct.imageUrls.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`Imagen ${index + 1} de ${selectedProduct.name}`}
                      className="w-full h-32 object-cover rounded-md border-2 border-slate-200 dark:border-slate-700"
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                  No hay imágenes para este producto.
                </div>
              )}
            </div>
            {selectedProduct.description && (
              <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2 flex items-center">
                  <FaFile className="mr-2 text-indigo-600 dark:text-indigo-400" />{" "}
                  Descripción
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                  {selectedProduct.description}
                </p>
              </div>
            )}
          </div>
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
                Detalles
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center justify-between">
                  <span className="flex items-center text-slate-600 dark:text-slate-400">
                    <FaBoxOpen className="mr-2" />
                    Stock
                  </span>
                  <span
                    className={`font-bold ${
                      selectedProduct.quantity === 0 ? "text-red-500" : ""
                    }`}
                  >
                    {selectedProduct.quantity}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center text-slate-600 dark:text-slate-400">
                    <FaDollarSign className="mr-2" />
                    Precio
                  </span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {selectedProduct.price?.toLocaleString("es-AR", {
                      style: "currency",
                      currency: "ARS",
                    })}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center text-slate-600 dark:text-slate-400">
                    <FaEye className="mr-2" />
                    Visible E-commerce
                  </span>
                  <span>
                    {selectedProduct.isVisible ? (
                      <FaCheckCircle className="text-green-500" />
                    ) : (
                      <FaTimes className="text-red-500" />
                    )}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center text-slate-600 dark:text-slate-400">
                    <FaStar className="mr-2" />
                    En Menú Rápido
                  </span>
                  <span>
                    {selectedProduct.isInMenu ? (
                      <FaCheckCircle className="text-green-500" />
                    ) : (
                      <FaTimes className="text-red-500" />
                    )}
                  </span>
                </li>
              </ul>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center">
                <FaTags className="mr-2 text-cyan-600 dark:text-cyan-400" />{" "}
                Categorías
              </h3>
              {productCategories.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {productCategories.map((name) => (
                    <span
                      key={name}
                      className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 text-xs rounded-full"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Sin categorías asignadas.
                </p>
              )}
            </div>
          </div>
        </div>
      </FullScreenModal>
      {showEditModal && selectedProduct && (
        <ProductEditForm
          product={selectedProduct}
          showEditModal={showEditModal}
          setShowEditModal={setShowEditModal}
          handleUpdateProduct={handleActualUpdateProduct}
        />
      )}
    </>
  );
}

export default ProductId;
