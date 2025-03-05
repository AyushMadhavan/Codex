import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
	apiKey: "AIzaSyCenlGcX8_KzNxQQkMOH7Cqkx7EDs3Pkbo",
	authDomain: "minipro-7efe3.firebaseapp.com",
	projectId: "minipro-7efe3",
	storageBucket: "minipro-7efe3.firebasestorage.app",
	messagingSenderId: "386701446901",
	appId: "1:386701446901:web:039d98a4f81ecc4127ffbc",
	measurementId: "G-JBYY213WP4"
};

const app = !getApps.length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const firestore = getFirestore(app);

export { auth, firestore, app };


