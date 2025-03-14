import { signInWithEmailAndPassword } from "firebase/auth";
import { getAuth } from "firebase/auth";
import { initializeApp } from "firebase/app";

export async function printTestIdToken() {
  const app = initializeApp({
    apiKey: "AIzaSyCQ0waNnbvj628FrB7W33wbwyZPd1DlDTU",
    authDomain: "sstandardtapp.firebaseapp.com",
    databaseURL: "https://sstandardtapp.firebaseio.com",
    projectId: "sstandardtapp",
    storageBucket: "sstandardtapp.appspot.com",
    messagingSenderId: "841995465624",
    appId: "1:841995465624:web:4d8ee9c7c70c6be01df1ed",
    measurementId: "G-5ZJ9DZGYPH",
  });

  const auth = getAuth(app);

  auth.onIdTokenChanged(async (user) => {
    console.log(await user?.getIdToken(true));
  });

  await signInWithEmailAndPassword(
    auth,
    "ramiroestradag@gmail.com",
    "holis123"
  );
}

printTestIdToken();
