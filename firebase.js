import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBjxCL3duuQ88Vx0dL5qDORK5d9vtUI6g",
  authDomain: "safeher-59721.firebaseapp.com",
  projectId: "safeher-59721",
  storageBucket: "safeher-59721.appspot.com",
  messagingSenderId: "674853876054",
  appId: "1:674853876054:web:8a01bcf24c0ebe5977e6f7"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);