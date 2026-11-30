import { getApps, initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

export const firebaseConfig = {
  apiKey: "AIzaSyCHUqs7t5VK_R07ZryqU4-zwm-SW48xKeU",
  authDomain: "even-tora.firebaseapp.com",
  projectId: "even-tora",
  storageBucket: "even-tora.firebasestorage.app",
  messagingSenderId: "125683297738",
  appId: "1:125683297738:web:25a891e537dd0bdaad3333",
  measurementId: "G-TV52PWLW3H"
};

const requiredConfigKeys = [
  "apiKey",
  "authDomain",
  "projectId",
  "storageBucket",
  "messagingSenderId",
  "appId"
];

export function getMissingFirebaseConfigValues() {
  return requiredConfigKeys.filter(key => {
    const value = firebaseConfig[key];
    return !value || value.startsWith("YOUR_");
  });
}

export function isFirebaseConfigured() {
  return getMissingFirebaseConfigValues().length === 0;
}

let app = null;
let auth = null;
let db = null;
let storage = null;

if (isFirebaseConfigured()) {
  app = getApps().find(existing => existing.name === "[DEFAULT]") || initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

export { app, auth, db, storage };
