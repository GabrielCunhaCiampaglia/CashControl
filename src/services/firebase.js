import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCmT-eXF3cIlXlxXd_Mm7RSDWoBvMewTpc',
  authDomain: 'cashcontrol-3455c.firebaseapp.com',
  projectId: 'cashcontrol-3455c',
  storageBucket: 'cashcontrol-3455c.firebasestorage.app',
  messagingSenderId: '2918537094',
  appId: '1:2918537094:web:1c3497cf79a5b76143fe07',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const appId = 'fluxo-real-stable';
