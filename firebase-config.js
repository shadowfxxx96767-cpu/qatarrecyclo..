const firebaseConfig = {
  apiKey: "AIzaSyDf6lek_6BecK-7cyAYu-ZheCLJKQvl3Rs",
  authDomain: "qatar-recyclepedia-adc36.firebaseapp.com",
  projectId: "qatar-recyclepedia-adc36",
  storageBucket: "qatar-recyclepedia-adc36.firebasestorage.app",
  messagingSenderId: "1067071130360",
  appId: "1:1067071130360:web:d94b9cd99b572bd75a090d",
  measurementId: "G-05QDZQS223",
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Initialize services
const auth = firebase.auth();
const db = firebase.firestore(); // MAKE SURE THIS LINE IS HERE
