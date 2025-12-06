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

const ATTENDEES_COLLECTION = "general_attendees";

export const subscribeToAttendees = (callback) => {
  const q = query(
    collection(db, ATTENDEES_COLLECTION),
    orderBy("registrationDate", "desc")
  );
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const attendeesData = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    callback(attendeesData);
  });
  return unsubscribe;
};

export const addAttendee = async (attendeeData) => {
  return await addDoc(collection(db, ATTENDEES_COLLECTION), {
    ...attendeeData,
    registrationDate: serverTimestamp(),
  });
};

export const updateAttendee = async (id, updatedData) => {
  const attendeeDoc = doc(db, ATTENDEES_COLLECTION, id);
  return await updateDoc(attendeeDoc, updatedData);
};

export const deleteAttendee = async (id) => {
  const attendeeDoc = doc(db, ATTENDEES_COLLECTION, id);
  return await deleteDoc(attendeeDoc);
};
