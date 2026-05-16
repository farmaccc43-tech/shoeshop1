import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-analytics.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAz7xj1DQpYBBS2j7r0liERDDqCMj-eLgA",
    authDomain: "shoeshop-bf299.firebaseapp.com",
    projectId: "shoeshop-bf299",
    storageBucket: "shoeshop-bf299.firebasestorage.app",
    messagingSenderId: "381596385143",
    appId: "1:381596385143:web:f4e808c3909adb4a902b72",
    measurementId: "G-NHHMVG5DPR"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };