import { useMenu } from "../../context/menuContext";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { FaPenToSquare, FaRegTrashCan, FaImage } from "react-icons/fa6";

function MenuItem({ menu, handleEditMenu }) {
  const { deleteMenu } = useMenu();

  const handleDeleteMenu = async (menuId) => {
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
        await deleteMenu(menuId);
        toast.success("Menú eliminado exitosamente!");
      } catch (error) {
        console.error("Error al eliminar el menú:", error);
        toast.error(
          `Error al eliminar el menú: ${error.message || "Inténtalo de nuevo."}`
        );
      }
    }
  };

  const firstImageUrl =
    menu.imageUrls && menu.imageUrls.length > 0 ? menu.imageUrls[0] : null;

  return (
    <tr className=" hover:bg-gray-50 dark:hover:bg-gray-700/50">
      <td data-label="Imagen" className="px-4 py-2 align-middle">
        {firstImageUrl ? (
          <img
            src={firstImageUrl}
            alt={`Imagen de ${menu.nombre}`}
            className="h-12 w-12 md:h-10 md:w-10 rounded object-cover border border-gray-300 dark:border-gray-600 mx-auto md:mx-0"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        ) : (
          <div className="h-12 w-12 md:h-10 md:w-10 rounded bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-gray-400 dark:text-gray-500 mx-auto md:mx-0">
            <FaImage size={16} />
          </div>
        )}
      </td>
      <td
        data-label="Nombre"
        className="px-4 py-2 align-middle dark:text-gray-100 font-medium"
      >
        {menu.nombre}
      </td>
      <td
        data-label="Descripción"
        className="px-4 py-2 align-middle dark:text-gray-100 text-sm text-gray-600"
      >
        {menu.descripcion && menu.descripcion.length > 50
          ? `${menu.descripcion.substring(0, 50)}...`
          : menu.descripcion || "-"}
      </td>
      <td
        data-label="Precio"
        className="px-4 py-2 align-middle dark:text-gray-100"
      >
        {`$${menu.precio?.toFixed(2) ?? "0.00"}`}
      </td>
      <td data-label="Acciones" className="px-4 py-2 align-middle">
        <div className="flex justify-end md:justify-center items-center space-x-2">
          <button
            className="p-2 text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-300 rounded hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
            onClick={() => handleEditMenu(menu)}
            title="Editar Menú"
          >
            <FaPenToSquare />
          </button>

          <button
            className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 rounded hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            onClick={() => handleDeleteMenu(menu.id)}
            title="Eliminar Menú"
          >
            <FaRegTrashCan />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default MenuItem;
