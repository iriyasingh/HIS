// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCjN67zrNdJmNk-k8BSCxZUAOa90bZoMUE",
  authDomain: "studio-8903213579-dc81c.firebaseapp.com",
  databaseURL: "https://studio-8903213579-dc81c-default-rtdb.firebaseio.com",
  projectId: "studio-8903213579-dc81c",
  storageBucket: "studio-8903213579-dc81c.firebasestorage.app",
  messagingSenderId: "285472357296",
  appId: "1:285472357296:web:dfeb1a03ee868df07e3475"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);