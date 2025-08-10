// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";
import { useRouter } from 'next/navigation';

// Your web app's Firebase configuration from the user
const firebaseConfig = {
  apiKey: "AIzaSyDCR-lyhY_I6F4CVgI3v3W1zl3MI9mnfOY",
  authDomain: "login-d9d7f.firebaseapp.com",
  projectId: "login-d9d7f",
  storageBucket: "login-d9d7f.firebasestorage.app",
  messagingSenderId: "558179514960",
  appId: "1:558179514960:web:a30476a6e31ee593a76f55",
  measurementId: "G-L8HJYJ6MXR"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// Initialize Analytics if it's supported
const analytics = isSupported().then(yes => yes ? getAnalytics(app) : null);


export { app, auth, db, analytics };
