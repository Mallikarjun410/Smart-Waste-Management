import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-analytics.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCrZD1-dD6T65VlgMOja3V0QnfV0M95XIo",
  authDomain: "new-project-2-5dee8.firebaseapp.com",
  projectId: "new-project-2-5dee8",
  storageBucket: "new-project-2-5dee8.firebasestorage.app",
  messagingSenderId: "177906648197",
  appId: "1:177906648197:web:5f8a242f803905831295ec",
  measurementId: "G-Q06CXGYSE8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);

export { app, auth, db, analytics };
