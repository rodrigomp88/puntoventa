import { useState, useEffect } from "react";
import { MenuContext } from "./menuContext";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  query,
  orderBy,
  getDoc,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { db, storage } from "../firebase-config";

const MENUS_COLLECTION_NAME = import.meta.env.VITE_DB_NAME_MENUS || "menus";
const MAX_IMAGES_PER_MENU = 3;

const uploadMenuImages = async (menuId, files) => {
  if (!files || files.length === 0) return [];

  const uploadPromises = files.map(async (file, index) => {
    const uniqueFileName = `${Date.now()}-${index}-${file.name}`;
    const storageRef = ref(storage, `menus/${menuId}/${uniqueFileName}`);
    try {
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      console.error(`Error al subir imagen ${file.name}:`, error);
      throw new Error(`Error al subir imagen ${file.name}`);
    }
  });

  return Promise.all(uploadPromises);
};

const deleteMenuImages = async (imageUrls) => {
  if (!imageUrls || imageUrls.length === 0) return;

  const deletePromises = imageUrls.map(async (url) => {
    if (!url || !url.startsWith("https://firebasestorage.googleapis.com/")) {
      return;
    }
    try {
      const imageRef = ref(storage, url);
      await deleteObject(imageRef);
      console.log("Imagen eliminada de Storage:", url);
    } catch (error) {
      if (error.code === "storage/object-not-found") {
        console.warn(`Imagen no encontrada en Storage para borrar: ${url}`);
      } else {
        console.error(`Error al eliminar imagen ${url} de Storage:`, error);
      }
    }
  });

  await Promise.all(deletePromises);
};

export const MenuProvider = ({ children }) => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const menusCollection = collection(db, MENUS_COLLECTION_NAME);
    const q = query(menusCollection, orderBy("nombre"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        let menusData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          precio: parseFloat(doc.data().precio) || 0,
          imageUrls: Array.isArray(doc.data().imageUrls)
            ? doc.data().imageUrls
            : [],
        }));
        setMenus(menusData);
        setLoading(false);
      },
      (error) => {
        console.error("Error al obtener los menús:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addMenu = async (menuData, files = []) => {
    if (files.length > MAX_IMAGES_PER_MENU) {
      throw new Error(
        `No se pueden subir más de ${MAX_IMAGES_PER_MENU} imágenes.`
      );
    }

    let docRef;
    try {
      const dataToAdd = {
        ...menuData,
        precio: parseFloat(menuData.precio) || 0,
        imageUrls: [],
        ...(menuData.imagenUrl && { imagenUrl: undefined }),
      };
      delete dataToAdd.imagenUrl;

      docRef = await addDoc(collection(db, MENUS_COLLECTION_NAME), dataToAdd);
    } catch (error) {
      console.error(
        "Error al crear el documento del menú en Firestore:",
        error
      );
      throw error;
    }

    let uploadedImageUrls = [];
    if (files.length > 0) {
      try {
        uploadedImageUrls = await uploadMenuImages(docRef.id, files);
        console.log("Imágenes subidas, URLs:", uploadedImageUrls);
      } catch (uploadError) {
        await deleteDoc(doc(db, MENUS_COLLECTION_NAME, docRef.id));
        throw uploadError;
      }
    }

    if (uploadedImageUrls.length > 0) {
      try {
        const menuRef = doc(db, MENUS_COLLECTION_NAME, docRef.id);
        await updateDoc(menuRef, { imageUrls: uploadedImageUrls });
      } catch (updateError) {
        console.error(
          "Error al actualizar el menú con las URLs de imagen:",
          updateError
        );
        throw updateError;
      }
    }
  };

  const updateMenu = async (
    menuData,
    newFiles = [],
    existingImageUrlsToDelete = []
  ) => {
    if (!menuData?.id) {
      throw new Error("ID de menú inválido para actualizar");
    }
    const menuId = menuData.id;

    const currentImageUrls = Array.isArray(menuData.imageUrls)
      ? menuData.imageUrls
      : [];

    const currentImageCount = currentImageUrls.length;
    const imagesToDeleteCount = existingImageUrlsToDelete.length;
    const remainingSlots =
      MAX_IMAGES_PER_MENU - (currentImageCount - imagesToDeleteCount);

    if (newFiles.length > remainingSlots) {
      throw new Error(
        `Solo puedes añadir ${remainingSlots} imágenes más (límite ${MAX_IMAGES_PER_MENU}).`
      );
    }

    try {
      await deleteMenuImages(existingImageUrlsToDelete);
    } catch (deleteError) {
      console.error(
        "Error durante la eliminación de imágenes antiguas:",
        deleteError
      );
    }

    let newlyUploadedUrls = [];
    if (newFiles.length > 0) {
      try {
        newlyUploadedUrls = await uploadMenuImages(menuId, newFiles);
      } catch (uploadError) {
        console.error("Error al subir nuevas imágenes:", uploadError);
        throw uploadError;
      }
    }

    const finalImageUrls = [
      ...currentImageUrls.filter(
        (url) => !existingImageUrlsToDelete.includes(url)
      ),
      ...newlyUploadedUrls,
    ];

    try {
      const menuRef = doc(db, MENUS_COLLECTION_NAME, menuId);
      const { ...dataToUpdate } = menuData;
      const finalData = {
        ...dataToUpdate,
        precio: parseFloat(dataToUpdate.precio) || 0,
        imageUrls: finalImageUrls,
        ...(dataToUpdate.imagenUrl && { imagenUrl: undefined }),
      };
      delete finalData.imagenUrl;

      await updateDoc(menuRef, finalData);
    } catch (error) {
      console.error(
        "Error al actualizar el documento del menú en Firestore:",
        error
      );
      throw error;
    }
  };
  const deleteMenu = async (menuId) => {
    if (!menuId) {
      throw new Error("ID de menú inválido para eliminar");
    }
    const menuRef = doc(db, MENUS_COLLECTION_NAME, menuId);

    try {
      const menuSnap = await getDoc(menuRef);
      if (!menuSnap.exists()) {
        console.warn("El menú a eliminar no existe:", menuId);
        return;
      }

      const menuData = menuSnap.data();
      const imageUrlsToDelete = Array.isArray(menuData.imageUrls)
        ? menuData.imageUrls
        : [];

      if (imageUrlsToDelete.length > 0) {
        try {
          await deleteMenuImages(imageUrlsToDelete);
        } catch (storageError) {
          console.error(
            "Error al eliminar imágenes de Storage durante borrado de menú:",
            storageError
          );
        }
      }

      await deleteDoc(menuRef);
    } catch (error) {
      console.error("Error al eliminar el menú:", error);
      throw error;
    }
  };

  return (
    <MenuContext.Provider
      value={{
        menus,
        loading,
        addMenu,
        updateMenu,
        deleteMenu,
      }}
    >
      {children}
    </MenuContext.Provider>
  );
};
