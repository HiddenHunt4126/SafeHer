import { auth } from "./firebase.js";
import { onAuthStateChanged } 
from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

onAuthStateChanged(auth, (user) => {

    if (user) {
        console.log("User logged in:", user.email);
    } else {
        console.log("No user → redirecting");
        window.location.href = "index.html";
    }

});

console.log("Firebase Connected Successfully ✅");
console.log(auth);