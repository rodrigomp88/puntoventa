import { useEffect, useState, useMemo, useRef } from "react";
import Modal from "../UI/Modal";
import { toast } from "react-toastify";
import { FaTrash, FaImage, FaTimesCircle } from "react-icons/fa";

const MAX_IMAGES = 3;

const MenuEditForm = ({
  showEditModal,
  setShowEditModal,
  menu,
  handleUpdateMenu,
}) => {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState(null);

  const [existingImageUrls, setExistingImageUrls] = useState([]);
  const [imagesToDelete, setImagesToDelete] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [isUpdatingState, setIsUpdatingState] = useState(false);

  const previewUrlsToRevokeRef = useRef([]);

  useEffect(() => {
    previewUrlsToRevokeRef.current = previews;
  }, [previews]);

  useEffect(() => {
    if (showEditModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showEditModal]);

  useEffect(() => {
    if (showEditModal && menu) {
      setNombre(menu.nombre || "");
      setDescripcion(menu.descripcion || "");
      setPrecio(menu.precio !== null ? menu.precio : null);
      const currentUrls = Array.isArray(menu.imageUrls) ? menu.imageUrls : [];
      setExistingImageUrls(currentUrls);

      setImagesToDelete([]);
      setSelectedFiles([]);
      setIsUpdatingState(false);

      previewUrlsToRevokeRef.current.forEach((url) => URL.revokeObjectURL(url));
      setPreviews([]);
    } else if (!showEditModal) {
      previewUrlsToRevokeRef.current.forEach((url) => URL.revokeObjectURL(url));
      setPreviews([]);
    }
  }, [showEditModal, menu]);

  useEffect(() => {
    return () => {
      previewUrlsToRevokeRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const currentVisibleImageUrls = useMemo(() => {
    return existingImageUrls.filter((url) => !imagesToDelete.includes(url));
  }, [existingImageUrls, imagesToDelete]);

  const totalCurrentImageCount =
    currentVisibleImageUrls.length + selectedFiles.length;
  const canAddMoreFiles = totalCurrentImageCount < MAX_IMAGES;

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    if (!files.length) return;

    const availableSlots = MAX_IMAGES - totalCurrentImageCount;

    if (files.length > availableSlots) {
      toast.warn(
        `Puedes seleccionar ${
          availableSlots > 0 ? availableSlots : 0
        } imágenes más (límite total ${MAX_IMAGES}).`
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

  const handleRemoveNewFile = (indexToRemove) => {
    URL.revokeObjectURL(previews[indexToRemove]);
    setSelectedFiles((prevFiles) =>
      prevFiles.filter((_, index) => index !== indexToRemove)
    );
    setPreviews((prevPreviews) =>
      prevPreviews.filter((_, index) => index !== indexToRemove)
    );
  };

  const handleMarkForDelete = (urlToDelete) => {
    setImagesToDelete((prev) => [...prev, urlToDelete]);
  };

  const handleUnmarkForDelete = (urlToKeep) => {
    setImagesToDelete((prev) => prev.filter((url) => url !== urlToKeep));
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
    if (!menu?.id) {
      toast.error("Error: Falta ID del menú.");
      return;
    }

    setIsUpdatingState(true);

    try {
      const menuDataToUpdate = {
        id: menu.id,
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        precio: parseFloat(precio),
        imageUrls: existingImageUrls.filter(
          (url) => !imagesToDelete.includes(url)
        ),
      };

      await handleUpdateMenu(menuDataToUpdate, selectedFiles, imagesToDelete);
    } catch (error) {
      toast.error("Error en handleSubmit de MenuEditForm:", error);
    } finally {
      setIsUpdatingState(false);
    }
  };

  if (!showEditModal || !menu) return null;

  return (
    <Modal
      isOpen={showEditModal}
      onClose={() => !isUpdatingState && setShowEditModal(false)}
      title="Editar Menú/Promoción"
    >
      <form onSubmit={handleSubmit}>
        <div className="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div className="sm:flex sm:items-start">
            <div className="mt-3 sm:mt-0 sm:ml-4 sm:text w-full">
              <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100 mb-4">
                Editar Menú
              </h3>
              <div className="space-y-4 mb-6">
                <div>
                  <label
                    htmlFor="edit-promo-nombre"
                    className="block text-sm font-medium text-left"
                  >
                    Nombre Menú <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    id="edit-promo-nombre"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="input"
                    required
                    disabled={isUpdatingState}
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-promo-descripcion"
                    className="block text-sm font-medium text-left"
                  >
                    Descripción
                  </label>
                  <textarea
                    name="descripcion"
                    id="edit-promo-descripcion"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    className="input"
                    rows="2"
                    disabled={isUpdatingState}
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-promo-precio"
                    className="block text-sm font-medium text-left"
                  >
                    Precio Total <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="precio"
                    id="edit-promo-precio"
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
                    disabled={isUpdatingState}
                  />
                </div>
              </div>

              <div className="mb-6">
                <h4 className="text-md font-semibold mb-3 text-gray-700 dark:text-gray-200">
                  Imágenes (Máx. {MAX_IMAGES})
                </h4>
                {existingImageUrls.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                      Imágenes actuales:
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {existingImageUrls.map((url, index) => (
                        <div key={url} className="relative group">
                          <img
                            src={url}
                            alt={`Imagen existente ${index + 1}`}
                            className={`h-24 w-full object-cover rounded-md border border-gray-200 dark:border-gray-600 ${
                              imagesToDelete.includes(url)
                                ? "opacity-40 grayscale"
                                : ""
                            }`}
                          />
                          {imagesToDelete.includes(url) ? (
                            <button
                              type="button"
                              onClick={() => handleUnmarkForDelete(url)}
                              disabled={isUpdatingState}
                              className="absolute top-0 right-0 m-1 p-0.5 bg-blue-600 text-white rounded-full text-xs opacity-90 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Cancelar eliminación"
                            >
                              <FaTimesCircle />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleMarkForDelete(url)}
                              disabled={isUpdatingState}
                              className="absolute top-0 right-0 m-1 p-0.5 bg-red-600 text-white rounded-full text-xs opacity-80 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Eliminar esta imagen"
                            >
                              <FaTrash size={10} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    {imagesToDelete.length > 0 && (
                      <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                        Las imágenes marcadas se borrarán al guardar.
                      </p>
                    )}
                  </div>
                )}

                {canAddMoreFiles && (
                  <div>
                    <label
                      className="block text-sm font-medium text-left mb-1"
                      htmlFor="edit-file-upload"
                    >
                      Añadir nuevas imágenes (
                      {MAX_IMAGES - totalCurrentImageCount} disponibles)
                    </label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
                      <div className="space-y-1 text-center">
                        <FaImage className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600 dark:text-gray-400">
                          <label
                            htmlFor="edit-file-upload"
                            className={`relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-lime-600 hover:text-lime-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-lime-500 ${
                              isUpdatingState || !canAddMoreFiles
                                ? "opacity-50 cursor-not-allowed"
                                : ""
                            }`}
                          >
                            <span>Sube archivos</span>
                            <input
                              id="edit-file-upload"
                              name="edit-file-upload"
                              type="file"
                              className="sr-only"
                              multiple
                              accept="image/png, image/jpeg, image/gif, image/webp"
                              onChange={handleFileChange}
                              disabled={isUpdatingState || !canAddMoreFiles}
                            />
                          </label>
                          <p className="pl-1">o arrástralos aquí</p>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          PNG, JPG, GIF, WEBP
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {!canAddMoreFiles && existingImageUrls.length > 0 && (
                  <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-2">
                    Has alcanzado el límite de {MAX_IMAGES} imágenes. Elimina
                    alguna existente para añadir nuevas.
                  </p>
                )}

                {previews.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                      Nuevas imágenes a subir:
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {previews.map((previewUrl, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={previewUrl}
                            alt={`Preview nueva ${index + 1}`}
                            className="h-24 w-full object-cover rounded-md border border-gray-200 dark:border-gray-600"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveNewFile(index)}
                            disabled={isUpdatingState}
                            className="absolute top-0 right-0 m-1 p-0.5 bg-red-600 text-white rounded-full text-xs opacity-80 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="No subir esta imagen"
                          >
                            <FaTimesCircle />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <hr className="my-6 border-gray-300 dark:border-gray-600" />

              <div className="mt-8 flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-3">
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 text-base font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-lime-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => !isUpdatingState && setShowEditModal(false)}
                  disabled={isUpdatingState}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-lime-600 text-base font-medium text-white hover:bg-lime-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-lime-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={
                    isUpdatingState || !nombre || precio === null || precio < 0
                  }
                >
                  {isUpdatingState ? (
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
                      Actualizando...
                    </span>
                  ) : (
                    "Actualizar Menú"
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

export default MenuEditForm;
