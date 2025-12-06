import { useContext } from "react";
import { ProductContext } from "../../context/products/productContext";
import { SaleContext } from "../../context/saleContext";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
  FaPenToSquare,
  FaRegTrashCan,
  FaClipboard,
  FaEye,
  FaTags,
} from "react-icons/fa6";
import {
  FaClock,
  FaMoneyBillWave,
  FaCreditCard,
  FaExchangeAlt,
  FaHourglassHalf,
  FaBan,
  FaCheckCircle,
  FaSlash,
  FaInfoCircle,
} from "react-icons/fa";
import { auth } from "../../firebase-config";

function SaleItem({ sale, handleEditSale, handleOpenDetailModal }) {
  const { products } = useContext(ProductContext);
  const { deleteSale } = useContext(SaleContext);

  const userEmail = auth.currentUser?.email;
  const isUserAllowed = userEmail === import.meta.env.VITE_USER_ADMIN;

  const handleDeleteSale = async (saleId) => {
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
        await deleteSale(saleId);
        toast.success("Venta eliminada exitosamente!");
      } catch (error) {
        console.error("Error al eliminar la venta:", error);
        toast.error(error.message || "Error al eliminar la venta.");
      }
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard
      .writeText(text)
      .then(() =>
        toast.info("ID de venta copiado", {
          autoClose: 1200,
          position: "bottom-center",
        })
      )
      .catch((err) => {
        console.error("Error al copiar ID: ", err);
        toast.error("No se pudo copiar el ID.");
      });
  };

  let rowClass = "block md:table-row transition-colors duration-150";
  switch (sale.status) {
    case "pendiente":
      rowClass +=
        " bg-orange-50/50 dark:bg-orange-800/20 hover:bg-orange-100/70 dark:hover:bg-orange-700/30";
      break;
    case "pagada":
      rowClass +=
        " bg-green-50/30 dark:bg-green-800/10 hover:bg-green-100/50 dark:hover:bg-green-700/20";
      break;
    case "cancelada":
      rowClass +=
        " bg-red-50/50 dark:bg-red-800/20 opacity-80 dark:opacity-70 hover:bg-red-100/70 dark:hover:bg-red-700/30";
      break;
    default:
      rowClass += " hover:bg-slate-50 dark:hover:bg-slate-700/50";
  }
  rowClass += " border-b border-slate-200 dark:border-slate-700 md:border-b-0";

  const isSaleEditable = sale.status === "pendiente";

  const getPaymentDisplayInfo = () => {
    if (sale.status === "cancelada" || !sale.payment) {
      return {
        text: "N/A (Cancelada)",
        icon: <FaBan className="text-red-400 mr-1.5 flex-shrink-0" />,
      };
    }

    if (sale.status === "pagada" && sale.payment.method === "pendiente") {
      return {
        text: "Pagada",
        icon: <FaCheckCircle className="text-green-500 mr-1.5 flex-shrink-0" />,
      };
    }

    switch (sale.payment.method) {
      case "efectivo":
        return {
          text: "Efectivo",
          icon: (
            <FaMoneyBillWave className="text-green-500 mr-1.5 flex-shrink-0" />
          ),
        };
      case "transferencia":
        return {
          text: "Transferencia",
          icon: (
            <FaExchangeAlt className="text-blue-500 mr-1.5 flex-shrink-0" />
          ),
        };
      case "tarjeta":
        return {
          text: "Tarjeta",
          icon: (
            <FaCreditCard className="text-indigo-500 mr-1.5 flex-shrink-0" />
          ),
        };
      case "pendiente":
        return {
          text: "Pago Pendiente",
          icon: (
            <FaHourglassHalf className="text-orange-500 mr-1.5 flex-shrink-0" />
          ),
        };
      case "mixto":
        return {
          text: (
            <div className="text-xs text-right md:text-left leading-tight">
              <span className="block font-medium">Mixto:</span>
              <span className="block text-slate-500 dark:text-slate-400">
                E:{" "}
                {sale.payment.cashAmount?.toLocaleString("es-AR", {
                  style: "currency",
                  currency: "ARS",
                }) || "$0.00"}
              </span>
              <span className="block text-slate-500 dark:text-slate-400">
                Otro:{" "}
                {sale.payment.cardAmount?.toLocaleString("es-AR", {
                  style: "currency",
                  currency: "ARS",
                }) || "$0.00"}
              </span>
            </div>
          ),
          icon: (
            <FaCreditCard className="text-purple-500 mr-1.5 flex-shrink-0 self-start mt-1" />
          ),
        };
      default:
        return {
          text: "No especificado",
          icon: (
            <FaInfoCircle className="text-slate-400 mr-1.5 flex-shrink-0" />
          ),
        };
    }
  };

  const getStatusDisplayInfo = () => {
    let statusBadgeClass =
      "inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-semibold";
    let statusIcon = null;
    let statusText = sale.status.charAt(0).toUpperCase() + sale.status.slice(1);
    switch (sale.status) {
      case "pendiente":
        statusBadgeClass +=
          " bg-orange-100 text-orange-700 dark:bg-orange-700/30 dark:text-orange-300";
        statusIcon = <FaHourglassHalf className="mr-1 text-orange-500" />;
        break;
      case "pagada":
        statusBadgeClass +=
          " bg-green-100 text-green-700 dark:bg-green-700/30 dark:text-green-300";
        statusIcon = <FaCheckCircle className="mr-1 text-green-500" />;
        break;
      case "cancelada":
        statusBadgeClass +=
          " bg-red-100 text-red-700 dark:bg-red-700/30 dark:text-red-300";
        statusIcon = <FaBan className="mr-1 text-red-500" />;
        break;
      default:
        statusBadgeClass +=
          " bg-slate-100 text-slate-700 dark:bg-slate-700/30 dark:text-slate-300";
        statusIcon = <FaInfoCircle className="mr-1 text-slate-500" />;
    }
    return {
      badge: (
        <span className={statusBadgeClass}>
          {statusIcon}
          {statusText}
        </span>
      ),
    };
  };

  const paymentDisplayInfo = getPaymentDisplayInfo();
  const statusDisplayInfo = getStatusDisplayInfo();
  const orderNumberDisplay = sale.id
    ? `#${sale.id.slice(-5).toUpperCase()}`
    : "N/A";
  const tdBaseClass = "block md:table-cell px-4 py-3 align-middle";

  const totalDiscountAmount = sale.totalDiscount || 0;
  const subtotalBeforeDiscounts =
    sale.subtotal !== undefined
      ? sale.subtotal
      : sale.total + totalDiscountAmount;

  return (
    <tr className={rowClass.trim()}>
      <td
        className={`${tdBaseClass} text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap`}
        data-label="Orden / Hora"
      >
        <div className="md:block text-right md:text-left">
          <div className="flex items-baseline justify-end md:justify-start mb-0.5">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {orderNumberDisplay}
            </span>
            <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 flex items-center">
              <FaClock className="mr-1 flex-shrink-0" />
              {new Date(
                sale.date?.toDate ? sale.date.toDate() : sale.date
              ).toLocaleTimeString("es-AR", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })}
            </span>
          </div>
          <div
            className="text-2xs text-slate-400 dark:text-slate-500 flex items-center justify-end md:justify-start cursor-pointer hover:text-blue-500 dark:hover:text-blue-400 group"
            title="Copiar ID completo"
            onClick={() => copyToClipboard(sale.id)}
          >
            <span className="truncate max-w-[100px] sm:max-w-[120px] md:max-w-none md:w-auto">
              {sale.id}
            </span>
            <FaClipboard
              className="ml-1.5 text-slate-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 flex-shrink-0"
              size={11}
            />
          </div>
        </div>
      </td>
      <td
        className={`${tdBaseClass} text-sm text-slate-700 dark:text-slate-200`}
        data-label="Producto"
      >
        <ul className="space-y-0.5 text-right md:text-left">
          {(sale.items || []).map((item, index) => {
            const productName =
              item.productName ||
              products.find((p) => p.id === item.productId)?.name ||
              "Producto Desconocido";
            return (
              <li key={item.productId + "-" + index} className="text-xs">
                <span className="font-medium">{productName}</span>
                <span className="text-slate-500 dark:text-slate-400">
                  {" "}
                  x {item.quantity}
                </span>
                {item.itemDiscountAmount > 0 && (
                  <span className="ml-1 text-red-500 dark:text-red-400 text-2xs">
                    (-
                    {item.itemDiscountAmount?.toLocaleString("es-AR", {
                      style: "currency",
                      currency: "ARS",
                    })}
                    )
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </td>
      <td
        className={`${tdBaseClass} text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap`}
        data-label="Pago / Estado"
      >
        <div className="text-right md:text-left">
          <div className="flex items-center justify-end md:justify-start mb-1">
            {paymentDisplayInfo.icon}
            <span
              className={
                typeof paymentDisplayInfo.text === "string" ? "ml-0.5" : ""
              }
            >
              {paymentDisplayInfo.text}
            </span>
          </div>
          <div className="flex justify-end md:justify-start">
            {statusDisplayInfo.badge}
          </div>
        </div>
      </td>
      <td
        className={`${tdBaseClass} text-sm font-semibold text-slate-700 dark:text-slate-200 text-right whitespace-nowrap`}
        data-label="Total"
      >
        <div>
          {sale.status === "cancelada" ? (
            <span className="text-red-500 dark:text-red-400 line-through">
              {sale.total?.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
              }) || "$0.00"}
            </span>
          ) : sale.status === "pendiente" ? (
            <span className="text-lg text-orange-500 dark:text-orange-400">
              {sale.total?.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
              }) || "$0.00"}
            </span>
          ) : (
            <span className="text-lg text-green-600 dark:text-green-400">
              {sale.total?.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
              }) || "$0.00"}
            </span>
          )}
        </div>
        {totalDiscountAmount > 0 && sale.status !== "cancelada" && (
          <div className="text-xs text-red-500 dark:text-red-400 mt-0.5 flex items-center justify-end">
            <FaTags size={10} className="mr-1" />
            <span>
              Desc:{" "}
              {totalDiscountAmount.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
              })}
            </span>
          </div>
        )}
        {totalDiscountAmount > 0 &&
          sale.status !== "cancelada" &&
          subtotalBeforeDiscounts !== undefined &&
          Math.abs(
            subtotalBeforeDiscounts - (sale.total + totalDiscountAmount)
          ) > 0.01 && (
            <div className="text-2xs text-slate-400 dark:text-slate-500 mt-0.5 text-right">
              (Subtotal:{" "}
              {subtotalBeforeDiscounts.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
              })}
              )
            </div>
          )}
      </td>
      <td className={`${tdBaseClass} text-center`} data-label="Acciones">
        <div className="flex justify-end md:justify-center items-center space-x-1">
          <button
            className="p-1.5 rounded-md text-sky-500 hover:text-sky-600 dark:text-sky-400 dark:hover:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-700/30 transition-colors focus:ring-2 focus:ring-sky-500"
            onClick={() => {
              if (typeof handleOpenDetailModal === "function") {
                handleOpenDetailModal(sale.id);
              } else {
                console.error("handleOpenDetailModal no es una función");
              }
            }}
            title="Ver Detalles de la Venta"
          >
            <FaEye size={16} />
          </button>
          <button
            className={`p-1.5 rounded-md transition-colors relative group ${
              !isSaleEditable
                ? "text-slate-400 dark:text-slate-600 cursor-not-allowed"
                : "text-yellow-500 hover:text-yellow-600 dark:text-yellow-400 dark:hover:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-yellow-700/30 focus:ring-2 focus:ring-yellow-500"
            }`}
            onClick={() => isSaleEditable && handleEditSale(sale)}
            disabled={!isSaleEditable}
            title={
              isSaleEditable
                ? "Editar Venta"
                : "Solo ventas pendientes pueden editarse"
            }
          >
            <FaPenToSquare size={16} />
            {!isSaleEditable && (
              <FaSlash
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 opacity-70"
                size={20}
              />
            )}
          </button>
          {isUserAllowed && (
            <button
              className="p-1.5 rounded-md text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-100 dark:hover:bg-red-700/30 transition-colors focus:ring-2 focus:ring-red-500"
              onClick={() => handleDeleteSale(sale.id)}
              title="Eliminar Venta"
            >
              <FaRegTrashCan size={16} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

export default SaleItem;
