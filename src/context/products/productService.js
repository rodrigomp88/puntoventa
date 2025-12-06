import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import { db, storage } from "../../firebase-config";

const PRODUCTS_COLLECTION = import.meta.env.VITE_DB_NAME_PRODUCTS || "products";

const uploadImages = async (productId, files) => {
  if (!files || files.length === 0) return [];

  const uploadPromises = files.map(async (file, index) => {
    const uniqueFileName = `${Date.now()}-${index}-${file.name}`;
    const storageRef = ref(storage, `productos/${productId}/${uniqueFileName}`);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  });

  return Promise.all(uploadPromises);
};

const deleteImages = async (imageUrls) => {
  if (!imageUrls || imageUrls.length === 0) return;

  const deletePromises = imageUrls.map(async (url) => {
    if (!url.startsWith("https://firebasestorage.googleapis.com/")) return;
    try {
      await deleteObject(ref(storage, url));
    } catch (error) {
      if (error.code !== "storage/object-not-found") {
        console.error(`Error al eliminar imagen ${url}:`, error);
      }
    }
  });

  await Promise.all(deletePromises);
};

export const subscribeToProducts = (callback) => {
  const q = query(collection(db, PRODUCTS_COLLECTION), orderBy("name"));

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const productsData = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(productsData);
  });

  return unsubscribe;
};

export const addProduct = async (productData, files = []) => {
  const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
    ...productData,
    imageUrls: [],
  });

  const imageUrls = await uploadImages(docRef.id, files);
  if (imageUrls.length > 0) {
    await updateDoc(doc(db, PRODUCTS_COLLECTION, docRef.id), { imageUrls });
  }

  return { id: docRef.id, ...productData, imageUrls };
};

export const updateProduct = async (
  productData,
  newFiles = [],
  imagesToDelete = []
) => {
  const { id, ...dataToUpdate } = productData;
  const productRef = doc(db, PRODUCTS_COLLECTION, id);

  await deleteImages(imagesToDelete);
  const newImageUrls = await uploadImages(id, newFiles);

  const currentImageUrls = dataToUpdate.imageUrls || [];
  dataToUpdate.imageUrls = [
    ...currentImageUrls.filter((url) => !imagesToDelete.includes(url)),
    ...newImageUrls,
  ];

  await updateDoc(productRef, dataToUpdate);
  return { id, ...dataToUpdate };
};

export const deleteProduct = async (productId) => {
  const productRef = doc(db, PRODUCTS_COLLECTION, productId);
  const productSnap = await getDoc(productRef);

  if (productSnap.exists()) {
    await deleteImages(productSnap.data().imageUrls || []);
  }

  await deleteDoc(productRef);
};
