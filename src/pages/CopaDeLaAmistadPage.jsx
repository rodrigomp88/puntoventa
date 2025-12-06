import { useState, useEffect } from "react";
import { useCopaDeLaAmistad } from "../context/CopaDeLaAmistad/useCopaDeLaAmistad";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

import ParticipantsTable from "../components/CopaDeLaAmistad/ParticipantsTable";
import AttendeesTable from "../components/CopaDeLaAmistad/AttendeesTable";
import PostForm from "../components/CopaDeLaAmistad/PostForm";
import FullScreenModal from "../components/UI/FullScreenModal";

const CopaDeLaAmistadPage = () => {
  const { posts, participants, loading, deletePost, addPost, updatePost } =
    useCopaDeLaAmistad();

  const [showPostModal, setShowPostModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const [postData, setPostData] = useState({
    title: "",
    description: "",
    linkUrl: "",
  });
  const [images, setImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (showPostModal) {
      if (editingPost) {
        setPostData({
          title: editingPost.title || "",
          description: editingPost.description || "",
          linkUrl: editingPost.linkUrl || "",
        });
        setImages(editingPost.images || []);
      } else {
        setPostData({ title: "", description: "", linkUrl: "" });
        setImages([]);
      }
      setNewFiles([]);
      setIsUploading(false);
    }
  }, [editingPost, showPostModal]);

  const handleAddPostClick = () => {
    setEditingPost(null);
    setShowPostModal(true);
  };

  const handleEditPostClick = (post) => {
    setEditingPost(post);
    setShowPostModal(true);
  };

  const handleCloseModal = () => {
    setShowPostModal(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPostData({ ...postData, [name]: value });
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const totalImages = images.length + files.length;
    if (totalImages > 5) {
      alert("No puedes subir más de 5 imágenes en total.");
      return;
    }
    setNewFiles(files);
  };

  const removeExistingImage = async (index) => {
    const imageToRemove = images[index];
    if (!imageToRemove?.url) return;

    const storage = getStorage();
    try {
      const imageRef = ref(storage, imageToRemove.url);
      await deleteObject(imageRef);
    } catch (error) {
      if (error.code !== "storage/object-not-found") {
        console.error("Error al borrar la imagen del almacenamiento", error);
        alert("No se pudo borrar la imagen del almacenamiento.");
        return;
      }
    } finally {
      const updatedImages = images.filter((_, i) => i !== index);
      setImages(updatedImages);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUploading(true);

    let uploadedImageUrls = [];
    if (newFiles.length > 0) {
      const storage = getStorage();
      const uploadPromises = newFiles.map((file) => {
        const storageRef = ref(storage, `posts/${Date.now()}_${file.name}`);
        return uploadBytes(storageRef, file).then((snapshot) =>
          getDownloadURL(snapshot.ref)
        );
      });
      uploadedImageUrls = await Promise.all(uploadPromises);
    }

    const newImageObjects = uploadedImageUrls.map((url) => ({ url, order: 0 }));
    const finalImages = [...images, ...newImageObjects];
    const finalPostData = { ...postData, images: finalImages };

    if (editingPost) {
      await updatePost(editingPost.id, finalPostData);
    } else {
      await addPost(finalPostData);
    }

    setIsUploading(false);
    setShowPostModal(false);
  };

  const handleDeletePost = async (postId) => {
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
        await deletePost(postId);
        toast.success("Noticia eliminada exitosamente!");
      } catch {
        toast.error("Error al eliminar la noticia.");
      }
    }
  };

  return (
    <div className="container mx-auto p-4 space-y-12">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        Dashboard - Copa de la Amistad
      </h1>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Gestión de Noticias</h2>
          <button
            onClick={handleAddPostClick}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Agregar Noticia
          </button>
        </div>
        {loading && <p>Cargando noticias...</p>}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md flex flex-col"
            >
              {post.images?.[0] && (
                <img
                  src={post.images[0].url}
                  alt={post.title}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
              )}
              <div className="p-4 flex flex-col flex-grow">
                <h3 className="text-lg font-bold">{post.title}</h3>
                <p className="text-gray-600 mt-1 flex-grow">
                  {post.description}
                </p>
              </div>
              <div className="p-4 border-t dark:border-gray-700 flex justify-end items-center gap-2">
                <button
                  onClick={() => handleEditPostClick(post)}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDeletePost(post.id)}
                  className="text-sm font-medium text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <details
          className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4"
          open
        >
          <summary className="cursor-pointer">
            <h2 className="text-2xl font-bold">
              Participantes de la Competencia ({participants.length})
            </h2>
          </summary>
          <div className="mt-4">
            <ParticipantsTable />
          </div>
        </details>
      </section>

      <section>
        <details
          className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4"
          open
        >
          <summary className="cursor-pointer">
            <h2 className="text-2xl font-bold">Asistentes Generales</h2>
          </summary>
          <div className="mt-4">
            <AttendeesTable />
          </div>
        </details>
      </section>

      <FullScreenModal
        isOpen={showPostModal}
        onClose={handleCloseModal}
        title={
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {editingPost ? "Editar Noticia" : "Agregar Noticia"}
          </h3>
        }
        footerContent={
          <div className="flex justify-end w-full">
            <button
              type="button"
              onClick={handleCloseModal}
              className="bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-200 font-bold py-2 px-4 rounded mr-2"
              disabled={isUploading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="post-form"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              disabled={isUploading}
            >
              {isUploading
                ? "Guardando..."
                : editingPost
                ? "Actualizar"
                : "Guardar"}
            </button>
          </div>
        }
      >
        <PostForm
          postData={postData}
          images={images}
          newFiles={newFiles}
          handleChange={handleChange}
          handleFileChange={handleFileChange}
          removeExistingImage={removeExistingImage}
          handleSubmit={handleSubmit}
        />
      </FullScreenModal>
    </div>
  );
};

export default CopaDeLaAmistadPage;
