// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAOk3s0pshZWp-3eKIYqSE4Kn9rvQC6CPE",
  authDomain: "leaflink-aa55c.firebaseapp.com",
  projectId: "leaflink-aa55c",
  storageBucket: "leaflink-aa55c.firebasestorage.app",
  messagingSenderId: "179733747606",
  appId: "1:179733747606:web:859a8635f9ee2145446fb7",
  measurementId: "G-VTZPV1ZSWG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);