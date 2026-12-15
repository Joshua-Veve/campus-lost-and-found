import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export async function registerUser({ fullName, email, password }) {
  const cleanName = fullName.trim();
  const cleanEmail = email.trim();
  const allowedDomain = (import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN || '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase();

  if (allowedDomain && !cleanEmail.toLowerCase().endsWith(`@${allowedDomain}`)) {
    const err = new Error(`Please use your @${allowedDomain} email address.`);
    err.code = 'auth/domain-not-allowed';
    err.allowedDomain = allowedDomain;
    throw err;
  }

  const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  await updateProfile(credential.user, { displayName: cleanName });

  // Store user profile in Firestore as specified in data model.
  // Security rules restrict reading this document to the owning user only.
  await setDoc(doc(db, 'users', credential.user.uid), {
    displayName: cleanName,
    email: cleanEmail,
    createdAt: serverTimestamp(),
  });

  return credential.user;
}

export async function loginUser({ email, password }) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function logoutUser() {
  await signOut(auth);
}
