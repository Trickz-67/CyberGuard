
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Thay các giá trị bên dưới bằng Firebase Web App Config của bạn.
const firebaseConfig = {
  apiKey: "AIzaSyCkayVWQewWm5Qz03YQpqyTSFQv6uxUJJg",
  authDomain: "auth-48186.firebaseapp.com",
  projectId: "auth-48186",
  storageBucket: "auth-48186.firebasestorage.app",
  messagingSenderId: "130448031974",
  appId: "1:130448031974:web:d9253ffa8b5ad5cc367b27",
  measurementId: "G-F8ZVFWVKE7"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
