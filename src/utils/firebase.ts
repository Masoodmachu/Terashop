import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDgWQy34-G-yaGNyLSyIa6XTkxDl6BAZXY",
  authDomain: "terarium-66fc0.firebaseapp.com",
  projectId: "terarium-66fc0",
  storageBucket: "terarium-66fc0.firebasestorage.app",
  messagingSenderId: "464060435302",
  appId: "1:464060435302:web:4fcd22e5ad09e13bbad6a7",
  measurementId: "G-2DLZSQP0S0"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const rtdb = getDatabase(app);
export const storage = getStorage(app);
