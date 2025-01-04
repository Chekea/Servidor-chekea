// firebase/index.js
import { sendNotification } from "../ayuda"; // Adjust the path as needed
import app from "./firebases"; // Ensure this is correctly set to your Firebase initialization file
import {
  getDatabase,
  push,
  ref,
  remove,
  set,
  update,
  runTransaction,
  get,
} from "firebase/database";
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";

const database = getDatabase(app);
const storage = getStorage(app);

export const getCurrentTimestamp = () => Date.now();

export const RemoveValueDB = async (path) => {
  const nodeRef = ref(database, path);
  try {
    await remove(nodeRef);
    console.log("Node deleted successfully");
  } catch (error) {
    console.error("Error deleting node:", error);
  }
};

export const WriteDb = async (objeto, reference) => {
  const databaseRef = ref(database, reference);
  try {
    await set(databaseRef, objeto);
    console.log("Data updated in Firebase Realtime Database successfully.");
  } catch (error) {
    console.error("Error updating data in Firebase Realtime Database:", error);
  }
};

export const WriteDbPush = async (objeto, reference) => {
  try {
    const databaseRef = ref(database, reference);
    const newPushRef = push(databaseRef);
    const pushKey = newPushRef.key;
    objeto.Codigo = pushKey;

    const newLocationRef = ref(database, `${reference}/${pushKey}`);
    await set(newLocationRef, objeto);
    console.log("Data updated in Firebase Realtime Database successfully.");
  } catch (error) {
    console.error(
      "Error updating data in Firebase Realtime Database:",
      error.message
    );
  }
};

export const UpdateDb = async (objeto, reference) => {
  const databaseRef = ref(database, reference);
  try {
    await update(databaseRef, objeto);
    console.log("Data updated in Firebase Realtime Database successfully.");
  } catch (error) {
    console.error("Error updating data in Firebase Realtime Database:", error);
  }
};

// Add other functions here, following the same pattern...

export const uploadImage = async (file, path) => {
  const imageRef = storageRef(storage, path);
  await uploadBytes(imageRef, file);
  return await getDownloadURL(imageRef);
};
