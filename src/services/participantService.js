import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase-config";

const PARTICIPANTS_COLLECTION = "registrations";

export const subscribeToParticipants = (callback) => {
  const q = query(
    collection(db, PARTICIPANTS_COLLECTION),
    orderBy("registrationDate", "desc")
  );
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(data);
  });
  return unsubscribe;
};

export const addParticipant = async (participantData) => {
  return await addDoc(collection(db, PARTICIPANTS_COLLECTION), {
    ...participantData,
    registrationDate: serverTimestamp(),
  });
};

export const updateParticipant = async (id, updatedData) => {
  const { ...dataToUpdate } = updatedData;
  const participantDoc = doc(db, PARTICIPANTS_COLLECTION, id);
  return await updateDoc(participantDoc, dataToUpdate);
};

export const deleteParticipant = async (id) => {
  const participantDoc = doc(db, PARTICIPANTS_COLLECTION, id);
  return await deleteDoc(participantDoc);
};
