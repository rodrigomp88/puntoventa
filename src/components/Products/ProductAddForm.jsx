import { useEffect, useState, useRef, useMemo } from "react";
import FullScreenModal from "../UI/FullScreenModal";
import {
  FaImage,
  FaTimesCircle,
  FaEye,
  FaStream,
  FaCheck,
} from "react-icons/fa";
import { toast } from "react-toastify";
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

const ProductAddForm = ({
  showModal,
  setShowModal,
  handleAddProduct,
  isLoading,
}) => {
  const { categories: allCategories, loading: loadingCategories } =
    useCategory();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isVisible, setIsVisible] = useState(true);
  const [isInMenu, setIsInMenu] = useState(false);
  const previewUrlsToRevokeRef = useRef([]);

  useEffect(() => {
    previewUrlsToRevokeRef.current = previews;
  }, [previews]);

  useEffect(() => {
    if (!showModal) {
      setName("");
      setDescription("");
      setQuantity("");
      setPrice("");
      setSelectedCategoryIds([]);
      setSelectedFiles([]);
      previewUrlsToRevokeRef.current.forEach(URL.revokeObjectURL);
      setPreviews([]);
      setIsVisible(true);
      setIsInMenu(false);
    }
  }, [showModal]);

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

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    if (!files.length) return;
    const availableSlots = MAX_IMAGES - selectedFiles.length;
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

  const handleRemoveFile = (indexToRemove) => {
    URL.revokeObjectURL(previews[indexToRemove]);
    setSelectedFiles((prev) => prev.filter((_, i) => i !== indexToRemove));
    setPreviews((prev) => prev.filter((_, i) => i !== indexToRemove));
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !price || parseFloat(price) < 0) {
      toast.error("Nombre y precio (positivo) son obligatorios.");
      return;
    }
    if (selectedCategoryIds.length === 0) {
      toast.error("Selecciona al menos una categoría.");
      return;
    }
    const productData = {
      name: name.trim(),
      description: description.trim(),
      quantity: quantity === "" ? 0 : parseInt(quantity, 10),
      price: parseFloat(price),
      categoryIds: selectedCategoryIds,
      isVisible,
      isInMenu,
    };
    await handleAddProduct(productData, selectedFiles);
  };

  const isFormInvalid =
    !name.trim() ||
    !price ||
    parseFloat(price) < 0 ||
    selectedCategoryIds.length === 0;

  const footerContent = (
    <div className="flex flex-col sm:flex-row sm:justify-end sm:space-x-2 space-y-2 sm:space-y-0 w-full">
      <button
        type="button"
        onClick={() => !isLoading && setShowModal(false)}
        className="btn-secondary"
        disabled={isLoading}
      >
        Cancelar
      </button>
      <button
        type="submit"
        onClick={handleSubmit}
        className="btn-primary"
        disabled={isFormInvalid || isLoading}
      >
        {isLoading ? "Agregando..." : "Agregar Producto"}
      </button>
    </div>
  );

  return (
    <FullScreenModal
      isOpen={showModal}
      onClose={() => !isLoading && setShowModal(false)}
      title="Crear Nuevo Producto"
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
                htmlFor="product-name"
                className="block text-sm font-medium"
              >
                Nombre <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="product-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input"
                required
                disabled={isLoading}
              />
            </div>
            <div className="flex-grow flex flex-col">
              <label
                htmlFor="product-description"
                className="block text-sm font-medium"
              >
                Descripción
              </label>
              <textarea
                id="product-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input flex-grow"
                rows="4"
                disabled={isLoading}
              />
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow space-y-4 border-t-4 border-primary-500">
            <h3 className="text-lg font-semibold mb-2">
              Precio y Configuración
            </h3>
            <div>
              <label
                htmlFor="product-price"
                className="block text-sm font-medium"
              >
                Precio <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="product-price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="input"
                required
                min="0"
                step="0.01"
                disabled={isLoading}
              />
            </div>
            <div>
              <label
                htmlFor="product-quantity"
                className="block text-sm font-medium"
              >
                Stock Inicial
              </label>
              <input
                type="number"
                id="product-quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="input"
                min="0"
                disabled={isLoading}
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
                  disabled={isLoading}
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
                  disabled={isLoading}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
              </div>
            </label>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow border-t-4 border-primary-500">
            <h3 className="text-lg font-semibold mb-2">
              Imágenes (Máx. {MAX_IMAGES})
            </h3>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 dark:border-slate-600 border-dashed rounded-md">
              <div className="space-y-1 text-center">
                <FaImage className="mx-auto h-12 w-12 text-slate-400" />
                <div className="flex text-sm text-slate-600 dark:text-slate-400">
                  <label
                    htmlFor="product-file-upload"
                    className={`relative cursor-pointer rounded-md font-medium text-primary-600 hover:text-primary-500 ${
                      isLoading || selectedFiles.length >= MAX_IMAGES
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                    }`}
                  >
                    <span>Sube archivos</span>
                    <input
                      id="product-file-upload"
                      type="file"
                      className="sr-only"
                      multiple
                      accept="image/*"
                      onChange={handleFileChange}
                      disabled={isLoading || selectedFiles.length >= MAX_IMAGES}
                    />
                  </label>
                </div>
                <p className="text-xs text-slate-500">PNG, JPG, GIF, WEBP</p>
              </div>
            </div>
            {previews.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-4">
                {previews.map((previewUrl, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={previewUrl}
                      alt={`Preview ${index + 1}`}
                      className="h-24 w-full object-cover rounded-md"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(index)}
                      disabled={isLoading}
                      className="absolute top-1 right-1 p-0.5 bg-red-600 text-white rounded-full"
                    >
                      <FaTimesCircle />
                    </button>
                  </div>
                ))}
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

export default ProductAddForm;
