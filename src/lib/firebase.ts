import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBo_oCy3x9JFw2N2C73p7F4cFzQa0KMdkc",
  authDomain: "sanjib2025project.firebaseapp.com",
  projectId: "sanjib2025project",
  storageBucket: "sanjib2025project.firebasestorage.app",
  messagingSenderId: "916531210684",
  appId: "1:916531210684:web:599432e48625b35aa423b9",
  measurementId: "G-63TG1J122X"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
