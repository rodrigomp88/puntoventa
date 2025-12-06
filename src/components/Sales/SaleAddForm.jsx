import { useState, useContext, useEffect, useCallback, useRef } from "react";
import { useSale } from "../../context/saleContext";
import { ProductContext } from "../../context/products/productContext";
import { toast } from "react-toastify";
import FullScreenModal from "../UI/FullScreenModal";
import {
  FaPercentage,
  FaTag,
  FaTrashAlt,
  FaChevronDown,
  FaChevronUp,
  FaSave,
  FaBroom,
  FaStickyNote,
  FaDollarSign,
  FaPlusSquare,
  FaMinusSquare,
} from "react-icons/fa";

const LOCAL_STORAGE_DRAFT_KEY = "saleDraftV7";
const PREDEFINED_DISCOUNTS = [0, 10, 20, 30, 40, 50];

function SaleAddForm({ showModal, setShowModal, onAddSale }) {
  const { products } = useContext(ProductContext);
  const { calculateSaleTotal: contextCalculateSaleTotal } = useSale();

  const [cartItems, setCartItems] = useState([]);
  const [saleDescription, setSaleDescription] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("efectivo");
  const [cashAmount, setCashAmount] = useState(0);
  const [cardAmount, setCardAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [quantityToAdd, setQuantityToAdd] = useState({});
  const [saleStatus, setSaleStatus] = useState("pagada");
  const [globalDiscountPercentage, setGlobalDiscountPercentage] = useState(0);
  const [draftProcessedInSession, setDraftProcessedInSession] = useState(false);
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);
  const [isGlobalDiscountOpen, setIsGlobalDiscountOpen] = useState(false);
  const [openItemDiscounts, setOpenItemDiscounts] = useState({});
  const toastDisplayedRef = useRef(false);

  const hasActiveItemDiscount = cartItems.some(
    (item) => item.itemDiscountPercentage > 0
  );

  const toggleItemDiscountAccordion = (itemId) => {
    setOpenItemDiscounts((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const resetFormState = useCallback((notify = false) => {
    setCartItems([]);
    setSaleDescription("");
    setPaymentMethod("efectivo");
    setCashAmount(0);
    setCardAmount(0);
    setSearchTerm("");
    setQuantityToAdd({});
    setSaleStatus("pagada");
    setGlobalDiscountPercentage(0);
    setIsDescriptionOpen(false);
    setIsGlobalDiscountOpen(false);
    setOpenItemDiscounts({});
    toastDisplayedRef.current = false;
    if (notify) toast.info("Formulario limpiado.");
  }, []);

  const clearDraftAndResetForm = useCallback(
    (notify = true) => {
      localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
      resetFormState(notify);
      setDraftProcessedInSession(false);
    },
    [resetFormState]
  );

  useEffect(() => {
    if (showModal) {
      if (!draftProcessedInSession) {
        const savedDraft = localStorage.getItem(LOCAL_STORAGE_DRAFT_KEY);
        if (savedDraft) {
          try {
            const draft = JSON.parse(savedDraft);
            setCartItems(draft.cartItems || []);
            setSaleDescription(draft.saleDescription || "");
            setPaymentMethod(draft.paymentMethod || "efectivo");
            setCashAmount(draft.cashAmount || 0);
            setCardAmount(draft.cardAmount || 0);
            setSaleStatus(draft.saleStatus || "pagada");
            setGlobalDiscountPercentage(
              parseFloat(draft.globalDiscountPercentage) || 0
            );
            setIsDescriptionOpen(!!draft.saleDescription);
            setIsGlobalDiscountOpen(
              parseFloat(draft.globalDiscountPercentage) > 0 &&
                (draft.cartItems?.length > 1 || 0) &&
                !(draft.cartItems || []).some(
                  (item) => item.itemDiscountPercentage > 0
                )
            );
            const initialOpenItemDiscounts = {};
            (draft.cartItems || []).forEach((item) => {
              if (parseFloat(item.itemDiscountPercentage) > 0) {
                initialOpenItemDiscounts[item.productId] = true;
              }
            });
            setOpenItemDiscounts(initialOpenItemDiscounts);
            if (
              !toastDisplayedRef.current &&
              (draft.cartItems?.length > 0 ||
                draft.saleDescription ||
                draft.globalDiscountPercentage > 0)
            ) {
              toast.info("Borrador de venta anterior cargado.");
              toastDisplayedRef.current = true;
            }
          } catch (error) {
            console.error("Error al cargar borrador:", error);
            localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
          }
        }
        setDraftProcessedInSession(true);
      }
    } else {
      resetFormState();
      setDraftProcessedInSession(false);
    }
  }, [showModal, draftProcessedInSession, resetFormState]);

  const getCurrentDraftState = useCallback(
    () => ({
      cartItems,
      saleDescription,
      paymentMethod,
      cashAmount,
      cardAmount,
      saleStatus,
      globalDiscountPercentage,
    }),
    [
      cartItems,
      saleDescription,
      paymentMethod,
      cashAmount,
      cardAmount,
      saleStatus,
      globalDiscountPercentage,
    ]
  );

  useEffect(() => {
    if (!draftProcessedInSession || !showModal) return;
    const handler = setTimeout(() => {
      const draftState = getCurrentDraftState();
      if (
        draftState.cartItems.length > 0 ||
        draftState.saleDescription ||
        draftState.globalDiscountPercentage > 0
      ) {
        localStorage.setItem(
          LOCAL_STORAGE_DRAFT_KEY,
          JSON.stringify(draftState)
        );
      } else {
        const existingDraft = localStorage.getItem(LOCAL_STORAGE_DRAFT_KEY);
        if (existingDraft) {
          localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
        }
      }
    }, 1000);
    return () => clearTimeout(handler);
  }, [getCurrentDraftState, draftProcessedInSession, showModal]);

  useEffect(() => {
    if (
      globalDiscountPercentage > 0 &&
      cartItems.some((item) => item.itemDiscountPercentage > 0)
    ) {
      setCartItems((prevItems) =>
        prevItems.map((item) => ({ ...item, itemDiscountPercentage: 0 }))
      );
      if (showModal && draftProcessedInSession)
        toast.info(
          "Descuentos de ítems eliminados al aplicar descuento global."
        );
      setOpenItemDiscounts({});
    }
  }, [globalDiscountPercentage, cartItems, showModal, draftProcessedInSession]);

  useEffect(() => {
    const hasItemDiscountActive = cartItems.some(
      (item) => item.itemDiscountPercentage > 0
    );
    if (hasItemDiscountActive && globalDiscountPercentage > 0) {
      setGlobalDiscountPercentage(0);
      if (showModal && draftProcessedInSession)
        toast.info(
          "Descuento global eliminado al aplicar descuento a un ítem."
        );
    }
    if (cartItems.length <= 1 && globalDiscountPercentage > 0) {
      setGlobalDiscountPercentage(0);
    }
  }, [cartItems, globalDiscountPercentage, showModal, draftProcessedInSession]);

  const saleCalculation = contextCalculateSaleTotal(
    cartItems,
    globalDiscountPercentage
  );

  useEffect(() => {
    if (!showModal) return;
    if (paymentMethod === "efectivo") {
      setCashAmount(saleCalculation.finalTotal);
      setCardAmount(0);
    } else if (paymentMethod === "transferencia") {
      setCashAmount(0);
      setCardAmount(saleCalculation.finalTotal);
    }
  }, [
    cartItems,
    paymentMethod,
    saleCalculation.finalTotal,
    globalDiscountPercentage,
    showModal,
  ]);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddToCart = (product) => {
    const productInStock = products.find((p) => p.id === product.id);
    if (!productInStock) {
      toast.error("Producto no encontrado en el stock.");
      return;
    }

    const currentQuantityInCart =
      cartItems.find((item) => item.productId === product.id)?.quantity || 0;
    const quantityToAddFromInput = quantityToAdd[product.id] || 1;

    if (quantityToAddFromInput <= 0) {
      toast.error("La cantidad a agregar debe ser mayor a 0.");
      return;
    }

    const potentialTotalQuantity =
      currentQuantityInCart + quantityToAddFromInput;

    if (potentialTotalQuantity > productInStock.quantity) {
      toast.error(
        `No hay suficiente stock para ${
          productInStock.name
        }. Stock disponible: ${
          productInStock.quantity
        }, Ya en carrito: ${currentQuantityInCart}, Intentando agregar: ${quantityToAddFromInput}. Necesitarías ${
          potentialTotalQuantity - productInStock.quantity
        } más.`
      );
      return;
    }

    const itemIndex = cartItems.findIndex(
      (item) => item.productId === product.id
    );

    if (itemIndex > -1) {
      const updatedItems = cartItems.map((item) =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + quantityToAddFromInput }
          : item
      );
      setCartItems(updatedItems);
    } else {
      setCartItems([
        ...cartItems,
        {
          productId: product.id,
          quantity: quantityToAddFromInput,
          unitPrice: productInStock.price,
          productName: productInStock.name,
          itemDiscountPercentage: 0,
        },
      ]);
    }
    setQuantityToAdd((prev) => ({ ...prev, [product.id]: 1 }));
    setSearchTerm("");
  };

  const handleItemQuantityChangeInCart = (productId, newQuantityStr) => {
    const newQuantity = parseInt(newQuantityStr, 10);
    const productInStock = products.find((p) => p.id === productId);

    if (!productInStock) {
      toast.error("Error: Producto no encontrado en stock.");
      return;
    }

    if (isNaN(newQuantity)) {
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.productId === productId ? { ...item, quantity: "" } : item
        )
      );
      return;
    }

    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }

    if (newQuantity > productInStock.quantity) {
      toast.error(
        `Stock insuficiente para ${productInStock.name}. Disponible: ${productInStock.quantity}.`
      );
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.productId === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const incrementQuantityInCart = (productId) => {
    const itemInCart = cartItems.find((item) => item.productId === productId);
    if (itemInCart) {
      handleItemQuantityChangeInCart(productId, (itemInCart.quantity || 0) + 1);
    }
  };

  const decrementQuantityInCart = (productId) => {
    const itemInCart = cartItems.find((item) => item.productId === productId);
    if (itemInCart) {
      handleItemQuantityChangeInCart(productId, (itemInCart.quantity || 0) - 1);
    }
  };

  const handleRemoveItem = (productId) => {
    setCartItems(cartItems.filter((item) => item.productId !== productId));
  };

  const handleItemDiscountChange = (productId, percentage) => {
    const newPercentage = parseFloat(percentage) || 0;
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.productId === productId
          ? { ...item, itemDiscountPercentage: newPercentage }
          : item
      )
    );
    if (newPercentage > 0 && globalDiscountPercentage > 0) {
      setGlobalDiscountPercentage(0);
      if (showModal && draftProcessedInSession)
        toast.info(
          "Descuento global eliminado al aplicar descuento a un ítem."
        );
    }
  };

  const handleGlobalDiscountChange = (percentage) => {
    const newPercentage = parseFloat(percentage) || 0;
    setGlobalDiscountPercentage(newPercentage);
    if (
      newPercentage > 0 &&
      cartItems.some((item) => item.itemDiscountPercentage > 0)
    ) {
      setCartItems((prevItems) =>
        prevItems.map((item) => ({ ...item, itemDiscountPercentage: 0 }))
      );
      if (showModal && draftProcessedInSession)
        toast.info(
          "Descuentos de ítems eliminados al aplicar descuento global."
        );
      setOpenItemDiscounts({});
    }
  };

  const handleSaveDraftAndClose = () => {
    const draftState = getCurrentDraftState();
    if (
      draftState.cartItems.length === 0 &&
      !draftState.saleDescription &&
      draftState.globalDiscountPercentage === 0
    ) {
      toast.warn("No hay nada que guardar en el borrador.");
    } else {
      localStorage.setItem(LOCAL_STORAGE_DRAFT_KEY, JSON.stringify(draftState));
      toast.success("Borrador de venta guardado localmente.");
    }
    setShowModal(false);
  };

  const handleCloseModalAndClearDraft = () => {
    localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
    setShowModal(false);
  };

  const handleClearFormAndDraft = () => {
    clearDraftAndResetForm(true);
  };

  const handleAddSale = async () => {
    if (
      cartItems.some(
        (item) =>
          item.quantity === "" || isNaN(item.quantity) || item.quantity <= 0
      )
    ) {
      toast.error("Hay productos con cantidad inválida en el carrito.");
      return;
    }
    if (cartItems.length === 0) {
      toast.error("Debe agregar al menos un producto a la venta.");
      return;
    }
    const finalSaleCalculation = contextCalculateSaleTotal(
      cartItems,
      globalDiscountPercentage
    );
    const saleData = {
      items: finalSaleCalculation.itemsWithDetails.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        productName: item.productName,
        itemDiscountPercentage: item.itemDiscountPercentage,
        itemSubtotal: item.originalItemPrice,
        itemDiscountAmount: item.itemDiscountAmount,
        itemFinalPrice: item.itemFinalPrice,
      })),
      description: saleDescription,
      payment:
        paymentMethod === "mixto" && saleStatus !== "pendiente"
          ? {
              method: paymentMethod,
              cashAmount: parseFloat(cashAmount) || 0,
              cardAmount: parseFloat(cardAmount) || 0,
            }
          : {
              method: saleStatus === "pendiente" ? "pendiente" : paymentMethod,
            },
      status: saleStatus,
      subtotal: finalSaleCalculation.subtotal,
      totalItemDiscount: finalSaleCalculation.totalItemDiscount,
      globalDiscount: {
        percentage: finalSaleCalculation.globalDiscountPercentage,
        amount: finalSaleCalculation.globalDiscountAmount,
      },
      totalDiscount: finalSaleCalculation.totalDiscount,
      total: finalSaleCalculation.finalTotal,
    };
    if (paymentMethod === "mixto" && saleStatus !== "pendiente") {
      const totalPago =
        (parseFloat(cashAmount) || 0) + (parseFloat(cardAmount) || 0);
      if (Math.abs(totalPago - finalSaleCalculation.finalTotal) > 0.001) {
        toast.error(
          "La suma de los montos en efectivo y tarjeta debe coincidir con el total final de la venta."
        );
        return;
      }
    }
    try {
      setIsLoading(true);
      await onAddSale(saleData);
      localStorage.removeItem(LOCAL_STORAGE_DRAFT_KEY);
      setShowModal(false);
    } catch (error) {
      toast.error("Error al crear la venta: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const footer = (
    <div className="flex flex-col sm:flex-row justify-between items-center w-full space-y-2 sm:space-y-0">
      <div className="flex space-x-2">
        <button
          type="button"
          className="btn-secondary flex items-center"
          onClick={handleSaveDraftAndClose}
          disabled={isLoading}
        >
          <FaSave className="mr-2" /> Guardar y Cerrar
        </button>
        <button
          type="button"
          className="btn-danger flex items-center"
          onClick={handleClearFormAndDraft}
          disabled={isLoading}
        >
          <FaBroom className="mr-2" /> Limpiar Formulario y Borrador
        </button>
      </div>
      <div className="flex space-x-2">
        <button
          type="button"
          className="btn-outline w-full sm:w-auto"
          onClick={handleCloseModalAndClearDraft}
          disabled={isLoading}
        >
          Descartar Borrador y Cerrar
        </button>
        <button
          type="button"
          className="btn-primary w-full sm:w-auto flex items-center justify-center"
          onClick={handleAddSale}
          disabled={
            isLoading ||
            cartItems.length === 0 ||
            cartItems.some(
              (item) =>
                item.quantity === "" ||
                isNaN(item.quantity) ||
                item.quantity <= 0
            )
          }
        >
          {isLoading && (
            <svg
              className="animate-spin h-5 w-5 mr-3 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          )}
          {isLoading ? "Procesando..." : "Crear Venta"}
        </button>
      </div>
    </div>
  );

  const showDetailsColumn =
    (cartItems.length > 0 || globalDiscountPercentage > 0 || saleDescription) &&
    showModal;
  const canShowGlobalDiscount = cartItems.length > 1 && !hasActiveItemDiscount;

  return (
    <FullScreenModal
      isOpen={showModal}
      onClose={handleCloseModalAndClearDraft}
      title="Registrar Nueva Venta"
      totalDisplay={
        (cartItems.length > 0 || globalDiscountPercentage > 0) && showModal ? (
          <div className="text-right text-sm sm:text-base">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Subtotal: ${saleCalculation.subtotal.toFixed(2)}
            </p>
            {saleCalculation.totalDiscount > 0 && (
              <p className="text-xs text-red-500 dark:text-red-400">
                Descuentos: -${saleCalculation.totalDiscount.toFixed(2)}
              </p>
            )}
            <p className="text-lime-500 text-lg sm:text-xl font-bold">
              Total: ${saleCalculation.finalTotal.toFixed(2)}
            </p>
          </div>
        ) : null
      }
      footerContent={footer}
    >
      <div
        className={`grid grid-cols-1 ${
          showDetailsColumn ? "md:grid-cols-[2fr,1fr]" : "md:grid-cols-1"
        } gap-6`}
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="search-product"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Buscar producto
            </label>
            <input
              type="text"
              name="search-product"
              autoComplete="off"
              id="search-product"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nombre del producto..."
              className="input-form w-full"
            />
            {searchTerm && (
              <ul className="border border-gray-300 dark:border-gray-600 mt-1 rounded-md max-h-60 overflow-y-auto shadow-lg bg-white dark:bg-gray-800 z-20">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <li
                      key={product.id}
                      className="p-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 flex justify-between items-center"
                    >
                      <div>
                        <p className="font-medium">
                          {product.name} (${product.price.toFixed(2)})
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Stock: {product.quantity}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          min="1"
                          max={product.quantity}
                          value={quantityToAdd[product.id] || 1}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            setQuantityToAdd((prev) => ({
                              ...prev,
                              [product.id]: isNaN(val) ? 1 : Math.max(1, val),
                            }));
                          }}
                          className="input-form w-20 text-center"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="btn-primary px-3 py-1 text-sm"
                          disabled={
                            product.quantity <=
                            (cartItems.find(
                              (item) => item.productId === product.id
                            )?.quantity || 0)
                          }
                        >
                          Agregar
                        </button>
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="p-3 text-center text-gray-500 dark:text-gray-400">
                    No se encontraron productos.
                  </li>
                )}
              </ul>
            )}
          </div>
          {cartItems.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-lg font-semibold mb-2">
                Productos en la venta:
              </h4>
              <div className="max-h-[calc(100vh-520px)] sm:max-h-[calc(100vh-480px)] overflow-y-auto pr-2 space-y-3">
                {saleCalculation.itemsWithDetails.map((calculatedItem) => {
                  const productInStock = products.find(
                    (p) => p.id === calculatedItem.productId
                  );
                  return (
                    <div
                      key={calculatedItem.productId}
                      className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-base text-gray-800 dark:text-gray-100">
                            {calculatedItem.productName}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            Precio Unit.: ${calculatedItem.unitPrice.toFixed(2)}
                          </p>
                          {productInStock && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              Stock disponible: {productInStock.quantity}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() =>
                            handleRemoveItem(calculatedItem.productId)
                          }
                          className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-800"
                          aria-label="Quitar producto"
                        >
                          <FaTrashAlt size={16} />
                        </button>
                      </div>

                      <div className="flex items-center space-x-2 my-2">
                        <label
                          htmlFor={`qty-cart-${calculatedItem.productId}`}
                          className="text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                          Cantidad:
                        </label>
                        <button
                          onClick={() =>
                            decrementQuantityInCart(calculatedItem.productId)
                          }
                          className="p-1 text-red-500 hover:text-red-700 disabled:opacity-50"
                          disabled={calculatedItem.quantity <= 1}
                          aria-label="Disminuir cantidad"
                        >
                          <FaMinusSquare size={18} />
                        </button>
                        <input
                          type="number"
                          id={`qty-cart-${calculatedItem.productId}`}
                          value={
                            calculatedItem.quantity === ""
                              ? ""
                              : Number(calculatedItem.quantity)
                          }
                          onChange={(e) =>
                            handleItemQuantityChangeInCart(
                              calculatedItem.productId,
                              e.target.value
                            )
                          }
                          className="input-form w-20 text-center py-1 text-sm"
                          min="0"
                          max={
                            productInStock ? productInStock.quantity : undefined
                          }
                        />
                        <button
                          onClick={() =>
                            incrementQuantityInCart(calculatedItem.productId)
                          }
                          className="p-1 text-green-500 hover:text-green-700 disabled:opacity-50"
                          disabled={
                            !productInStock ||
                            calculatedItem.quantity >= productInStock.quantity
                          }
                          aria-label="Aumentar cantidad"
                        >
                          <FaPlusSquare size={18} />
                        </button>
                      </div>

                      {!globalDiscountPercentage > 0 && (
                        <div>
                          <button
                            onClick={() =>
                              toggleItemDiscountAccordion(
                                calculatedItem.productId
                              )
                            }
                            className={`flex justify-between w-full mt-2 px-3 py-2 text-sm font-medium text-left rounded-lg  focus:outline-none focus-visible:ring focus-visible:ring-lime-500 focus-visible:ring-opacity-75 ${
                              globalDiscountPercentage > 0
                                ? "bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                                : "text-lime-700 bg-lime-100 dark:bg-lime-900 dark:text-lime-300 hover:bg-lime-200 dark:hover:bg-lime-800"
                            }`}
                            disabled={globalDiscountPercentage > 0}
                          >
                            <span>Aplicar Descuento al Ítem</span>
                            {openItemDiscounts[calculatedItem.productId] ? (
                              <FaChevronUp className="w-5 h-5 text-lime-500" />
                            ) : (
                              <FaChevronDown className="w-5 h-5 text-lime-500" />
                            )}
                          </button>
                          {openItemDiscounts[calculatedItem.productId] &&
                            !globalDiscountPercentage > 0 && (
                              <div className="px-2 pt-3 pb-1 text-sm text-gray-500 dark:text-gray-400 border-l border-r border-b border-lime-200 dark:border-lime-800 rounded-b-lg">
                                <div className="flex flex-wrap gap-1">
                                  {PREDEFINED_DISCOUNTS.map((perc) => (
                                    <button
                                      key={`item-${calculatedItem.productId}-disc-${perc}`}
                                      type="button"
                                      onClick={() =>
                                        handleItemDiscountChange(
                                          calculatedItem.productId,
                                          perc
                                        )
                                      }
                                      className={`px-2 py-1 text-xs rounded-md border transition-colors ${
                                        calculatedItem.itemDiscountPercentage ===
                                        perc
                                          ? "bg-lime-500 text-white border-lime-600 ring-2 ring-lime-300"
                                          : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600"
                                      }`}
                                    >
                                      {perc}%
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                        </div>
                      )}
                      {calculatedItem.itemDiscountAmount > 0 && (
                        <p className="text-xs text-green-600 dark:text-green-400 mt-2 flex items-center">
                          <FaTag size={12} className="mr-1" /> Descuento: $
                          {calculatedItem.itemDiscountAmount.toFixed(2)} (
                          {calculatedItem.itemDiscountPercentage}%)
                        </p>
                      )}
                      <p className="text-base font-semibold mt-2 text-gray-800 dark:text-gray-100">
                        Subtotal Ítem: $
                        {calculatedItem.itemFinalPrice.toFixed(2)}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Total de productos en la venta:{" "}
                  <span className="font-bold text-lg text-lime-600 dark:text-lime-400">
                    {cartItems.length}
                  </span>
                </p>
              </div>
            </div>
          )}
          {cartItems.length === 0 && !searchTerm && (
            <div className="text-center py-10 text-gray-500 dark:text-gray-400">
              <p>Aún no has agregado productos a la venta.</p>
              <p>Utiliza el buscador para comenzar.</p>
            </div>
          )}
        </div>
        {showDetailsColumn && (
          <div className="space-y-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg shadow">
            <h4 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100">
              Detalles Finales
            </h4>
            <div>
              <button
                onClick={() => setIsDescriptionOpen(!isDescriptionOpen)}
                className="flex justify-between w-full px-4 py-2 text-sm font-medium text-left text-gray-900 bg-gray-100 dark:bg-gray-700 dark:text-gray-50 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus-visible:ring focus-visible:ring-gray-500 focus-visible:ring-opacity-75"
              >
                <span className="flex items-center">
                  <FaStickyNote className="mr-2" />
                  Añadir Descripción (Opcional)
                </span>
                {isDescriptionOpen ? (
                  <FaChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <FaChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </button>
              {isDescriptionOpen && (
                <div className="px-2 pt-3 pb-1 text-sm text-gray-500 dark:text-gray-400 border-l border-r border-b border-gray-200 dark:border-gray-600 rounded-b-lg">
                  <textarea
                    id="sale-description"
                    value={saleDescription}
                    onChange={(e) => setSaleDescription(e.target.value)}
                    rows="2"
                    className="input-form w-full"
                    placeholder="Ej: Cliente frecuente..."
                  />
                </div>
              )}
            </div>
            {canShowGlobalDiscount && (
              <div>
                <button
                  onClick={() => setIsGlobalDiscountOpen(!isGlobalDiscountOpen)}
                  className={`flex justify-between w-full px-4 py-2 text-sm font-medium text-left rounded-lg focus:outline-none focus-visible:ring focus-visible:ring-gray-500 focus-visible:ring-opacity-75 ${
                    hasActiveItemDiscount
                      ? "bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                      : "text-gray-900 bg-gray-100 dark:bg-gray-700 dark:text-gray-50 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                  disabled={hasActiveItemDiscount}
                >
                  <span className="flex items-center">
                    <FaDollarSign className="mr-2" />
                    Descuento Global a la Venta
                  </span>
                  {isGlobalDiscountOpen ? (
                    <FaChevronUp className="w-5 h-5" />
                  ) : (
                    <FaChevronDown className="w-5 h-5" />
                  )}
                </button>
                {isGlobalDiscountOpen && !hasActiveItemDiscount && (
                  <div className="px-2 pt-3 pb-1 text-sm text-gray-500 dark:text-gray-400 border-l border-r border-b border-gray-200 dark:border-gray-600 rounded-b-lg">
                    <div className="flex flex-wrap gap-2 mt-1">
                      {PREDEFINED_DISCOUNTS.map((perc) => (
                        <button
                          key={`global-disc-${perc}`}
                          type="button"
                          onClick={() => handleGlobalDiscountChange(perc)}
                          className={`px-3 py-1.5 text-sm rounded-lg border-2 transition-all ${
                            globalDiscountPercentage === perc
                              ? "bg-lime-600 text-white border-lime-700 scale-105"
                              : "bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 border-gray-300 dark:border-gray-500 hover:border-lime-500"
                          }`}
                        >
                          <FaPercentage className="inline mr-1 mb-0.5" /> {perc}
                          %
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {globalDiscountPercentage > 0 && (
              <p className="text-sm text-green-600 dark:text-green-400 mt-2 flex items-center">
                <FaTag size={14} className="mr-1" /> Desc. global: $
                {saleCalculation.globalDiscountAmount.toFixed(2)} (
                {saleCalculation.globalDiscountPercentage}%)
              </p>
            )}
            <div>
              <label
                htmlFor="sale-status"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Estado
              </label>
              <select
                id="sale-status"
                value={saleStatus}
                onChange={(e) => {
                  setSaleStatus(e.target.value);
                  if (e.target.value === "pendiente")
                    setPaymentMethod("efectivo");
                }}
                className="input-form w-full"
              >
                <option value="pagada">Pagada</option>
                <option value="pendiente">Pendiente de Pago</option>
              </select>
            </div>
            {saleStatus !== "pendiente" && (
              <div>
                <label
                  htmlFor="payment-method"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Método Pago
                </label>
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="input-form w-full"
                >
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia/Tarjeta</option>
                  <option value="mixto">Mixto</option>
                </select>
              </div>
            )}
            {saleStatus !== "pendiente" && paymentMethod === "mixto" && (
              <div className="grid grid-cols-2 gap-4 p-3 border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700">
                <div>
                  <label
                    htmlFor="cash-amount"
                    className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Efectivo
                  </label>
                  <input
                    type="number"
                    id="cash-amount"
                    value={cashAmount}
                    onChange={(e) =>
                      setCashAmount(parseFloat(e.target.value) || 0)
                    }
                    className="input-form w-full text-sm"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label
                    htmlFor="card-amount"
                    className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Tarjeta/Transf.
                  </label>
                  <input
                    type="number"
                    id="card-amount"
                    value={cardAmount}
                    onChange={(e) =>
                      setCardAmount(parseFloat(e.target.value) || 0)
                    }
                    className="input-form w-full text-sm"
                    placeholder="0.00"
                  />
                </div>
              </div>
            )}
            {saleStatus !== "pendiente" &&
              (paymentMethod === "efectivo" ||
                paymentMethod === "transferencia") && (
                <div className="p-3 border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Total a pagar (
                    {paymentMethod === "efectivo"
                      ? "Efectivo"
                      : "Tarjeta/Transf."}
                    ):
                  </p>
                  <p className="text-lg font-bold text-gray-800 dark:text-gray-100">
                    ${saleCalculation.finalTotal.toFixed(2)}
                  </p>
                </div>
              )}
          </div>
        )}
      </div>
    </FullScreenModal>
  );
}

export default SaleAddForm;
