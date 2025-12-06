import { useContext, useState, useEffect } from "react";
import { ProductContext } from "../../context/products/productContext";
import { SaleContext } from "../../context/saleContext";
import EditSaleForm from "./SaleEditForm";
import FullScreenModal from "../UI/FullScreenModal";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { auth } from "../../firebase-config";
import {
  FaClipboard,
  FaClock,
  FaMoneyBillWave,
  FaCreditCard,
  FaExchangeAlt,
  FaHourglassHalf,
  FaBan,
  FaCheckCircle,
  FaShoppingCart,
  FaTag,
  FaCalendarAlt,
  FaInfoCircle,
  FaFileAlt,
} from "react-icons/fa";
import {
  FaDollarSign,
  FaPenToSquare,
  FaRegTrashCan,
  FaSlash,
} from "react-icons/fa6";

const getPaymentInfo = (sale) => {
  if (!sale || !sale.payment) {
    if (sale && sale.status === "cancelada")
      return {
        text: "Cancelada",
        icon: <FaBan className="text-red-500 mr-2 flex-shrink-0" />,
        details: null,
      };
    return {
      text: "No especificado",
      icon: <FaInfoCircle className="text-slate-400 mr-2" />,
      details: null,
    };
  }

  if (sale.status === "pagada" && sale.payment.method === "pendiente") {
    return {
      text: "Pagada",
      icon: <FaCheckCircle className="text-green-500 mr-2 flex-shrink-0" />,
      details: null,
    };
  }

  switch (sale.payment.method) {
    case "efectivo":
      return {
        text: "Efectivo",
        icon: <FaMoneyBillWave className="text-green-500 mr-2 flex-shrink-0" />,
        details: null,
      };
    case "transferencia":
      return {
        text: "Transferencia",
        icon: <FaExchangeAlt className="text-blue-500 mr-2 flex-shrink-0" />,
        details: null,
      };
    case "tarjeta":
      return {
        text: "Tarjeta",
        icon: <FaCreditCard className="text-indigo-500 mr-2 flex-shrink-0" />,
        details: null,
      };
    case "pendiente":
      return {
        text: "Pago Pendiente",
        icon: (
          <FaHourglassHalf className="text-orange-500 mr-2 flex-shrink-0" />
        ),
        details: null,
      };
    case "mixto":
      return {
        text: "Mixto",
        icon: <FaCreditCard className="text-purple-500 mr-2 flex-shrink-0" />,
        details: (
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            <p>
              Efectivo:{" "}
              {sale.payment.cashAmount?.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
              }) || "$0.00"}
            </p>
            <p>
              Otro:{" "}
              {sale.payment.cardAmount?.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
              }) || "$0.00"}
            </p>
          </div>
        ),
      };
    default:
      return {
        text: sale.payment.method,
        icon: <FaInfoCircle className="text-slate-400 mr-2" />,
        details: null,
      };
  }
};

const getStatusInfo = (status) => {
  let statusBadgeClass =
    "px-3 py-1 rounded-full font-medium text-sm inline-flex items-center";
  let statusIcon = null;
  let statusText = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Desconocido";
  switch (status) {
    case "pendiente":
      statusBadgeClass +=
        " bg-orange-100 text-orange-700 dark:bg-orange-700/30 dark:text-orange-300";
      statusIcon = <FaHourglassHalf className="mr-1.5" />;
      break;
    case "pagada":
      statusBadgeClass +=
        " bg-green-100 text-green-700 dark:bg-green-700/30 dark:text-green-300";
      statusIcon = <FaCheckCircle className="mr-1.5" />;
      break;
    case "cancelada":
      statusBadgeClass +=
        " bg-red-100 text-red-700 dark:bg-red-700/30 dark:text-red-300";
      statusIcon = <FaBan className="mr-1.5" />;
      break;
    default:
      statusBadgeClass +=
        " bg-slate-100 text-slate-700 dark:bg-slate-700/30 dark:text-slate-300";
      statusIcon = <FaTag className="mr-1.5" />;
  }
  return { badgeClass: statusBadgeClass, icon: statusIcon, text: statusText };
};

function SaleDetailModal({ isOpen, onClose, saleId }) {
  const {
    sales,
    loading: salesLoading,
    deleteSale,
    updateSale,
  } = useContext(SaleContext);
  const { products, loading: productsLoading } = useContext(ProductContext);

  const [selectedSale, setSelectedSale] = useState(null);
  const [showEditModalState, setShowEditModalState] = useState(false);

  const userEmail = auth.currentUser?.email;
  const VITE_USER_ADMIN = import.meta.env.VITE_USER_ADMIN;
  const isUserAllowed = userEmail === VITE_USER_ADMIN;

  useEffect(() => {
    if (saleId && sales.length > 0) {
      const foundSale = sales.find((s) => s.id === saleId);
      setSelectedSale(foundSale);
    } else {
      setSelectedSale(null);
    }
  }, [saleId, sales]);

  const handleOpenEditModal = () => {
    if (selectedSale) {
      setShowEditModalState(true);
    }
  };

  const handleActualUpdateSale = async (id, data) => {
    await updateSale(id, data);
    const updatedSaleFromContext = sales.find((s) => s.id === id);
    if (updatedSaleFromContext) {
      setSelectedSale(updatedSaleFromContext);
    } else {
      const freshSale = { ...selectedSale, ...data, id: id };
      setSelectedSale(freshSale);
    }
  };

  const handleDeleteSaleLocal = async () => {
    if (!selectedSale) return;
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
        await deleteSale(selectedSale.id);
        toast.success("Venta eliminada exitosamente!");
        onClose();
      } catch (error) {
        console.error("Error al eliminar la venta:", error);
        toast.error(error.message || "Error al eliminar la venta.");
      }
    }
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard
      .writeText(text)
      .then(() =>
        toast.info(`${type} copiado.`, {
          autoClose: 1200,
          position: "bottom-center",
        })
      )
      .catch((err) => {
        console.error(`Error al copiar ${type}: `, err);
        toast.error(`No se pudo copiar el ${type}.`);
      });
  };

  if (!isOpen) return null;

  const isLoadingState = salesLoading || productsLoading;

  const renderLoading = () => (
    <FullScreenModal
      isOpen={true}
      onClose={onClose}
      title="Cargando Venta..."
      footerContent={null}
    >
      <div className="p-6 text-center">Cargando detalles de la venta...</div>
    </FullScreenModal>
  );

  const renderNotFound = () => (
    <FullScreenModal
      isOpen={true}
      onClose={onClose}
      title="Error"
      footerContent={
        <button onClick={onClose} className="btn-primary">
          Cerrar
        </button>
      }
    >
      <div className="p-6 text-center">
        <p className="text-xl text-red-500">
          Venta no encontrada o ID no proporcionado.
        </p>
      </div>
    </FullScreenModal>
  );

  if (isLoadingState && !selectedSale) return renderLoading();
  if (!selectedSale && !isLoadingState) return renderNotFound();
  if (!selectedSale && isLoadingState) return renderLoading();

  const paymentInfo = getPaymentInfo(selectedSale);
  const statusInfo = getStatusInfo(selectedSale.status);
  const orderNumberDisplay = selectedSale.id
    ? `#${selectedSale.id.slice(-5).toUpperCase()}`
    : "N/A";
  const isSaleEditable = selectedSale.status === "pendiente";
  const grossSubtotal = selectedSale.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalItemDiscountFromItems = selectedSale.items.reduce(
    (acc, item) => acc + (item.itemDiscountAmount || 0),
    0
  );
  const globalDiscountAmountFromSale = selectedSale.globalDiscount?.amount || 0;
  const totalDiscountFromSale =
    selectedSale.totalDiscount !== undefined
      ? selectedSale.totalDiscount
      : totalItemDiscountFromItems + globalDiscountAmountFromSale;

  const modalTitle = (
    <div className="flex flex-col">
      <span className="text-lg sm:text-xl">
        Detalle Venta {orderNumberDisplay}
      </span>
      <div
        className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center cursor-pointer hover:text-blue-500 group"
        onClick={() => copyToClipboard(selectedSale.id, "ID de Venta")}
        title="Copiar ID completo"
      >
        ID: {selectedSale.id}
        <FaClipboard className="ml-1.5 group-hover:text-blue-500" size={10} />
      </div>
    </div>
  );

  const totalDisplayContent = (
    <div className="text-right text-sm">
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Subtotal Bruto:{" "}
        {grossSubtotal.toLocaleString("es-AR", {
          style: "currency",
          currency: "ARS",
        })}
      </p>
      {totalDiscountFromSale > 0 && selectedSale.status !== "cancelada" && (
        <p className="text-xs text-red-500 dark:text-red-400">
          Descuentos: -
          {totalDiscountFromSale.toLocaleString("es-AR", {
            style: "currency",
            currency: "ARS",
          })}
        </p>
      )}
      <p
        className={`text-lg font-bold ${
          selectedSale.status === "cancelada"
            ? "text-red-500 dark:text-red-400 line-through"
            : "text-lime-500 dark:text-lime-400"
        }`}
      >
        Total:{" "}
        {selectedSale.total?.toLocaleString("es-AR", {
          style: "currency",
          currency: "ARS",
        }) || "$0.00"}
      </p>
    </div>
  );

  const footerModalContent = (
    <div className="flex flex-col sm:flex-row sm:justify-end sm:space-x-2 space-y-2 sm:space-y-0 w-full">
      <button
        onClick={handleOpenEditModal}
        disabled={!isSaleEditable}
        title={
          isSaleEditable
            ? "Editar Venta"
            : "Solo ventas pendientes pueden editarse"
        }
        className={`btn-warning flex items-center justify-center ${
          !isSaleEditable && "opacity-50 cursor-not-allowed relative"
        }`}
      >
        <FaPenToSquare className="mr-2" />
        Editar
        {!isSaleEditable && (
          <FaSlash
            className="absolute opacity-50"
            size={24}
            style={{ pointerEvents: "none" }}
          />
        )}
      </button>
      {isUserAllowed && (
        <button
          onClick={handleDeleteSaleLocal}
          title="Eliminar Venta (Administrador)"
          className="btn-danger flex items-center justify-center"
        >
          <FaRegTrashCan className="mr-2" />
          Eliminar
        </button>
      )}
      <button
        onClick={onClose}
        className="btn-outline flex items-center justify-center"
      >
        Cerrar
      </button>
    </div>
  );

  return (
    <>
      <FullScreenModal
        isOpen={isOpen && !showEditModalState}
        onClose={onClose}
        title={modalTitle}
        totalDisplay={totalDisplayContent}
        footerContent={footerModalContent}
      >
        <div className="grid grid-cols-1 md:grid-cols-[2fr,1fr] gap-6">
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center">
                <FaShoppingCart className="mr-2 text-sky-600 dark:text-sky-400" />
                Productos ({selectedSale.items.length})
              </h3>
              <ul className="divide-y divide-slate-200 dark:divide-slate-700 max-h-96 overflow-y-auto pr-2">
                {selectedSale.items.map((item, index) => {
                  const product = products.find((p) => p.id === item.productId);
                  const itemOriginalSubtotal =
                    (item.unitPrice || 0) * item.quantity;
                  return (
                    <li key={item.productId + "-" + index} className="py-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-sm text-slate-800 dark:text-slate-100">
                            {item.productName ||
                              product?.name ||
                              "Producto Desconocido"}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {item.quantity} x{" "}
                            {item.unitPrice?.toLocaleString("es-AR", {
                              style: "currency",
                              currency: "ARS",
                            })}
                          </p>
                        </div>
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                          {itemOriginalSubtotal.toLocaleString("es-AR", {
                            style: "currency",
                            currency: "ARS",
                          })}
                        </p>
                      </div>
                      {item.itemDiscountAmount > 0 && (
                        <div className="text-right mt-1">
                          <p className="text-xs text-red-500 dark:text-red-400 flex items-center justify-end">
                            <FaTag size={10} className="mr-1" /> Desc. Ítem: -
                            {item.itemDiscountAmount.toLocaleString("es-AR", {
                              style: "currency",
                              currency: "ARS",
                            })}
                            {item.itemDiscountPercentage > 0 &&
                              ` (${item.itemDiscountPercentage}%)`}
                          </p>
                          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Subtotal Ítem:{" "}
                            {item.itemFinalPrice?.toLocaleString("es-AR", {
                              style: "currency",
                              currency: "ARS",
                            })}
                          </p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            {selectedSale.description && (
              <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2 flex items-center">
                  <FaFileAlt className="mr-2 text-indigo-600 dark:text-indigo-400" />
                  Descripción / Notas
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                  {selectedSale.description}
                </p>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center">
                <FaCalendarAlt className="mr-2 text-slate-500" />
                Fecha y Estado
              </h3>
              <div className={statusInfo.badgeClass + " mb-3"}>
                {statusInfo.icon}
                {statusInfo.text}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 flex items-center">
                <FaCalendarAlt className="mr-1.5 text-slate-400" />
                {new Date(
                  selectedSale.date?.toDate
                    ? selectedSale.date.toDate()
                    : selectedSale.date
                ).toLocaleDateString("es-AR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 flex items-center mt-1">
                <FaClock className="ml-0.5 mr-1.5 text-slate-400" />
                {new Date(
                  selectedSale.date?.toDate
                    ? selectedSale.date.toDate()
                    : selectedSale.date
                ).toLocaleTimeString("es-AR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center">
                <FaDollarSign className="mr-2 text-emerald-500" />
                Información de Pago
              </h3>
              <div className="space-y-2">
                <div className="flex items-center text-sm text-slate-700 dark:text-slate-200">
                  {paymentInfo.icon}
                  <span className="font-medium ml-1">{paymentInfo.text}</span>
                </div>
                {paymentInfo.details && (
                  <div className="pl-8 text-sm text-slate-600 dark:text-slate-400">
                    {paymentInfo.details}
                  </div>
                )}

                <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
                    <span>Subtotal Bruto:</span>
                    <span>
                      {grossSubtotal.toLocaleString("es-AR", {
                        style: "currency",
                        currency: "ARS",
                      })}
                    </span>
                  </div>
                  {totalDiscountFromSale > 0 &&
                    selectedSale.status !== "cancelada" && (
                      <>
                        {totalItemDiscountFromItems > 0 && (
                          <div className="flex justify-between text-sm text-red-500 dark:text-red-400">
                            <span>Descuentos Ítems:</span>
                            <span>
                              -
                              {totalItemDiscountFromItems.toLocaleString(
                                "es-AR",
                                { style: "currency", currency: "ARS" }
                              )}
                            </span>
                          </div>
                        )}
                        {globalDiscountAmountFromSale > 0 && (
                          <div className="flex justify-between text-sm text-red-500 dark:text-red-400">
                            <span>
                              Desc. Global (
                              {selectedSale.globalDiscount?.percentage || 0}%):
                            </span>
                            <span>
                              -
                              {globalDiscountAmountFromSale.toLocaleString(
                                "es-AR",
                                { style: "currency", currency: "ARS" }
                              )}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm font-medium text-slate-600 dark:text-slate-300 pt-1.5 border-t border-dashed border-slate-300 dark:border-slate-600">
                          <span>Subtotal Neto:</span>
                          <span>
                            {(
                              grossSubtotal - totalDiscountFromSale
                            ).toLocaleString("es-AR", {
                              style: "currency",
                              currency: "ARS",
                            })}
                          </span>
                        </div>
                      </>
                    )}
                  <div className="flex justify-between items-baseline pt-2">
                    <span className="text-base font-semibold text-slate-800 dark:text-slate-100">
                      Monto Total:
                    </span>
                    <span
                      className={`text-2xl font-bold ${
                        selectedSale.status === "cancelada"
                          ? "text-red-500 dark:text-red-400 line-through"
                          : "text-green-600 dark:text-green-400"
                      }`}
                    >
                      {selectedSale.total?.toLocaleString("es-AR", {
                        style: "currency",
                        currency: "ARS",
                      }) || "$0.00"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </FullScreenModal>

      {showEditModalState && selectedSale && (
        <EditSaleForm
          sale={selectedSale}
          showModal={showEditModalState}
          setShowModal={setShowEditModalState}
          onUpdateSale={handleActualUpdateSale}
        />
      )}
    </>
  );
}

export default SaleDetailModal;
