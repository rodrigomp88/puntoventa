import { useMemo } from "react";
import { useProduct } from "../../context/products/productContext";
import { useCategory } from "../../context/categoryContext";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
  FaPenToSquare,
  FaRegTrashCan,
  FaImage,
  FaEye,
  FaEyeSlash,
  FaList,
  FaClipboard,
} from "react-icons/fa6";
import { FaStream } from "react-icons/fa";

function ProductItem({ product, handleEditProduct, handleOpenDetailModal }) {
  const { deleteProduct } = useProduct();
  const { categories: allCategories, loading: loadingCategories } =
    useCategory();

  const productCategoryNames = useMemo(() => {
    if (!product) return null;
    if (loadingCategories) {
      return <span className="text-xs italic">Cargando...</span>;
    }
    if (!product.categoryIds || product.categoryIds.length === 0) {
      return <span className="text-xs italic text-red-500">Sin categoría</span>;
    }

    const names = product.categoryIds
      .map((catId) => {
        const category = allCategories.find((c) => c.id === catId);
        return category ? category.name : null;
      })
      .filter(Boolean);

    if (names.length === 0) {
      return (
        <span className="text-xs italic">Categoría(s) no encontrada(s)</span>
      );
    }
    return (
      <div className="flex flex-wrap gap-1 justify-end md:justify-start">
        {names.map((name, index) => (
          <span
            key={index}
            className="text-xs bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full"
          >
            {name}
          </span>
        ))}
      </div>
    );
  }, [product, allCategories, loadingCategories]);

  if (!product) {
    return null;
  }

  const copyToClipboard = (text) => {
    if (!text) return;
    navigator.clipboard
      .writeText(text)
      .then(() =>
        toast.info("ID de producto copiado", {
          autoClose: 1200,
          position: "bottom-center",
        })
      )
      .catch((err) => toast.error("No se pudo copiar el ID." + err));
  };

  const handleDeleteProduct = async (productId) => {
    if (!productId) return;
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
        await deleteProduct(productId);
        toast.success("Producto eliminado exitosamente!");
      } catch (error) {
        toast.error(
          `Error al eliminar el producto: ${
            error.message || "Inténtalo de nuevo."
          }`
        );
      }
    }
  };

  let rowClass =
    "block md:table-row bg-white dark:bg-slate-800 rounded-lg shadow-md md:shadow-none md:bg-transparent md:dark:bg-transparent md:hover:bg-slate-50 md:dark:hover:bg-slate-700/50";
  if (product.quantity === 0) {
    rowClass += " opacity-70 dark:opacity-60";
  }

  const firstImageUrl =
    product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls[0]
      : null;

  let stockBadgeClass =
    "absolute -top-2 -right-2 text-xs font-bold text-white px-1.5 py-0.5 rounded-full shadow-md border-2 border-white dark:border-slate-800";
  if (product.quantity === 0) {
    stockBadgeClass += " bg-red-500";
  } else if (product.quantity <= 5) {
    stockBadgeClass += " bg-orange-500";
  } else {
    stockBadgeClass += " bg-green-500";
  }

  return (
    <tr className={rowClass}>
      <td data-label="Producto" className="px-6 py-4 align-middle">
        <div className="flex items-center space-x-4">
          <div className="relative flex-shrink-0">
            {firstImageUrl ? (
              <img
                src={firstImageUrl}
                alt={product.name}
                className="h-20 w-20 md:h-12 md:w-12 rounded-md object-cover border border-slate-300 dark:border-slate-600"
              />
            ) : (
              <div className="h-20 w-20 md:h-12 md:w-12 rounded-md bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-500">
                <FaImage size={20} />
              </div>
            )}
            <span
              className={stockBadgeClass}
              title={`Stock: ${product.quantity}`}
            >
              {product.quantity}
            </span>
          </div>
          <div className="flex flex-col items-end md:items-start">
            <span
              className={`font-medium dark:text-gray-100 ${
                product.quantity === 0 ? "text-red-500 dark:text-red-400" : ""
              }`}
            >
              {product.name}
            </span>
            <div className="flex items-center space-x-2 mt-1">
              <span
                className="text-xs text-slate-500 dark:text-slate-400 group cursor-pointer hover:text-blue-500 dark:hover:text-blue-400"
                onClick={() => copyToClipboard(product.id)}
                title="Copiar ID completo"
              >
                #{product.id?.slice(-5).toUpperCase() || "S/ID"}
                <FaClipboard className="inline-block ml-1 opacity-50 group-hover:opacity-100 transition" />
              </span>
              <span className="text-slate-300 dark:text-slate-600">|</span>
              {product.isVisible ? (
                <FaEye
                  className="text-green-500"
                  title="Visible en Ecommerce"
                />
              ) : (
                <FaEyeSlash
                  className="text-yellow-400"
                  title="Oculto en Ecommerce"
                />
              )}
              {product.isInMenu ? (
                <FaStream className="text-blue-500" title="En Menú Rápido" />
              ) : (
                <FaList className="text-yellow-400" title="No en Menú Rápido" />
              )}
            </div>
          </div>
        </div>
      </td>
      <td data-label="Categorías" className="px-6 py-4 align-middle text-sm">
        {productCategoryNames}
      </td>
      <td
        data-label="Precio"
        className="px-6 py-4 align-middle font-semibold text-lg md:text-base dark:text-gray-100 md:text-right"
      >
        {`$${product.price?.toFixed(2) ?? "0.00"}`}
      </td>
      <td data-label="Acciones" className="px-6 py-4 align-middle">
        <div className="flex justify-end md:justify-center items-center space-x-1">
          <button
            className="p-2 text-sky-600 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300 rounded hover:bg-slate-100 dark:hover:bg-slate-600"
            onClick={() => handleOpenDetailModal(product.id)}
            title="Ver Detalles"
          >
            <FaEye />
          </button>
          <button
            className="p-2 text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-300 rounded hover:bg-slate-100 dark:hover:bg-slate-600"
            onClick={() => handleEditProduct(product)}
            title="Editar Producto"
          >
            <FaPenToSquare />
          </button>
          <button
            className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 rounded hover:bg-slate-100 dark:hover:bg-slate-600"
            onClick={() => handleDeleteProduct(product.id)}
            title="Eliminar Producto"
          >
            <FaRegTrashCan />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default ProductItem;
