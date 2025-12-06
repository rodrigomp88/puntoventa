import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  updateDoc,
  serverTimestamp,
  orderBy,
} from "firebase/firestore";
import { getStorage, ref, deleteObject } from "firebase/storage";
import { db } from "../firebase-config";

const POSTS_COLLECTION = "posts";

export const subscribeToPosts = (callback) => {
  const q = query(
    collection(db, POSTS_COLLECTION),
    orderBy("createdAt", "desc")
  );
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const postsData = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(postsData);
  });
  return unsubscribe;
};

export const addPost = async (post) => {
  return await addDoc(collection(db, POSTS_COLLECTION), {
    ...post,
    createdAt: serverTimestamp(),
  });
};

export const updatePost = async (id, updatedPost) => {
  const postDoc = doc(db, POSTS_COLLECTION, id);
  return await updateDoc(postDoc, updatedPost);
};

export const deletePost = async (id) => {
  const storage = getStorage();
  const postDocRef = doc(db, POSTS_COLLECTION, id);
  const postSnap = await getDoc(postDocRef);

  if (postSnap.exists()) {
    const postData = postSnap.data();
    if (postData.images && postData.images.length > 0) {
      const deletePromises = postData.images.map((image) => {
        const imageRef = ref(storage, image.url);
        return deleteObject(imageRef).catch((err) =>
          console.error("Error al borrar imagen de post:", err)
        );
      });
      await Promise.all(deletePromises);
    }
  }

  return await deleteDoc(postDocRef);
};
