import { useState, useEffect } from "react";
import { useCopaDeLaAmistad } from "../../context/CopaDeLaAmistad/useCopaDeLaAmistad";

const availableCategories = [
  "flor exterior pro",
  "flor exterior amateur",
  "flor indoor pro",
  "flor indoor amateur",
  "rosin flor",
  "rosin hash",
  "live rosin",
  "BHO",
  "comestibles",
];
const exclusivePairs = {
  "flor exterior pro": "flor exterior amateur",
  "flor exterior amateur": "flor exterior pro",
  "flor indoor pro": "flor indoor amateur",
  "flor indoor amateur": "flor indoor pro",
};

const ParticipantForm = ({
  editingParticipant,
  setEditingParticipant,
  setShowModal,
}) => {
  const { addParticipant, updateParticipant } = useCopaDeLaAmistad();
  const [participantData, setParticipantData] = useState({
    nombre: "",
    apodo: "",
    email: "",
    celular: "",
    categorias: [],
    banco: "",
    genetica: "",
    descripcion: "",
    status: "Pendiente de Confirmación",
  });

  useEffect(() => {
    if (editingParticipant) {
      setParticipantData({
        ...editingParticipant,
        categorias: editingParticipant.categorias || [],
      });
    } else {
      setParticipantData({
        nombre: "",
        apodo: "",
        email: "",
        celular: "",
        categorias: [],
        banco: "",
        genetica: "",
        descripcion: "",
        status: "Pendiente de Confirmación",
      });
    }
  }, [editingParticipant]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setParticipantData({ ...participantData, [name]: value });
  };

  const handleCategoryCheckboxChange = (e) => {
    const { value: category, checked } = e.target;
    let updatedCategories = [...participantData.categorias];
    if (checked) {
      updatedCategories.push(category);
      const counterpart = exclusivePairs[category];
      if (counterpart && updatedCategories.includes(counterpart)) {
        updatedCategories = updatedCategories.filter(
          (cat) => cat !== counterpart
        );
      }
    } else {
      updatedCategories = updatedCategories.filter((cat) => cat !== category);
    }
    setParticipantData({ ...participantData, categorias: updatedCategories });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingParticipant) {
      updateParticipant(editingParticipant.id, participantData);
    } else {
      addParticipant(participantData);
    }
    setEditingParticipant(null);
    setShowModal(false);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 dark:bg-gray-900/80 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white dark:bg-gray-800">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
          {editingParticipant ? "Editar Participante" : "Agregar Participante"}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label
              htmlFor="nombre"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Nombre
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={participantData.nombre}
              onChange={handleChange}
              className="input-form"
              required
            />
          </div>
          <div>
            <label
              htmlFor="apodo"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Apodo
            </label>
            <input
              type="text"
              id="apodo"
              name="apodo"
              value={participantData.apodo}
              onChange={handleChange}
              className="input-form"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={participantData.email}
              onChange={handleChange}
              className="input-form"
              required
            />
          </div>
          <div>
            <label
              htmlFor="celular"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Celular
            </label>
            <input
              type="tel"
              id="celular"
              name="celular"
              value={participantData.celular}
              onChange={handleChange}
              className="input-form"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Categorías
            </label>
            <div className="mt-2 p-3 border border-gray-300 dark:border-gray-600 rounded-md space-y-2 max-h-48 overflow-y-auto">
              {availableCategories.map((cat) => (
                <div key={cat} className="flex items-center">
                  <input
                    type="checkbox"
                    id={cat}
                    value={cat}
                    checked={participantData.categorias.includes(cat)}
                    onChange={handleCategoryCheckboxChange}
                    className="h-4 w-4 rounded border-gray-300 dark:border-gray-500 text-blue-600 focus:ring-blue-500 bg-gray-100 dark:bg-gray-600"
                  />
                  <label
                    htmlFor={cat}
                    className="ml-3 block text-sm text-gray-800 dark:text-gray-200"
                  >
                    {cat}
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div>
            <label
              htmlFor="genetica"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Genética
            </label>
            <input
              type="text"
              id="genetica"
              name="genetica"
              value={participantData.genetica}
              onChange={handleChange}
              className="input-form"
            />
          </div>
          <div>
            <label
              htmlFor="banco"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Banco
            </label>
            <input
              type="text"
              id="banco"
              name="banco"
              value={participantData.banco}
              onChange={handleChange}
              className="input-form"
            />
          </div>
          <div>
            <label
              htmlFor="descripcion"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Descripción de la planta
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={participantData.descripcion}
              onChange={handleChange}
              rows="3"
              className="input-form"
            ></textarea>
          </div>
          <div className="flex justify-end mt-6">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-200 font-bold py-2 px-4 rounded mr-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              {editingParticipant ? "Actualizar" : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default ParticipantForm;
