// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from 'firebase/firestore';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
 authDomain: "contextual-ai-eaabc.firebaseapp.com",
  projectId: "contextual-ai-eaabc",
  storageBucket: "contextual-ai-eaabc.firebasestorage.app",
  messagingSenderId: "408929008477",
  appId: "1:408929008477:web:45ab1074d9f8171a6106b4",
  measurementId: "G-77QM5JKHNZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);
export const auth = getAuth(app)

export const db = getFirestore(app);