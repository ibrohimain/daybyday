
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCPk-Wjt4T3wOL1xm25741p66_ERle5z9A",
  authDomain: "dataday-cba76.firebaseapp.com",
  projectId: "dataday-cba76",
  storageBucket: "dataday-cba76.firebasestorage.app",
  messagingSenderId: "377893713506",
  appId: "1:377893713506:web:e496d1ff2d16bd7509c33b",
  measurementId: "G-YKT006DWMW"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
