import { useEffect, useRef, useState } from "react";
import Modal from "../UI/Modal";
import { FaImage, FaTimesCircle } from "react-icons/fa";
import { toast } from "react-toastify";

const MAX_IMAGES = 3;

const MenuAddForm = ({ showModal, setShowModal, handleAddMenu }) => {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isAdding, setIsAdding] = useState(false);

  const previewUrlsToRevokeRef = useRef([]);

  useEffect(() => {
    previewUrlsToRevokeRef.current = previews;
  }, [previews]);

  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showModal]);

  useEffect(() => {
    if (!showModal) {
      setNombre("");
      setDescripcion("");
      setPrecio(null);
      setSelectedFiles([]);
      setIsAdding(false);
      previewUrlsToRevokeRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
      setPreviews([]);
    }
  }, [showModal]);

  useEffect(() => {
    return () => {
      previewUrlsToRevokeRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    if (!files.length) return;

    const currentFileCount = selectedFiles.length;
    const availableSlots = MAX_IMAGES - currentFileCount;

    if (files.length > availableSlots) {
      toast.warn(
        `Puedes seleccionar ${availableSlots} imágenes más como máximo (límite total ${MAX_IMAGES}).`
      );
      files.splice(availableSlots);
    }

    if (files.length === 0) return;

    const newFiles = files;
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file));

    setSelectedFiles((prevFiles) => [...prevFiles, ...newFiles]);
    setPreviews((prevPreviews) => [...prevPreviews, ...newPreviews]);

    event.target.value = null;
  };

  const handleRemoveFile = (indexToRemove) => {
    URL.revokeObjectURL(previews[indexToRemove]);

    setSelectedFiles((prevFiles) =>
      prevFiles.filter((_, index) => index !== indexToRemove)
    );
    setPreviews((prevPreviews) =>
      prevPreviews.filter((_, index) => index !== indexToRemove)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) {
      toast.error("Nombre obligatorio.");
      return;
    }
    if (precio === null || precio < 0) {
      toast.error("Precio obligatorio y positivo.");
      return;
    }

    setIsAdding(true);
    try {
      await handleAddMenu(
        {
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          precio: parseFloat(precio),
        },
        selectedFiles
      );
    } catch (error) {
      return error;
    } finally {
      setIsAdding(false);
    }
  };

  if (!showModal) return null;

  return (
    <Modal
      isOpen={showModal}
      onClose={() => setShowModal(false)}
      title="Crear Nuevo Menú/Promoción"
    >
      <form onSubmit={handleSubmit}>
        <div className="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div className="sm:flex sm:items-start">
            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
              <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100 mb-4">
                Nuevo Menú
              </h3>
              <div className="space-y-4 mb-6">
                <div>
                  <label
                    htmlFor="menu-name"
                    className="block text-sm font-medium text-left"
                  >
                    Nombre
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    autoComplete="off"
                    type="text"
                    name="name"
                    id="menu-name"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="input"
                    required
                    disabled={isAdding}
                  />
                </div>
                <div>
                  <label
                    htmlFor="promo-descripcion"
                    className="block text-sm font-medium text-left"
                  >
                    Descripción
                  </label>
                  <textarea
                    name="descripcion"
                    id="promo-descripcion"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    className="input"
                    rows="2"
                    disabled={isAdding}
                  />
                </div>
                <div>
                  <label
                    htmlFor="promo-precio"
                    className="block text-sm font-medium text-left"
                  >
                    Precio Total <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="precio"
                    id="promo-precio"
                    step="0.01"
                    min="0"
                    value={precio === null ? "" : precio}
                    onChange={(e) =>
                      setPrecio(
                        e.target.value === ""
                          ? null
                          : parseFloat(e.target.value)
                      )
                    }
                    className="input"
                    required
                    disabled={isAdding}
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-medium text-left mb-1"
                    htmlFor="file-upload"
                  >
                    Imágenes (Máx. {MAX_IMAGES})
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      <FaImage className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600 dark:text-gray-400">
                        <label
                          htmlFor="file-upload"
                          className={`relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-lime-600 hover:text-lime-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-lime-500 ${
                            isAdding ? "opacity-50 cursor-not-allowed" : ""
                          }`}
                        >
                          <span>Sube archivos</span>
                          <input
                            id="file-upload"
                            name="file-upload"
                            type="file"
                            className="sr-only"
                            multiple
                            accept="image/png, image/jpeg, image/gif, image/webp"
                            onChange={handleFileChange}
                            disabled={
                              isAdding || selectedFiles.length >= MAX_IMAGES
                            }
                          />
                        </label>
                        <p className="pl-1">o arrástralos aquí</p>{" "}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        PNG, JPG, GIF, WEBP hasta 10MB (No implementado)
                      </p>
                      {selectedFiles.length >= MAX_IMAGES && (
                        <p className="text-xs text-red-500">
                          Límite de {MAX_IMAGES} imágenes alcanzado.
                        </p>
                      )}
                    </div>
                  </div>
                  {previews.length > 0 && (
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {previews.map((previewUrl, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={previewUrl}
                            alt={`Preview ${index + 1}`}
                            className="h-24 w-full object-cover rounded-md border border-gray-200 dark:border-gray-600"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(index)}
                            disabled={isAdding}
                            className="absolute top-0 right-0 m-1 p-0.5 bg-red-600 text-white rounded-full text-xs opacity-80 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Eliminar imagen"
                          >
                            <FaTimesCircle />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <hr className="my-6 border-gray-300 dark:border-gray-600" />

              <div className="mt-8 flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-3">
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 text-base font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-lime-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => setShowModal(false)}
                  disabled={isAdding}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-lime-600 text-base font-medium text-white hover:bg-lime-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-lime-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isAdding || !nombre || precio === null}
                >
                  {isAdding ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5"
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
                      Agregando...
                    </span>
                  ) : (
                    "Agregar Menú"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default MenuAddForm;
