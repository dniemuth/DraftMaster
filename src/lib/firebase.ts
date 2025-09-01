
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: 'draftmaster-hvz2v',
  appId: '1:494170802077:web:fbab0687f97cf6c1279174',
  storageBucket: 'draftmaster-hvz2v.firebasestorage.app',
  apiKey: 'AIzaSyBebRSPWw-biNLGFM4lFlCiC5BnfvmDLgo',
  authDomain: 'draftmaster-hvz2v.firebaseapp.com',
  messagingSenderId: '494170802077',
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { db };
