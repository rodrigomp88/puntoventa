import { useState, useMemo, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { useProduct } from "../../context/products/productContext";
import { useCategory } from "../../context/categoryContext";
import { FaChevronDown, FaPenAlt, FaTrashAlt, FaTags } from "react-icons/fa";

const CategoryPill = ({ category, onEdit, onDelete, isDeletable }) => (
  <div
    className={`
      flex items-center justify-between gap-2 px-3 py-1.5 rounded-full
      bg-primary-100 dark:bg-primary-800/60
      text-primary-800 dark:text-primary-200
      border border-primary-200 dark:border-primary-700
      transition-all duration-200
    `}
  >
    <span className="font-medium text-sm">{category.name}</span>
    <div className="flex items-center gap-2">
      <button
        onClick={() => onEdit(category)}
        className="text-yellow-500 hover:text-yellow-700 dark:text-yellow-400 dark:hover:text-yellow-300 transition-colors"
        title="Editar Categoría"
      >
        <FaPenAlt size={12} />
      </button>
      <button
        onClick={() => {
          if (isDeletable) onDelete(category.id);
        }}
        className={`
          ${
            isDeletable
              ? "text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              : "text-slate-400 dark:text-slate-600 cursor-not-allowed"
          }
          transition-colors
        `}
        title={isDeletable ? "Eliminar Categoría" : "Categoría en uso"}
        disabled={!isDeletable}
      >
        <FaTrashAlt size={12} />
      </button>
    </div>
  </div>
);

const CategoryForm = ({
  onSubmit,
  initialData = null,
  isSubmitting,
  onCancelEdit,
}) => {
  const [name, setName] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    setName(initialData ? initialData.name : "");
    if (initialData) {
      inputRef.current?.focus();
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("El nombre de la categoría es obligatorio.");
      return;
    }
    onSubmit({ name: name.trim() });
    if (!initialData) setName("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full space-y-4 p-4 border border-primary-200 dark:border-primary-700 rounded-lg h-full flex flex-col bg-white dark:bg-slate-800"
    >
      <h4 className="text-lg font-semibold text-primary-800 dark:text-primary-200">
        {initialData
          ? `Editando: "${initialData.name}"`
          : "Añadir Nueva Categoría"}
      </h4>
      <div className="flex-grow">
        <label
          htmlFor="category-name-widget"
          className="block text-sm font-medium text-primary-700 dark:text-primary-300 mb-1"
        >
          Nombre Categoría
        </label>
        <input
          ref={inputRef}
          type="text"
          id="category-name-widget"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Bebidas"
          className="input mt-1"
          required
          disabled={isSubmitting}
        />
      </div>
      <div className="flex items-center gap-2 pt-2">
        <button
          type="submit"
          className="btn-primary flex-grow"
          disabled={isSubmitting || !name.trim()}
        >
          {isSubmitting
            ? initialData
              ? "Actualizando..."
              : "Añadiendo..."
            : initialData
            ? "Actualizar"
            : "Añadir Categoría"}
        </button>
        {initialData && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="btn-secondary"
            disabled={isSubmitting}
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
};

const ManageCategories = () => {
  const {
    categories,
    loading: loadingCats,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useCategory();
  const { products, loading: loadingProducts } = useProduct();

  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState(null);

  const isLoading = loadingCats || loadingProducts;

  const usedCategoryIds = useMemo(() => {
    if (loadingProducts || !products) return new Set();
    return new Set(products.flatMap((p) => p.categoryIds || []));
  }, [products, loadingProducts]);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.name.localeCompare(b.name)),
    [categories]
  );

  const handleAddSubmit = async (categoryData) => {
    const newNameNormalized = categoryData.name.trim().toLowerCase();
    if (
      categories.some(
        (cat) => cat.name.trim().toLowerCase() === newNameNormalized
      )
    ) {
      toast.error(
        `Ya existe una categoría con el nombre "${categoryData.name.trim()}".`
      );
      return;
    }
    setIsSubmitting(true);
    try {
      await addCategory({ name: categoryData.name.trim() });
      toast.success("Categoría añadida exitosamente!");
    } catch (error) {
      toast.error(
        `Error al añadir categoría: ${error.message || "Error desconocido"}`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (updatedData) => {
    if (!categoryToEdit) return;
    const updatedNameNormalized = updatedData.name.trim().toLowerCase();
    if (
      categories.some(
        (cat) =>
          cat.id !== categoryToEdit.id &&
          cat.name.trim().toLowerCase() === updatedNameNormalized
      )
    ) {
      toast.error(
        `Ya existe otra categoría con el nombre "${updatedData.name.trim()}".`
      );
      return;
    }
    setIsSubmitting(true);
    try {
      await updateCategory(categoryToEdit.id, {
        name: updatedData.name.trim(),
      });
      toast.success("Categoría actualizada exitosamente!");
      setCategoryToEdit(null);
    } catch (error) {
      toast.error(
        `Error al actualizar categoría: ${error.message || "Error desconocido"}`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (categoryIdToDelete) => {
    if (loadingProducts) {
      toast.info("Cargando información de productos, por favor espera...");
      return;
    }
    if (usedCategoryIds.has(categoryIdToDelete)) {
      Swal.fire(
        "Categoría en uso",
        "Esta categoría está asignada a productos y no puede ser eliminada.",
        "warning"
      );
      return;
    }
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "¡No podrás revertir esta acción!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });
    if (result.isConfirmed) {
      setIsSubmitting(true);
      try {
        await deleteCategory(categoryIdToDelete);
        toast.success("Categoría eliminada exitosamente!");
        if (categoryToEdit?.id === categoryIdToDelete) setCategoryToEdit(null);
      } catch (error) {
        toast.error(
          `Error al eliminar categoría: ${error.message || "Error desconocido"}`
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleEditClick = (category) => setCategoryToEdit(category);
  const handleCancelEdit = () => setCategoryToEdit(null);

  return (
    <div className="bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-primary-50 dark:bg-primary-900/40 hover:bg-primary-100 dark:hover:bg-primary-900/60 border-b border-primary-200 dark:border-primary-800 focus:outline-none transition-colors"
      >
        <div className="flex items-center">
          <FaTags className="mr-2 text-primary-500 dark:text-primary-400" />
          <h3 className="text-sm font-medium uppercase tracking-wider text-primary-600 dark:text-primary-300">
            Administración de Categorías
          </h3>
        </div>
        <FaChevronDown
          className={`w-4 h-4 text-primary-400 dark:text-primary-500 transition-transform duration-200 ${
            isOpen ? "transform rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 p-4 border border-primary-200 dark:border-primary-700 rounded-lg flex flex-col bg-white dark:bg-slate-800">
            <h4 className="text-lg font-semibold text-primary-800 dark:text-primary-200 mb-4 flex-shrink-0">
              Categorías Existentes ({sortedCategories.length})
            </h4>

            {isLoading ? (
              <div className="flex-grow flex items-center justify-center text-sm text-primary-500 dark:text-primary-400">
                Cargando...
              </div>
            ) : sortedCategories.length > 0 ? (
              <div className="flex-grow overflow-y-auto pr-2">
                <div className="flex flex-wrap gap-3">
                  {sortedCategories.map((category) => (
                    <CategoryPill
                      key={category.id}
                      category={category}
                      onEdit={handleEditClick}
                      onDelete={handleDelete}
                      isDeletable={!usedCategoryIds.has(category.id)}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-grow flex items-center justify-center text-center text-sm text-primary-500 dark:text-primary-400 border-2 border-dashed dark:border-primary-600 rounded-md py-6">
                No hay categorías creadas.
              </div>
            )}
          </div>
          <div className="md:col-span-1">
            <CategoryForm
              key={categoryToEdit ? `edit-${categoryToEdit.id}` : "add"}
              onSubmit={categoryToEdit ? handleEditSubmit : handleAddSubmit}
              initialData={categoryToEdit}
              isSubmitting={isSubmitting}
              onCancelEdit={handleCancelEdit}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCategories;
