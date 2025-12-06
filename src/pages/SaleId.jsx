import { useContext, useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { ProductContext } from "../../context/productContext";
import { SaleContext } from "../../context/saleContext";
import EditSaleForm from "../../components/Sales/SaleEditForm";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { auth } from "../../firebase-config";
import {
  FaArrowLeft,
  FaPenToSquare,
  FaRegTrashCan,
  FaClipboard,
  FaClock,
  FaMoneyBillWave,
  FaCreditCard,
  FaExchangeAlt,
  FaHourglassHalf,
  FaBan,
  FaCheckCircle,
  FaSlash,
  FaShoppingCart,
  FaTag,
  FaFileAlt,
  FaCalendarAlt,
  FaHashtag,
} from "react-icons/fa";
import { FaDollarSign } from "react-icons/fa6";

const getPaymentInfo = (sale) => {
  if (sale.payment === null && sale.status === "cancelada") {
    return {
      text: "Cancelada",
      icon: <FaBan className="text-red-500 mr-1.5 flex-shrink-0" />,
      details: null,
    };
  }
  if (!sale.payment || !sale.payment.method) {
    return { text: "No especificado", icon: null, details: null };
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
      return { text: sale.payment.method, icon: null, details: null };
  }
};

const getStatusInfo = (status) => {
  let statusBadgeClass =
    "px-3 py-1 rounded-full font-medium text-sm inline-flex items-center";
  let statusIcon = null;
  let statusText = status.charAt(0).toUpperCase() + status.slice(1);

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

function SaleId() {
  const router = useRouter();
  const { saleId } = router.query;

  const { sales, loading: salesLoading, deleteSale } = useContext(SaleContext);
  const { products, loading: productsLoading } = useContext(ProductContext);

  const [selectedSale, setSelectedSale] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [saleToEdit, setSaleToEdit] = useState(null);

  const userEmail = auth.currentUser?.email;
  const isUserAllowed = userEmail === import.meta.env.VITE_USER_ADMIN;

  useEffect(() => {
    if (saleId && sales.length > 0) {
      const foundSale = sales.find((s) => s.id === saleId);
      setSelectedSale(foundSale);
    }
  }, [saleId, sales]);

  const handleEditSale = (sale) => {
    setSaleToEdit(sale);
    setShowEditModal(true);
  };

  const handleDeleteSale = async (id) => {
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
        await deleteSale(id);
        toast.success("Venta eliminada exitosamente!");
        router.push("/sales");
      } catch (error) {
        console.error("Error al eliminar la venta:", error);
        toast.error(error.message || "Error al eliminar la venta.");
      }
    }
  };

  const copyToClipboard = (text, type) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        toast.info(`${type} copiado al portapapeles.`, {
          autoClose: 1200,
          position: "bottom-center",
        });
      })
      .catch((err) => {
        console.error(`Error al copiar ${type}: `, err);
        toast.error(`No se pudo copiar el ${type}.`);
      });
  };

  if (salesLoading || productsLoading) {
    return (
      <div className="text-center p-10">Cargando detalles de la venta...</div>
    );
  }

  if (!selectedSale) {
    return (
      <div className="text-center p-10">
        <p className="text-xl text-red-500">Venta no encontrada.</p>
        <Link href="/sales" legacyBehavior>
          <a className="mt-4 inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            <FaArrowLeft className="mr-2" />
            Volver a la lista de ventas
          </a>
        </Link>
      </div>
    );
  }

  const paymentInfo = getPaymentInfo(selectedSale);
  const statusInfo = getStatusInfo(selectedSale.status);
  const orderNumberDisplay = selectedSale.id
    ? `#${selectedSale.id.slice(-5).toUpperCase()}`
    : "N/A";
  const isSaleEditable =
    selectedSale.status !== "cancelada" && selectedSale.status !== "pagada";

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <Link href="/sales" legacyBehavior>
          <a className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline">
            <FaArrowLeft className="mr-2" />
            Volver a Gestión de Ventas
          </a>
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-800 shadow-xl rounded-lg overflow-hidden">
        <div
          className={`p-6 border-b border-slate-200 dark:border-slate-700 
          ${
            selectedSale.status === "pagada"
              ? "bg-green-50 dark:bg-green-900/30"
              : selectedSale.status === "pendiente"
              ? "bg-orange-50 dark:bg-orange-900/30"
              : selectedSale.status === "cancelada"
              ? "bg-red-50 dark:bg-red-900/30"
              : "bg-slate-50 dark:bg-slate-700/50"
          }`}
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
                <FaHashtag className="mr-2 text-slate-500 dark:text-slate-400" />
                Venta {orderNumberDisplay}
              </h1>
              <div
                className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center cursor-pointer hover:text-blue-500 group"
                onClick={() => copyToClipboard(selectedSale.id, "ID de Venta")}
                title="Copiar ID completo"
              >
                ID: {selectedSale.id}
                <FaClipboard
                  className="ml-1.5 group-hover:text-blue-500"
                  size={11}
                />
              </div>
            </div>
            <div className="mt-3 sm:mt-0 flex flex-col items-start sm:items-end">
              <span className={statusInfo.badgeClass}>
                {statusInfo.icon}
                {statusInfo.text}
              </span>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 flex items-center">
                <FaCalendarAlt className="mr-2 text-slate-500 dark:text-slate-400" />
                {new Date(selectedSale.date).toLocaleDateString("es-AR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
                <FaClock className="ml-3 mr-1 text-slate-500 dark:text-slate-400" />
                {new Date(selectedSale.date).toLocaleTimeString("es-AR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-md">
              <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3 flex items-center">
                <FaShoppingCart className="mr-2 text-sky-500" />
                Productos ({selectedSale.items.length})
              </h2>
              <ul className="divide-y divide-slate-200 dark:divide-slate-600">
                {selectedSale.items.map((item, index) => {
                  const product = products.find((p) => p.id === item.productId);
                  const itemTotal = (product?.price || 0) * item.quantity;
                  return (
                    <li
                      key={index}
                      className="py-3 flex justify-between items-start"
                    >
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-100">
                          {product ? product.name : "Producto no encontrado"}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Cantidad: {item.quantity}
                          {product?.price && (
                            <span className="ml-2">
                              @{" "}
                              {product.price.toLocaleString("es-AR", {
                                style: "currency",
                                currency: "ARS",
                              })}{" "}
                              c/u
                            </span>
                          )}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {itemTotal.toLocaleString("es-AR", {
                          style: "currency",
                          currency: "ARS",
                        })}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>

            {selectedSale.description && (
              <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-md">
                <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2 flex items-center">
                  <FaFileAlt className="mr-2 text-indigo-500" />
                  Descripción / Notas
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                  {selectedSale.description}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-md">
              <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3 flex items-center">
                <FaDollarSign className="mr-2 text-emerald-500" />
                Información de Pago
              </h2>
              <div className="space-y-2">
                <div className="flex items-center text-slate-700 dark:text-slate-200">
                  {paymentInfo.icon}
                  <span className="font-medium">{paymentInfo.text}</span>
                </div>
                {paymentInfo.details && (
                  <div className="pl-6 text-sm text-slate-600 dark:text-slate-400">
                    {paymentInfo.details}
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-600">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Monto Total:
                  </p>
                  <p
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
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-md">
              <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3">
                Acciones
              </h2>
              <div className="flex flex-col space-y-2">
                <button
                  onClick={() => handleEditSale(selectedSale)}
                  disabled={!isSaleEditable}
                  title={
                    isSaleEditable
                      ? "Editar Venta"
                      : "Venta pagada o cancelada no se puede editar"
                  }
                  className={`w-full flex items-center justify-center px-4 py-2 rounded-md font-medium transition-colors
                        ${
                          !isSaleEditable
                            ? "bg-slate-300 dark:bg-slate-600 text-slate-500 dark:text-slate-400 cursor-not-allowed"
                            : "bg-yellow-500 hover:bg-yellow-600 text-white"
                        }`}
                >
                  <FaPenToSquare className="mr-2" />
                  Editar Venta
                  {!isSaleEditable && (
                    <FaSlash className="absolute opacity-50" size={28} />
                  )}
                </button>
                {isUserAllowed && (
                  <button
                    onClick={() => handleDeleteSale(selectedSale.id)}
                    title="Eliminar Venta (Administrador)"
                    className="w-full flex items-center justify-center px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md font-medium transition-colors"
                  >
                    <FaRegTrashCan className="mr-2" />
                    Eliminar Venta
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEditModal && saleToEdit && (
        <EditSaleForm sale={saleToEdit} setShowEditModal={setShowEditModal} />
      )}
    </div>
  );
}

export default SaleId;
