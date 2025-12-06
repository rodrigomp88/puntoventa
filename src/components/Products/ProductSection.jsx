import { useState, useMemo, useEffect } from "react";
import { toast } from "react-toastify";
import { useProduct } from "../../context/products/productContext";
import { useCategory } from "../../context/categoryContext";
import { useProductSummary } from "../../hooks/useProductSummary";
import { useSale } from "../../context/saleContext";
import ProductAddForm from "./ProductAddForm";
import ProductList from "./ProductList";
import EditProductForm from "./ProductEditForm";
import ManageCategories from "./ManageCategoriesModal";
import PaginationControls from "../UI/PaginationsControl";
import ProductId from "../../pages/ProdutId";
import {
  FaChevronDown,
  FaEye,
  FaEyeSlash,
  FaList,
  FaTimes,
  FaPlus,
  FaFilter,
} from "react-icons/fa";
import {
  FaBoxesStacked,
  FaArrowTrendUp,
  FaArrowTrendDown,
  FaBatteryEmpty,
  FaBatteryQuarter,
} from "react-icons/fa6";

const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100];
const LOW_STOCK_THRESHOLD = 5;

const ProductSummaryItem = ({
  title,
  icon,
  summaryData,
  unit = "productos",
}) => (
  <div className="flex-1 p-3 sm:p-4">
    <div className="flex items-center mb-1">
      {icon && (
        <div className="mr-2 text-xl text-slate-400 dark:text-slate-500">
          {icon}
        </div>
      )}
      <h4 className="font-semibold text-md text-slate-600 dark:text-slate-300">
        {title}
      </h4>
    </div>
    <div>
      <p className={`text-lg font-bold ${summaryData.color} leading-tight`}>
        {summaryData.count}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{unit}</p>
    </div>
    {summaryData.topItems && summaryData.topItems.length > 0 && (
      <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-semibold">Top:</span>{" "}
        {summaryData.topItems.map((item) => item.name).join(" / ")}
      </div>
    )}
  </div>
);

function ProductSection() {
  const {
    products,
    loading: loadingProducts,
    addProduct,
    updateProduct,
  } = useProduct();
  const { categories: allCategories, loading: loadingCats } = useCategory();
  const { sales, loading: loadingSales } = useSale();

  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);
  const [showEditProductModal, setShowEditProductModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    outOfStock: false,
    isVisible: null,
    isInMenu: null,
    category: null,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(ITEMS_PER_PAGE_OPTIONS[0]);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(true);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const productSummary = useProductSummary(products, sales, {
    lowStockThreshold: LOW_STOCK_THRESHOLD,
  });
  const isOverallLoading = loadingProducts || loadingCats || loadingSales;

  const handleAddProductSubmit = async (productData, files) => {
    setIsSubmittingProduct(true);
    try {
      await addProduct(productData, files);
      setShowAddProductModal(false);
      toast.success("¡Producto agregado exitosamente!");
    } catch (error) {
      toast.error(
        `Error al agregar el producto: ${error.message || "Error desconocido"}`
      );
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  const handleOpenDetailModal = (productId) => {
    setSelectedProductId(productId);
    setShowDetailModal(true);
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedProductId(null);
  };

  const handleEditProductClick = (product) => {
    setProductToEdit(product);
    setShowEditProductModal(true);
  };

  const handleUpdateProductSubmit = async (
    updatedProductData,
    newFiles,
    imagesToDelete
  ) => {
    setIsSubmittingProduct(true);
    try {
      await updateProduct(updatedProductData, newFiles, imagesToDelete);
      setShowEditProductModal(false);
      setProductToEdit(null);
      toast.success("Producto actualizado exitosamente!");
    } catch (error) {
      toast.error(
        `Error al actualizar el producto: ${
          error.message || "Error desconocido"
        }`
      );
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  const handleFilterChange = (e, filterType) => {
    if (filterType === "category") {
      setFilters((prev) => ({ ...prev, category: e }));
      return;
    }

    const { name, value, type, checked } = e.target;
    let newValue;
    if (type === "radio") {
      newValue = value === "null" ? null : value === "true";
    } else {
      newValue = checked;
    }
    setFilters((prev) => ({ ...prev, [name]: newValue }));
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilters({
      outOfStock: false,
      isVisible: null,
      isInMenu: null,
      category: null,
    });
  };

  const filteredProducts = useMemo(() => {
    if (loadingCats) return products || [];
    const searchTermLower = searchTerm.toLowerCase();
    return (products || []).filter((product) => {
      const searchMatch =
        searchTermLower === "" ||
        product.name?.toLowerCase().includes(searchTermLower) ||
        product.description?.toLowerCase().includes(searchTermLower) ||
        product.categoryIds?.some((catId) => {
          const category = allCategories.find((c) => c.id === catId);
          return category?.name.toLowerCase().includes(searchTermLower);
        });
      if (!searchMatch) return false;
      if (filters.outOfStock && product.quantity !== 0) return false;
      if (filters.isVisible !== null && product.isVisible !== filters.isVisible)
        return false;
      if (filters.isInMenu !== null && product.isInMenu !== filters.isInMenu)
        return false;

      if (filters.category !== null) {
        if (!product.categoryIds || product.categoryIds.length === 0)
          return false;
        const categoryNames = product.categoryIds.map((catId) => {
          const category = allCategories.find((c) => c.id === catId);
          return category ? category.name.toLowerCase() : "";
        });
        if (!categoryNames.includes(filters.category.toLowerCase())) {
          return false;
        }
      }

      return true;
    });
  }, [products, searchTerm, allCategories, loadingCats, filters]);

  const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);
  const handleItemsPerPageChange = (newItemsPerPage) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };
  const totalPages = Math.max(
    Math.ceil(filteredProducts.length / itemsPerPage),
    1
  );
  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [filteredProducts.length, itemsPerPage, currentPage, totalPages]);

  return (
    <div className="container mx-auto p-4 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-0">
        <h1 className="text-2xl font-bold flex items-center space-x-3">
          <FaBoxesStacked className="text-primary-500" />
          <span>Gestión de Productos</span>
        </h1>
        <button
          onClick={() => setShowAddProductModal(true)}
          className="btn-primary"
          disabled={isOverallLoading}
        >
          <FaPlus className="mr-2 flex-shrink-0" />
          <span>Nuevo Producto</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <button
          onClick={() => setIsSummaryOpen(!isSummaryOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-b border-slate-200 dark:border-slate-700 focus:outline-none transition-colors"
        >
          <h3 className="text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Resumen de Inventario y Ventas
          </h3>
          <FaChevronDown
            className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
              isSummaryOpen ? "transform rotate-180" : ""
            }`}
          />
        </button>
        {isSummaryOpen && (
          <div id="product-summary-panel">
            {isOverallLoading ? (
              <div className="text-center p-4 text-slate-500 dark:text-slate-400">
                Calculando resumen...
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-slate-200 dark:divide-slate-700">
                <div className="flex flex-col lg:flex-row lg:divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-700">
                  <ProductSummaryItem
                    title="Total en Catálogo"
                    icon={<FaBoxesStacked />}
                    summaryData={productSummary.totalProducts}
                  />
                  <ProductSummaryItem
                    title="Visibles en Tienda"
                    icon={<FaEye />}
                    summaryData={productSummary.visibleProducts}
                  />
                  <ProductSummaryItem
                    title="Ocultos en Tienda"
                    icon={<FaEyeSlash />}
                    summaryData={productSummary.hiddenProducts}
                  />
                  <ProductSummaryItem
                    title="En Menú Rápido"
                    icon={<FaList />}
                    summaryData={productSummary.inMenuProducts}
                  />
                </div>
                <div className="flex flex-col lg:flex-row lg:divide-x divide-y lg:divide-y-0 divide-slate-200 dark:divide-slate-700">
                  <ProductSummaryItem
                    title="Más Vendidos"
                    icon={<FaArrowTrendUp />}
                    summaryData={productSummary.bestSellers}
                  />
                  <ProductSummaryItem
                    title="Menos Vendidos"
                    icon={<FaArrowTrendDown />}
                    summaryData={productSummary.slowMovers}
                  />
                  <ProductSummaryItem
                    title="Stock Bajo"
                    icon={<FaBatteryQuarter />}
                    summaryData={productSummary.lowStock}
                  />
                  <ProductSummaryItem
                    title="Agotados"
                    icon={<FaBatteryEmpty />}
                    summaryData={productSummary.outOfStock}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <ManageCategories />

      <div className="bg-white dark:bg-slate-800 shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <button
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-700/80 border-b border-slate-200 dark:border-slate-700 focus:outline-none transition-colors"
        >
          <div className="flex items-center">
            <FaFilter className="mr-2 text-slate-500 dark:text-slate-400" />
            <h3 className="text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Filtros de Búsqueda y Visualización
            </h3>
          </div>
          <FaChevronDown
            className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
              isFiltersOpen ? "transform rotate-180" : ""
            }`}
          />
        </button>

        {isFiltersOpen && (
          <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-900/50 space-y-6">
            <input
              type="search"
              placeholder="Buscar por nombre, descripción o categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-form w-full"
              disabled={isOverallLoading}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col gap-3">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Visibilidad en E-commerce
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: null, label: "Todos" },
                    { value: true, label: "Visibles" },
                    { value: false, label: "Ocultos" },
                  ].map((opt) => (
                    <label
                      key={`vis-${opt.label}`}
                      className={`flex items-center justify-center p-2 rounded-md border text-center cursor-pointer transition-all shadow-sm ${
                        filters.isVisible === opt.value
                          ? "bg-primary-600 text-lime-500 border-lime-500 font-semibold border-primary-700"
                          : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-primary-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="isVisible"
                        value={String(opt.value)}
                        checked={filters.isVisible === opt.value}
                        onChange={handleFilterChange}
                        className="sr-only"
                      />
                      <span className="text-sm">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Presencia en Menú Rápido
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: null, label: "Todos" },
                    { value: true, label: "En Menú" },
                    { value: false, label: "No en Menú" },
                  ].map((opt) => (
                    <label
                      key={`menu-${opt.label}`}
                      className={`flex items-center justify-center p-2 rounded-md border text-center cursor-pointer transition-all shadow-sm ${
                        filters.isInMenu === opt.value
                          ? "bg-primary-600 text-lime-500 border-lime-500 font-semibold border-primary-700"
                          : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-primary-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="isInMenu"
                        value={String(opt.value)}
                        checked={filters.isInMenu === opt.value}
                        onChange={handleFilterChange}
                        className="sr-only"
                      />
                      <span className="text-sm">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Filtrar por Categoría
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: null, label: "Todos" },
                    { value: "Minimarket", label: "Minimarket" },
                    { value: "Grow", label: "Grow" },
                  ].map((opt) => (
                    <label
                      key={`cat-${opt.label}`}
                      className={`flex items-center justify-center p-2 rounded-md border text-center cursor-pointer transition-all shadow-sm ${
                        filters.category === opt.value
                          ? "bg-primary-600 text-lime-500 border-lime-500 font-semibold border-primary-700"
                          : "bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-primary-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="category"
                        value={String(opt.value)}
                        checked={filters.category === opt.value}
                        onChange={() =>
                          handleFilterChange(opt.value, "category")
                        }
                        className="sr-only"
                      />
                      <span className="text-sm">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center pt-4 border-t border-slate-200 dark:border-slate-700">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="outOfStock"
                  checked={filters.outOfStock}
                  onChange={handleFilterChange}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 rounded-full bg-slate-300 dark:bg-slate-600 p-1 flex items-center transition-all duration-300 peer-checked:bg-primary-500">
                  <div className="w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-300 translate-x-0 peer-checked:translate-x-4"></div>
                </div>
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Mostrar solo productos sin stock
                </span>
              </label>
              <div className="flex justify-start md:justify-end">
                <button
                  onClick={handleClearFilters}
                  className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors py-2 px-4 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <FaTimes />
                  Limpiar Filtros
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {isOverallLoading ? (
          <p className="text-center p-4 text-slate-500 dark:text-slate-400">
            Cargando datos de productos...
          </p>
        ) : (
          <ProductList
            currentProducts={currentProducts}
            totalItems={filteredProducts.length}
            searchTerm={searchTerm}
            handleEditProduct={handleEditProductClick}
            handleOpenDetailModal={handleOpenDetailModal}
          />
        )}

        {filteredProducts.length > 0 && totalPages > 1 && (
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={handleItemsPerPageChange}
            totalItems={filteredProducts.length}
            itemsPerPageOptions={ITEMS_PER_PAGE_OPTIONS}
          />
        )}
      </div>

      {showEditProductModal && productToEdit && (
        <EditProductForm
          showEditModal={showEditProductModal}
          setShowEditModal={setShowEditProductModal}
          product={productToEdit}
          handleUpdateProduct={handleUpdateProductSubmit}
          isUpdating={isSubmittingProduct}
        />
      )}

      {showAddProductModal && (
        <ProductAddForm
          showModal={showAddProductModal}
          setShowModal={setShowAddProductModal}
          handleAddProduct={handleAddProductSubmit}
          isLoading={isSubmittingProduct}
        />
      )}

      {showDetailModal && selectedProductId && (
        <ProductId
          isOpen={showDetailModal}
          onClose={handleCloseDetailModal}
          productId={selectedProductId}
        />
      )}
    </div>
  );
}

export default ProductSection;
