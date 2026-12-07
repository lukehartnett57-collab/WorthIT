// Firebase setup
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBlCwr4QWJAjt5ZMUBJdDfExmrw4UZAmWM',
  authDomain: 'worthit-2b08c.firebaseapp.com',
  projectId: 'worthit-2b08c',
  storageBucket: 'worthit-2b08c.firebasestorage.app',
  messagingSenderId: '164995474486',
  appId: '1:164995474486:web:cc316bc0df320d3f136497',
}; 

export const isConfigured = !firebaseConfig.apiKey.startsWith('PASTE_');

// Reuse the app if it already exists (stops errors when Expo hot-reloads)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);