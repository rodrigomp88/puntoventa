import { useCopaDeLaAmistad } from "../../context/CopaDeLaAmistad/useCopaDeLaAmistad";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

const ParticipantsTable = () => {
  const { participants, loading, deleteParticipant, updateParticipant } =
    useCopaDeLaAmistad();

  const handleUpdateStatus = (id, newStatus) => {
    const participant = participants.find((p) => p.id === id);
    if (participant) {
      updateParticipant(id, { ...participant, status: newStatus });
      toast.info(`Estado del participante actualizado.`);
    }
  };

  const handleDelete = async (id) => {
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
        await deleteParticipant(id);
        toast.success("Participante eliminado exitosamente!");
      } catch {
        toast.error("Error al eliminar el participante.");
      }
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Pagado":
        return "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300";
      case "Pendiente de Confirmación":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300";
      case "Cancelado":
        return "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
    }
  };

  if (loading) {
    return (
      <p className="text-center py-8 text-gray-500 dark:text-gray-400">
        Cargando participantes...
      </p>
    );
  }

  return (
    <div className="mt-4">
      <div className="hidden md:block shadow-md rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead className="bg-slate-50 dark:bg-slate-800/70">
              <tr>
                <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase w-1/6">
                  Participante
                </th>
                <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase w-1/6">
                  Categorías
                </th>
                <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase w-2/6">
                  Descripción
                </th>
                <th className="p-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase w-1/6">
                  Fecha
                </th>
                <th className="p-4 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  Status
                </th>
                <th className="p-4 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-slate-200 dark:divide-slate-700">
              {participants.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50"
                >
                  <td className="p-4 align-top">
                    <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                      {p.nombre}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {p.apodo}
                    </div>
                  </td>
                  <td className="p-4 align-top text-sm text-slate-600 dark:text-slate-300">
                    {p.categorias?.join(", ")}
                  </td>
                  <td className="p-4 align-top text-sm text-slate-600 dark:text-slate-300 whitespace-normal">
                    {p.descripcion}
                  </td>
                  <td className="p-4 align-top text-sm text-slate-600 dark:text-slate-300">
                    {p.registrationDate?.toDate().toLocaleDateString("es-ES")}
                  </td>
                  <td className="p-4 text-center align-top">
                    <select
                      value={p.status}
                      onChange={(e) => handleUpdateStatus(p.id, e.target.value)}
                      className={`text-xs font-semibold rounded-full px-3 py-1.5 appearance-none cursor-pointer ${getStatusClass(
                        p.status
                      )}`}
                    >
                      <option value="Pendiente de Confirmación">
                        Pendiente
                      </option>
                      <option value="Pagado">Pagado</option>
                      <option value="Cancelado">Cancelado</option>
                    </select>
                  </td>
                  <td className="p-4 text-center align-top">
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="md:hidden space-y-4">
        {participants.map((p) => (
          <div
            key={p.id}
            className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4 border border-slate-200 dark:border-slate-700"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  {p.nombre}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {p.apodo}
                </p>
              </div>
              <select
                value={p.status}
                onChange={(e) => handleUpdateStatus(p.id, e.target.value)}
                className={`text-xs font-semibold rounded-full px-2 py-1 appearance-none cursor-pointer ${getStatusClass(
                  p.status
                )}`}
              >
                <option value="Pendiente de Confirmación">Pendiente</option>
                <option value="Pagado">Pagado</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div>
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Categorías:{" "}
                </span>
                <span>{p.categorias?.join(", ")}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Descripción:{" "}
                </span>
                <span>{p.descripcion}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Fecha:{" "}
                </span>
                <span>
                  {p.registrationDate?.toDate().toLocaleDateString("es-ES")}
                </span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-end">
              <button
                onClick={() => handleDelete(p.id)}
                className="text-sm text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 font-medium"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {participants.length === 0 && !loading && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-lg">
          No hay participantes registrados.
        </div>
      )}
    </div>
  );
};

export default ParticipantsTable;
