import { useState, useContext, useEffect, useCallback } from "react";
import { useSale } from "../../context/saleContext";
import { ProductContext } from "../../context/products/productContext";
import { toast } from "react-toastify";
import FullScreenModal from "../UI/FullScreenModal";
import {
  FaPercentage,
  FaTag,
  FaChevronDown,
  FaChevronUp,
  FaTrashAlt,
  FaStickyNote,
  FaDollarSign,
  FaPlusSquare,
  FaMinusSquare,
} from "react-icons/fa";

const PREDEFINED_DISCOUNTS = [0, 10, 20, 30, 40, 50];

function SaleEditForm({ sale, showModal, setShowModal, onUpdateSale }) {
  const { products } = useContext(ProductContext);
  const { calculateSaleTotal: contextCalculateSaleTotal } = useSale();

  const [editedCartItems, setEditedCartItems] = useState([]);
  const [originalCartItems, setOriginalCartItems] = useState([]);
  const [saleDescription, setSaleDescription] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("efectivo");
  const [cashAmount, setCashAmount] = useState(0);
  const [cardAmount, setCardAmount] = useState(0);
  const [saleStatus, setSaleStatus] = useState("pagada");
  const [globalDiscountPercentage, setGlobalDiscountPercentage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [originalSaleId, setOriginalSaleId] = useState(null);
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);
  const [isGlobalDiscountOpen, setIsGlobalDiscountOpen] = useState(false);
  const [openItemDiscounts, setOpenItemDiscounts] = useState({});

  const isSaleEffectivelyEditable = sale?.status === "pendiente";

  const hasActiveItemDiscount = editedCartItems.some(
    (item) => item.itemDiscountPercentage > 0
  );

  const toggleItemDiscountAccordion = (itemId) => {
    setOpenItemDiscounts((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const resetEditForm = useCallback(() => {
    setEditedCartItems([]);
    setOriginalCartItems([]);
    setSaleDescription("");
    setPaymentMethod("efectivo");
    setCashAmount(0);
    setCardAmount(0);
    setSaleStatus("pagada");
    setGlobalDiscountPercentage(0);
    setOriginalSaleId(null);
    setIsLoading(false);
    setIsDescriptionOpen(false);
    setIsGlobalDiscountOpen(false);
    setOpenItemDiscounts({});
  }, []);

  const mapSaleToFormState = useCallback(
    (saleToLoad) => {
      if (!saleToLoad) return;
      setOriginalSaleId(saleToLoad.id);

      const itemsFromSale = saleToLoad.items.map((item) => {
        const productInfo = products.find((p) => p.id === item.productId);
        return {
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          productName:
            item.productName || productInfo?.name || "Producto Desconocido",
          itemDiscountPercentage: parseFloat(item.itemDiscountPercentage) || 0,
        };
      });
      setEditedCartItems(itemsFromSale);
      setOriginalCartItems(JSON.parse(JSON.stringify(itemsFromSale)));

      setSaleDescription(saleToLoad.description || "");
      setPaymentMethod(saleToLoad.payment?.method || "efectivo");
      setCashAmount(saleToLoad.payment?.cashAmount || 0);
      setCardAmount(saleToLoad.payment?.cardAmount || 0);
      setSaleStatus(saleToLoad.status || "pagada");
      setGlobalDiscountPercentage(
        parseFloat(saleToLoad.globalDiscount?.percentage) || 0
      );
      setIsDescriptionOpen(!!saleToLoad.description);
      setIsGlobalDiscountOpen(
        parseFloat(saleToLoad.globalDiscount?.percentage) > 0 &&
          (saleToLoad.items?.length > 1 || 0) &&
          !saleToLoad.items.some((item) => item.itemDiscountPercentage > 0)
      );
      const initialOpenItemDiscounts = {};
      saleToLoad.items.forEach((item) => {
        if (parseFloat(item.itemDiscountPercentage) > 0) {
          initialOpenItemDiscounts[item.productId] = true;
        }
      });
      setOpenItemDiscounts(initialOpenItemDiscounts);
    },
    [products]
  );

  useEffect(() => {
    if (showModal && sale) {
      mapSaleToFormState(sale);
    } else if (!showModal) {
      resetEditForm();
    }
  }, [showModal, sale, mapSaleToFormState, resetEditForm]);

  useEffect(() => {
    if (
      isSaleEffectivelyEditable &&
      globalDiscountPercentage > 0 &&
      editedCartItems.some((item) => item.itemDiscountPercentage > 0)
    ) {
      setEditedCartItems((prevItems) =>
        prevItems.map((item) => ({ ...item, itemDiscountPercentage: 0 }))
      );
      if (showModal)
        toast.info(
          "Descuentos de ítems eliminados al aplicar descuento global."
        );
      setOpenItemDiscounts({});
    }
  }, [
    globalDiscountPercentage,
    editedCartItems,
    showModal,
    isSaleEffectivelyEditable,
  ]);

  useEffect(() => {
    const itemDiscountIsActive = editedCartItems.some(
      (item) => item.itemDiscountPercentage > 0
    );
    if (
      isSaleEffectivelyEditable &&
      itemDiscountIsActive &&
      globalDiscountPercentage > 0
    ) {
      setGlobalDiscountPercentage(0);
      if (showModal)
        toast.info(
          "Descuento global eliminado al aplicar descuento a un ítem."
        );
    }
    if (
      isSaleEffectivelyEditable &&
      editedCartItems.length <= 1 &&
      globalDiscountPercentage > 0
    ) {
      setGlobalDiscountPercentage(0);
    }
  }, [
    editedCartItems,
    globalDiscountPercentage,
    showModal,
    isSaleEffectivelyEditable,
  ]);

  const saleCalculation = contextCalculateSaleTotal(
    editedCartItems.map((item) => ({
      ...item,
      quantity: item.quantity === "" ? 0 : Number(item.quantity),
    })),
    globalDiscountPercentage
  );

  useEffect(() => {
    if (!showModal) return;
    if (paymentMethod === "efectivo" && saleStatus === "pagada") {
      setCashAmount(saleCalculation.finalTotal);
      setCardAmount(0);
    } else if (paymentMethod === "transferencia" && saleStatus === "pagada") {
      setCashAmount(0);
      setCardAmount(saleCalculation.finalTotal);
    } else if (saleStatus !== "pagada") {
      setCashAmount(0);
      setCardAmount(0);
    }
  }, [
    paymentMethod,
    saleCalculation.finalTotal,
    globalDiscountPercentage,
    showModal,
    saleStatus,
  ]);

  const handleItemQuantityChange = (productId, newQuantityStr) => {
    if (!isSaleEffectivelyEditable) return;

    const newQuantity = parseInt(newQuantityStr, 10);
    const productInStock = products.find((p) => p.id === productId);
    const originalItem = originalCartItems.find(
      (item) => item.productId === productId
    );

    if (!productInStock || !originalItem) {
      toast.error("Error: Producto o ítem original no encontrado.");
      return;
    }

    const actualAvailableStockForItem =
      productInStock.quantity + originalItem.quantity;

    if (isNaN(newQuantity)) {
      setEditedCartItems((prevItems) =>
        prevItems.map((item) =>
          item.productId === productId ? { ...item, quantity: "" } : item
        )
      );
      return;
    }

    if (newQuantity <= 0) {
      if (editedCartItems.length > 1) {
        setEditedCartItems((prevItems) =>
          prevItems.filter((item) => item.productId !== productId)
        );
      } else {
        toast.warn(
          "No puedes eliminar el último producto. Modifica la cantidad o cancela la venta."
        );
        setEditedCartItems((prevItems) =>
          prevItems.map((item) =>
            item.productId === productId ? { ...item, quantity: 1 } : item
          )
        );
      }
      return;
    }

    if (newQuantity > actualAvailableStockForItem) {
      toast.error(
        `Stock insuficiente para ${productInStock.name}. Máximo disponible (considerando esta venta): ${actualAvailableStockForItem}.`
      );
      return;
    }

    setEditedCartItems((prevItems) =>
      prevItems.map((item) =>
        item.productId === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const incrementQuantityInCart = (productId) => {
    if (!isSaleEffectivelyEditable) return;
    const itemInCart = editedCartItems.find(
      (item) => item.productId === productId
    );
    if (itemInCart) {
      handleItemQuantityChange(
        productId,
        (Number(itemInCart.quantity) || 0) + 1
      );
    }
  };

  const decrementQuantityInCart = (productId) => {
    if (!isSaleEffectivelyEditable) return;
    const itemInCart = editedCartItems.find(
      (item) => item.productId === productId
    );
    if (itemInCart) {
      handleItemQuantityChange(
        productId,
        (Number(itemInCart.quantity) || 0) - 1
      );
    }
  };

  const handleRemoveItem = (productId) => {
    if (!isSaleEffectivelyEditable) return;
    if (editedCartItems.length <= 1 && saleStatus !== "cancelada") {
      toast.warn(
        "No puedes eliminar el último producto si la venta no está cancelada. Modifica la cantidad o cancela la venta."
      );
      return;
    }
    setEditedCartItems((prevItems) =>
      prevItems.filter((item) => item.productId !== productId)
    );
  };

  const handleItemDiscountChange = (productId, percentage) => {
    if (!isSaleEffectivelyEditable) return;
    const newPercentage = parseFloat(percentage) || 0;
    setEditedCartItems((prevItems) =>
      prevItems.map((item) =>
        item.productId === productId
          ? { ...item, itemDiscountPercentage: newPercentage }
          : item
      )
    );
    if (newPercentage > 0 && globalDiscountPercentage > 0) {
      setGlobalDiscountPercentage(0);
      if (showModal)
        toast.info(
          "Descuento global eliminado al aplicar descuento a un ítem."
        );
    }
  };

  const handleGlobalDiscountChange = (percentage) => {
    if (!isSaleEffectivelyEditable) return;
    const newPercentage = parseFloat(percentage) || 0;
    setGlobalDiscountPercentage(newPercentage);
    if (
      newPercentage > 0 &&
      editedCartItems.some((item) => item.itemDiscountPercentage > 0)
    ) {
      setEditedCartItems((prevItems) =>
        prevItems.map((item) => ({ ...item, itemDiscountPercentage: 0 }))
      );
      if (showModal)
        toast.info(
          "Descuentos de ítems eliminados al aplicar descuento global."
        );
      setOpenItemDiscounts({});
    }
  };

  const handleUpdate = async () => {
    if (!originalSaleId) {
      toast.error("No se ha cargado una venta para editar.");
      return;
    }
    if (
      editedCartItems.some(
        (item) =>
          item.quantity === "" || isNaN(item.quantity) || item.quantity <= 0
      ) &&
      saleStatus !== "cancelada"
    ) {
      toast.error(
        "Hay productos con cantidad inválida. Por favor, corrígelos o cancela la venta."
      );
      return;
    }
    if (editedCartItems.length === 0 && saleStatus !== "cancelada") {
      toast.error("La venta debe tener al menos un producto o ser cancelada.");
      return;
    }

    const finalSaleCalculation = contextCalculateSaleTotal(
      editedCartItems.map((item) => ({
        ...item,
        quantity: Number(item.quantity || 0),
      })),
      globalDiscountPercentage
    );

    const buildPaymentObject = () => {
      if (saleStatus !== "pagada") {
        return saleStatus === "cancelada" ? null : { method: "pendiente" };
      }

      switch (paymentMethod) {
        case "mixto":
          return {
            method: "mixto",
            cashAmount: parseFloat(cashAmount) || 0,
            cardAmount: parseFloat(cardAmount) || 0,
          };
        case "efectivo":
          return {
            method: "efectivo",
            cashAmount: finalSaleCalculation.finalTotal,
            cardAmount: 0,
          };
        case "transferencia":
          return {
            method: "transferencia",
            cashAmount: 0,
            cardAmount: finalSaleCalculation.finalTotal,
          };
        default:
          return null;
      }
    };

    const updatedSaleData = {
      id: originalSaleId,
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
      payment: buildPaymentObject(),
      status: saleStatus,
      subtotal: finalSaleCalculation.subtotal,
      totalItemDiscount: finalSaleCalculation.totalItemDiscount,
      globalDiscount: {
        percentage: finalSaleCalculation.globalDiscountPercentage,
        amount: finalSaleCalculation.globalDiscountAmount,
      },
      totalDiscount: finalSaleCalculation.totalDiscount,
      total: finalSaleCalculation.finalTotal,
      date: sale.date,
    };

    if (saleStatus === "pagada" && paymentMethod === "mixto") {
      const totalPago =
        (parseFloat(cashAmount) || 0) + (parseFloat(cardAmount) || 0);
      if (Math.abs(totalPago - finalSaleCalculation.finalTotal) > 0.001) {
        toast.error(
          "La suma de los montos en efectivo y tarjeta debe coincidir con el total final."
        );
        return;
      }
    }

    try {
      setIsLoading(true);
      await onUpdateSale(originalSaleId, updatedSaleData);
      setShowModal(false);
    } catch (error) {
      toast.error("Error al actualizar la venta: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const footerContent = (
    <div className="flex justify-end space-x-3">
      <button
        type="button"
        className="btn-outline"
        onClick={() => setShowModal(false)}
        disabled={isLoading}
      >
        Cancelar
      </button>
      <button
        type="button"
        className="btn-primary flex items-center"
        onClick={handleUpdate}
        disabled={
          isLoading ||
          !(isSaleEffectivelyEditable || saleStatus === "cancelada") ||
          (editedCartItems.some(
            (item) =>
              item.quantity === "" || isNaN(item.quantity) || item.quantity <= 0
          ) &&
            saleStatus !== "cancelada") ||
          (editedCartItems.length === 0 && saleStatus !== "cancelada")
        }
      >
        {isLoading && (
          <svg
            className="animate-spin h-5 w-5 mr-2 text-white"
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
        {isLoading ? "Actualizando..." : "Actualizar Venta"}
      </button>
    </div>
  );

  if (!showModal || !sale) return null;

  const showDetailsColumn =
    (editedCartItems.length > 0 ||
      globalDiscountPercentage > 0 ||
      saleDescription ||
      saleStatus) &&
    showModal;
  const canShowGlobalDiscountForEdit =
    editedCartItems.length > 1 &&
    !hasActiveItemDiscount &&
    isSaleEffectivelyEditable;

  return (
    <FullScreenModal
      isOpen={showModal}
      onClose={() => setShowModal(false)}
      title={`Editar Venta #${originalSaleId?.substring(0, 6) || ""}`}
      totalDisplay={
        (editedCartItems.length > 0 || globalDiscountPercentage > 0) &&
        showModal &&
        saleStatus !== "cancelada" ? (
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
        ) : saleStatus === "cancelada" ? (
          <span className="text-red-500 font-semibold">VENTA CANCELADA</span>
        ) : null
      }
      footerContent={footerContent}
    >
      <div
        className={`grid grid-cols-1 ${
          showDetailsColumn ? "md:grid-cols-[2fr,1fr]" : "md:grid-cols-1"
        } gap-6`}
      >
        <div className="space-y-3">
          <h4 className="text-lg font-semibold mb-2">Productos en la Venta:</h4>
          {editedCartItems.length > 0 ? (
            <>
              <div className="max-h-[calc(100vh-520px)] sm:max-h-[calc(100vh-480px)] overflow-y-auto pr-2 space-y-3">
                {saleCalculation.itemsWithDetails.map((calculatedItem) => {
                  const productInStock = products.find(
                    (p) => p.id === calculatedItem.productId
                  );
                  const originalItemData = originalCartItems.find(
                    (item) => item.productId === calculatedItem.productId
                  );
                  const maxStockForItem =
                    productInStock && originalItemData
                      ? productInStock.quantity + originalItemData.quantity
                      : productInStock
                      ? productInStock.quantity
                      : 0;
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
                              Stock actual del sistema:{" "}
                              {productInStock.quantity}
                            </p>
                          )}
                          {originalItemData && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              (Máx. p/ esta venta: {maxStockForItem})
                            </p>
                          )}
                        </div>
                        {isSaleEffectivelyEditable && (
                          <button
                            onClick={() =>
                              handleRemoveItem(calculatedItem.productId)
                            }
                            className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-800"
                            aria-label="Quitar producto"
                          >
                            <FaTrashAlt size={16} />
                          </button>
                        )}
                      </div>
                      {isSaleEffectivelyEditable && (
                        <>
                          <div className="flex items-center space-x-2 my-2">
                            <label
                              htmlFor={`qty-edit-${calculatedItem.productId}`}
                              className="text-sm font-medium text-gray-700 dark:text-gray-300"
                            >
                              Cantidad:
                            </label>
                            <button
                              onClick={() =>
                                decrementQuantityInCart(
                                  calculatedItem.productId
                                )
                              }
                              className="p-1 text-red-500 hover:text-red-700 disabled:opacity-50"
                              disabled={
                                !isSaleEffectivelyEditable ||
                                calculatedItem.quantity <= 1
                              }
                              aria-label="Disminuir cantidad"
                            >
                              <FaMinusSquare size={18} />
                            </button>
                            <input
                              type="number"
                              id={`qty-edit-${calculatedItem.productId}`}
                              min="0"
                              max={maxStockForItem}
                              value={
                                calculatedItem.quantity === ""
                                  ? ""
                                  : Number(calculatedItem.quantity)
                              }
                              onChange={(e) =>
                                handleItemQuantityChange(
                                  calculatedItem.productId,
                                  e.target.value
                                )
                              }
                              disabled={!isSaleEffectivelyEditable}
                              className="input-form w-20 text-center text-sm py-1"
                            />
                            <button
                              onClick={() =>
                                incrementQuantityInCart(
                                  calculatedItem.productId
                                )
                              }
                              className="p-1 text-green-500 hover:text-green-700 disabled:opacity-50"
                              disabled={
                                !isSaleEffectivelyEditable ||
                                calculatedItem.quantity >= maxStockForItem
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
                                  globalDiscountPercentage > 0 ||
                                  !isSaleEffectivelyEditable
                                    ? "bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                                    : "text-lime-700 bg-lime-100 dark:bg-lime-900 dark:text-lime-300 hover:bg-lime-200 dark:hover:bg-lime-800"
                                }`}
                                disabled={
                                  globalDiscountPercentage > 0 ||
                                  !isSaleEffectivelyEditable
                                }
                              >
                                <span>Descuento Ítem</span>
                                {openItemDiscounts[calculatedItem.productId] ? (
                                  <FaChevronUp className="w-5 h-5 text-lime-500" />
                                ) : (
                                  <FaChevronDown className="w-5 h-5 text-lime-500" />
                                )}
                              </button>
                              {openItemDiscounts[calculatedItem.productId] &&
                                !globalDiscountPercentage > 0 &&
                                isSaleEffectivelyEditable && (
                                  <div className="px-2 pt-3 pb-1 text-sm border-l border-r border-b border-lime-200 dark:border-lime-800 rounded-b-lg">
                                    <div className="flex flex-wrap gap-1">
                                      {PREDEFINED_DISCOUNTS.map((perc) => (
                                        <button
                                          key={`edit-item-${calculatedItem.productId}-disc-${perc}`}
                                          type="button"
                                          onClick={() =>
                                            handleItemDiscountChange(
                                              calculatedItem.productId,
                                              perc
                                            )
                                          }
                                          className={`px-2 py-1 text-xs rounded-md border ${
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
                        </>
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
                    {editedCartItems.length}
                  </span>
                </p>
              </div>
            </>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">
              No hay productos en esta venta (o fue cancelada y vaciada).
            </p>
          )}
        </div>
        {showDetailsColumn && (
          <div className="space-y-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg shadow">
            <h4 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100">
              Detalles de la Venta
            </h4>
            {isSaleEffectivelyEditable && (
              <div>
                <button
                  onClick={() => setIsDescriptionOpen(!isDescriptionOpen)}
                  className="flex justify-between w-full px-4 py-2 text-sm font-medium text-left text-gray-900 bg-gray-100 dark:bg-gray-700 dark:text-gray-50 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
                >
                  <span className="flex items-center">
                    <FaStickyNote className="mr-2" />
                    Descripción (Opcional)
                  </span>
                  {isDescriptionOpen ? (
                    <FaChevronUp className="w-5 h-5" />
                  ) : (
                    <FaChevronDown className="w-5 h-5" />
                  )}
                </button>
                {isDescriptionOpen && (
                  <div className="px-2 pt-3 pb-1 text-sm border-l border-r border-b border-gray-200 dark:border-gray-600 rounded-b-lg">
                    <textarea
                      id="edit-sale-description"
                      value={saleDescription}
                      onChange={(e) => setSaleDescription(e.target.value)}
                      rows="2"
                      className="input-form w-full"
                      placeholder="Notas sobre la venta..."
                      disabled={!isSaleEffectivelyEditable}
                    />
                  </div>
                )}
              </div>
            )}
            {canShowGlobalDiscountForEdit && (
              <div>
                <button
                  onClick={() => setIsGlobalDiscountOpen(!isGlobalDiscountOpen)}
                  className={`flex justify-between w-full px-4 py-2 text-sm font-medium text-left rounded-lg focus:outline-none focus-visible:ring focus-visible:ring-gray-500 focus-visible:ring-opacity-75 ${
                    hasActiveItemDiscount || !isSaleEffectivelyEditable
                      ? "bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                      : "text-gray-900 bg-gray-100 dark:bg-gray-700 dark:text-gray-50 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                  disabled={hasActiveItemDiscount || !isSaleEffectivelyEditable}
                >
                  <span className="flex items-center">
                    <FaDollarSign className="mr-2" />
                    Descuento Global
                  </span>
                  {isGlobalDiscountOpen ? (
                    <FaChevronUp className="w-5 h-5" />
                  ) : (
                    <FaChevronDown className="w-5 h-5" />
                  )}
                </button>
                {isGlobalDiscountOpen &&
                  !hasActiveItemDiscount &&
                  isSaleEffectivelyEditable && (
                    <div className="px-2 pt-3 pb-1 text-sm border-l border-r border-b border-gray-200 dark:border-gray-600 rounded-b-lg">
                      <div className="flex flex-wrap gap-2 mt-1">
                        {PREDEFINED_DISCOUNTS.map((perc) => (
                          <button
                            key={`edit-global-disc-${perc}`}
                            type="button"
                            onClick={() => handleGlobalDiscountChange(perc)}
                            className={`px-3 py-1.5 text-sm rounded-lg border-2 ${
                              globalDiscountPercentage === perc
                                ? "bg-lime-600 text-white border-lime-700 scale-105"
                                : "bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 border-gray-300 dark:border-gray-500 hover:border-lime-500"
                            }`}
                          >
                            <FaPercentage className="inline mr-1 mb-0.5" />{" "}
                            {perc}%
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            )}
            {globalDiscountPercentage > 0 && isSaleEffectivelyEditable && (
              <p className="text-sm text-green-600 dark:text-green-400 mt-2 flex items-center">
                <FaTag size={14} className="mr-1" /> Desc. global: $
                {saleCalculation.globalDiscountAmount.toFixed(2)} (
                {saleCalculation.globalDiscountPercentage}%)
              </p>
            )}
            <div>
              <label
                htmlFor="edit-saleStatus"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Estado
              </label>
              <select
                id="edit-saleStatus"
                value={saleStatus}
                onChange={(e) => setSaleStatus(e.target.value)}
                className="input-form w-full"
                disabled={!isSaleEffectivelyEditable}
              >
                <option value="pagada">Pagada</option>
                <option value="pendiente">Pendiente</option>
                <option value="cancelada">Cancelada</option>
              </select>
            </div>
            {saleStatus === "pagada" && (
              <div>
                <label
                  htmlFor="edit-paymentMethod"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Método Pago
                </label>
                <select
                  id="edit-paymentMethod"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="input-form w-full"
                  disabled={!isSaleEffectivelyEditable}
                >
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia/Tarjeta</option>
                  <option value="mixto">Mixto</option>
                </select>
              </div>
            )}
            {saleStatus === "pagada" && paymentMethod === "mixto" && (
              <div className="grid grid-cols-2 gap-4 p-3 border border-gray-200 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700">
                <div>
                  <label
                    htmlFor="edit-cashAmount"
                    className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Efectivo
                  </label>
                  <input
                    type="number"
                    id="edit-cashAmount"
                    value={cashAmount}
                    onChange={(e) =>
                      setCashAmount(parseFloat(e.target.value) || 0)
                    }
                    className="input-form w-full text-sm"
                    placeholder="0.00"
                    disabled={!isSaleEffectivelyEditable}
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-cardAmount"
                    className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Tarjeta/Transf.
                  </label>
                  <input
                    type="number"
                    id="edit-cardAmount"
                    value={cardAmount}
                    onChange={(e) =>
                      setCardAmount(parseFloat(e.target.value) || 0)
                    }
                    className="input-form w-full text-sm"
                    placeholder="0.00"
                    disabled={!isSaleEffectivelyEditable}
                  />
                </div>
              </div>
            )}
            {saleStatus === "pagada" &&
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
            {saleStatus === "cancelada" && (
              <div className="p-3 border border-red-500 bg-red-50 dark:bg-red-900 dark:border-red-700 rounded-md text-center">
                <p className="font-semibold text-red-700 dark:text-red-300">
                  Esta venta ha sido marcada como CANCELADA.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </FullScreenModal>
  );
}

export default SaleEditForm;
