// All reading and writing of app data goes through Firebase Firestore.
//
// Firestore layout:
//   users/{userId}                  → profile (name, hourlyWage, defaultCoolOff)
//   users/{userId}/checks/{checkId} → one purchase check each, with a status:
//        'checked'  – scored, no decision yet
//        'waiting'  – on the wishlist, cooling off until endsAt
//        'bought' / 'skipped' – final decision (decidedAt)
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';

// Default profile settings for new users
export const defaultProfile = { name: '', hourlyWage: 12, defaultCoolOff: 48 };

// Each phone gets its own random id so users only see their own data.
export async function getUserId() {
  let id = await AsyncStorage.getItem('worthit-user-id');
  if (!id) {
    id = 'user-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await AsyncStorage.setItem('worthit-user-id', id);
  }
  return id;
}

// Shortcut to this user's checks in Firebase
const checksRef = (uid) => collection(db, 'users', uid, 'checks');

// Live listeners: the callback runs now and every time the data changes.
export function listenToProfile(uid, onData, onError) {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => onData(snap.exists() ? { ...defaultProfile, ...snap.data() } : defaultProfile),
    onError
  );
}

// Live list of this user's checks, newest first
export function listenToChecks(uid, onData, onError) {
  const q = query(checksRef(uid), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), onError);
}

// Save the profile to Firebase
export function saveProfile(uid, profile) {
  return setDoc(doc(db, 'users', uid), profile, { merge: true });
}

// Save a new check to Firebase
export function addCheck(uid, check) {
  const { id, ...rest } = check;
  return setDoc(doc(checksRef(uid), id), rest);
}

// Update a check (Wait, Buy or Skip)
export function updateCheck(uid, id, changes) {
  return updateDoc(doc(checksRef(uid), id), changes);
}

// Delete all checks and reset the profile
export async function resetAll(uid) {
  const snap = await getDocs(checksRef(uid));
  await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  await setDoc(doc(db, 'users', uid), defaultProfile);
}
