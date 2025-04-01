import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // Add this import

const firebaseConfig = {
  apiKey: "AIzaSyCenlGcX8_KzNxQQkMOH7Cqkx7EDs3Pkbo",
  authDomain: "minipro-7efe3.firebaseapp.com",
  projectId: "minipro-7efe3",
  storageBucket: "minipro-7efe3.firebasestorage.app",
  messagingSenderId: "386701446901",
  appId: "1:386701446901:web:039d98a4f81ecc4127ffbc",
  measurementId: "G-JBYY213WP4",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app); // Initialize Firebase Authentication

export { db, auth }; // Export both db and auth