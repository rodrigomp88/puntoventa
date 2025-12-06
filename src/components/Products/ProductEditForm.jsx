import { useEffect, useState, useMemo, useRef } from "react";
import FullScreenModal from "../UI/FullScreenModal";
import { toast } from "react-toastify";
import {
  FaTrash,
  FaImage,
  FaTimesCircle,
  FaEye,
  FaStream,
  FaCheck,
} from "react-icons/fa";
import { useCategory } from "../../context/categoryContext";

const MAX_IMAGES = 3;

const CategorySelectorPill = ({ category, isSelected, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    className={`
      flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border
      transition-all duration-200
      ${
        isSelected
          ? "bg-lime-600 text-white border-lime-700 shadow-md transform scale-105"
          : "bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-primary-50 dark:hover:bg-primary-900/50 hover:border-primary-400 dark:hover:border-primary-600 hover:text-primary-600 dark:hover:text-primary-200"
      }
    `}
  >
    {isSelected && <FaCheck size={12} />}
    <span>{category.name}</span>
  </button>
);

const ProductEditForm = ({
  showEditModal,
  setShowEditModal,
  product,
  handleUpdateProduct,
  isUpdating,
}) => {
  const { categories: allCategories, loading: loadingCategories } =
    useCategory();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [stockAdjustment, setStockAdjustment] = useState(0);
  const [existingImageUrls, setExistingImageUrls] = useState([]);
  const [imagesToDelete, setImagesToDelete] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isVisible, setIsVisible] = useState(true);
  const [isInMenu, setIsInMenu] = useState(false);
  const previewUrlsToRevokeRef = useRef([]);

  useEffect(() => {
    previewUrlsToRevokeRef.current = previews;
  }, [previews]);

  useEffect(() => {
    if (showEditModal && product) {
      setName(product.name || "");
      setDescription(product.description || "");
      setPrice(product.price ?? "");
      setSelectedCategoryIds(product.categoryIds || []);
      setStockAdjustment(0);
      setExistingImageUrls(product.imageUrls || []);
      setIsVisible(product.isVisible ?? true);
      setIsInMenu(product.isInMenu ?? false);
      setImagesToDelete([]);
      setSelectedFiles([]);
      previewUrlsToRevokeRef.current.forEach(URL.revokeObjectURL);
      setPreviews([]);
    }
  }, [showEditModal, product]);

  useEffect(() => {
    return () => {
      previewUrlsToRevokeRef.current.forEach(URL.revokeObjectURL);
    };
  }, []);

  const categoryOptions = useMemo(() => {
    if (loadingCategories) return [];
    return allCategories
      .map((cat) => ({ id: cat.id, name: cat.name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allCategories, loadingCategories]);

  const currentVisibleImageUrls = useMemo(() => {
    return existingImageUrls.filter((url) => !imagesToDelete.includes(url));
  }, [existingImageUrls, imagesToDelete]);

  const totalCurrentImageCount =
    currentVisibleImageUrls.length + selectedFiles.length;
  const canAddMoreFiles = totalCurrentImageCount < MAX_IMAGES;

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    if (!files.length) return;
    const availableSlots = MAX_IMAGES - totalCurrentImageCount;
    if (files.length > availableSlots) {
      toast.warn(`Puedes añadir ${availableSlots} imágen(es) más.`);
      files.splice(availableSlots);
    }
    if (files.length === 0) return;
    const newFiles = files;
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
    setSelectedFiles((prev) => [...prev, ...newFiles]);
    setPreviews((prev) => [...prev, ...newPreviews]);
    event.target.value = null;
  };

  const handleRemoveNewFile = (index) => {
    URL.revokeObjectURL(previews[index]);
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMarkForDelete = (url) =>
    setImagesToDelete((prev) => [...prev, url]);
  const handleUnmarkForDelete = (url) =>
    setImagesToDelete((prev) => prev.filter((u) => u !== url));
  const handleStockInputChange = (e) => {
    const value = e.target.value;
    setStockAdjustment(value === "" ? "" : parseInt(value, 10) || 0);
  };
  const handleCategoryChange = (catId) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(catId)
        ? prev.filter((id) => id !== catId)
        : [...prev, catId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !price || parseFloat(price) < 0 || !product?.id) {
      toast.error("Nombre y precio son obligatorios. Error de ID.");
      return;
    }
    if (selectedCategoryIds.length === 0) {
      toast.error("Selecciona al menos una categoría.");
      return;
    }
    const finalQuantity = (product.quantity || 0) + (stockAdjustment || 0);
    if (finalQuantity < 0) {
      toast.error("La cantidad final no puede ser negativa.");
      return;
    }
    const productDataToUpdate = {
      id: product.id,
      name: name.trim(),
      description: description.trim(),
      quantity: finalQuantity,
      price: parseFloat(price),
      categoryIds: selectedCategoryIds,
      imageUrls: existingImageUrls,
      isVisible,
      isInMenu,
    };
    await handleUpdateProduct(
      productDataToUpdate,
      selectedFiles,
      imagesToDelete
    );
  };

  const displayCurrentQuantity = product?.quantity ?? 0;
  const isFormInvalid =
    !name.trim() ||
    !price ||
    parseFloat(price) < 0 ||
    selectedCategoryIds.length === 0;

  const footerContent = (
    <div className="flex flex-col sm:flex-row sm:justify-end sm:space-x-2 space-y-2 sm:space-y-0 w-full">
      <button
        type="button"
        onClick={() => !isUpdating && setShowEditModal(false)}
        className="btn-secondary"
        disabled={isUpdating}
      >
        Cancelar
      </button>
      <button
        type="submit"
        onClick={handleSubmit}
        className="btn-primary"
        disabled={isFormInvalid || isUpdating}
      >
        {isUpdating ? "Actualizando..." : "Actualizar Producto"}
      </button>
    </div>
  );

  return (
    <FullScreenModal
      isOpen={showEditModal}
      onClose={() => !isUpdating && setShowEditModal(false)}
      title={`Editando: ${product?.name || ""}`}
      footerContent={footerContent}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow space-y-4 flex flex-col border-t-4 border-primary-500">
            <h3 className="text-lg font-semibold mb-2">
              Información Principal
            </h3>
            <div>
              <label
                htmlFor="edit-product-name"
                className="block text-sm font-medium"
              >
                Nombre <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="edit-product-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input"
                required
                disabled={isUpdating}
              />
            </div>
            <div className="flex-grow flex flex-col">
              <label
                htmlFor="edit-product-description"
                className="block text-sm font-medium"
              >
                Descripción
              </label>
              <textarea
                id="edit-product-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input flex-grow"
                rows="4"
                disabled={isUpdating}
              />
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow space-y-4 border-t-4 border-primary-500">
            <h3 className="text-lg font-semibold mb-2">
              Precio y Configuración
            </h3>
            <div>
              <label
                htmlFor="edit-product-price"
                className="block text-sm font-medium"
              >
                Precio <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="edit-product-price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="input"
                required
                min="0"
                step="0.01"
                disabled={isUpdating}
              />
            </div>
            <div>
              <label
                htmlFor="edit-stock-adjustment"
                className="block text-sm font-medium"
              >
                Stock actual:{" "}
                <span className="font-bold">{displayCurrentQuantity}</span>.
                Ajustar (ej: 5, -2):
              </label>
              <input
                type="number"
                id="edit-stock-adjustment"
                value={stockAdjustment}
                onChange={handleStockInputChange}
                className="input"
                placeholder="0"
                disabled={isUpdating}
              />
            </div>
            <hr className="dark:border-slate-700" />
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-medium flex items-center">
                <FaEye className="mr-2" /> Visibilidad
              </span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={isVisible}
                  onChange={() => setIsVisible(!isVisible)}
                  className="sr-only peer"
                  disabled={isUpdating}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
              </div>
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-medium flex items-center">
                <FaStream className="mr-2" /> En Menú Rápido
              </span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={isInMenu}
                  onChange={() => setIsInMenu(!isInMenu)}
                  className="sr-only peer"
                  disabled={isUpdating}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
              </div>
            </label>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow border-t-4 border-primary-500">
            <h3 className="text-lg font-semibold mb-3">
              Imágenes (Máx. {MAX_IMAGES})
            </h3>
            {existingImageUrls.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-medium mb-2">Imágenes actuales:</p>
                <div className="grid grid-cols-3 gap-2">
                  {existingImageUrls.map((url, index) => (
                    <div key={url} className="relative group">
                      <img
                        src={url}
                        alt={`Img ${index}`}
                        className={`h-24 w-full object-cover rounded-md border ${
                          imagesToDelete.includes(url)
                            ? "opacity-40 grayscale"
                            : ""
                        }`}
                      />
                      {imagesToDelete.includes(url) ? (
                        <button
                          type="button"
                          onClick={() => handleUnmarkForDelete(url)}
                          disabled={isUpdating}
                          className="absolute top-1 right-1 p-0.5 bg-blue-600 text-white rounded-full"
                          title="Cancelar eliminación"
                        >
                          <FaTimesCircle />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMarkForDelete(url)}
                          disabled={isUpdating}
                          className="absolute top-1 right-1 p-0.5 bg-red-600 text-white rounded-full"
                          title="Eliminar"
                        >
                          <FaTrash size={10} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {canAddMoreFiles && (
              <div>
                <span className="block text-sm font-medium mb-1">
                  Añadir nuevas imágenes ({MAX_IMAGES - totalCurrentImageCount}{" "}
                  disp.)
                </span>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md">
                  <div className="space-y-1 text-center">
                    <FaImage className="mx-auto h-12 w-12 text-slate-400" />
                    <label
                      htmlFor="edit-file-upload"
                      className={`relative cursor-pointer rounded-md font-medium text-primary-600 hover:text-primary-500 ${
                        isUpdating || !canAddMoreFiles
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      <span>Sube archivos</span>
                      <input
                        id="edit-file-upload"
                        type="file"
                        className="sr-only"
                        multiple
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={isUpdating || !canAddMoreFiles}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
            {previews.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium mb-2">Nuevas imágenes:</p>
                <div className="grid grid-cols-3 gap-2">
                  {previews.map((url, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={url}
                        alt={`Prev ${index}`}
                        className="h-24 w-full object-cover rounded-md"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveNewFile(index)}
                        disabled={isUpdating}
                        className="absolute top-1 right-1 p-0.5 bg-red-600 text-white rounded-full"
                      >
                        <FaTimesCircle />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow space-y-4 border-t-4 border-primary-500">
            <h3 className="text-lg font-semibold">
              Categorías <span className="text-red-500">*</span>
            </h3>
            {loadingCategories ? (
              <p className="text-sm text-slate-500">Cargando categorías...</p>
            ) : categoryOptions.length > 0 ? (
              <div className="max-h-60 overflow-y-auto pr-2">
                <div className="flex flex-wrap gap-2">
                  {categoryOptions.map((cat) => (
                    <CategorySelectorPill
                      key={cat.id}
                      category={cat}
                      isSelected={selectedCategoryIds.includes(cat.id)}
                      onToggle={() => handleCategoryChange(cat.id)}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-center py-4 text-slate-500 border-2 border-dashed rounded-md">
                No hay categorías disponibles.
              </p>
            )}
          </div>
        </div>
      </form>
    </FullScreenModal>
  );
};

export default ProductEditForm;
