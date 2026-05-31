import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC0AphuBjx1RO5n93dpVEcElH7xIA-Sxlg",
  authDomain: "fundares-f71bd.firebaseapp.com",
  projectId: "fundares-f71bd",
  storageBucket: "fundares-f71bd.firebasestorage.app",
  messagingSenderId: "819367915431",
  appId: "1:819367915431:web:8ace515a0aa7f1db585082",
  measurementId: "G-LFVNPPNTR3",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
