import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// TODO: Pumunta sa Firebase Console > Project Settings at kopyahin ang iyong sariling config dito.
// Ang nakalagay sa ibaba ay placeholder lamang para hindi mag-error ang code mo.
const firebaseConfig = {
  apiKey: "AIzaSyADwlTce5xQXexmHW3ZdkVD7g0pGDkREtA",
  authDomain: "note-app-d02c7.firebaseapp.com",
  projectId: "note-app-d02c7",
  storageBucket: "note-app-d02c7.firebasestorage.app",
  messagingSenderId: "175635778239",
  appId: "1:175635778239:web:e93b9aaefac5a114a8d40a",
  measurementId: "G-KMW4PX7EZS"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);