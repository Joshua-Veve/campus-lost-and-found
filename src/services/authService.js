import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export function getAllowedEmailDomain() {
  const raw = import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN;
  if (raw === undefined) return 'acity.edu.gh';
  return String(raw).trim().replace(/^@/, '').toLowerCase();
}

export function isAllowedUniversityEmail(email) {
  const allowedDomain = getAllowedEmailDomain();
  if (!allowedDomain) return true;
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  const lastAt = trimmed.lastIndexOf('@');
  if (lastAt <= 0) return false;
  const domain = trimmed.slice(lastAt + 1).toLowerCase();
  return domain === allowedDomain;
}

/**
 * Derives a capitalised first name from "firstname.lastname@acity.edu.gh".
 * Returns "" if the local part before "." looks empty or invalid.
 */
export function deriveFirstNameFromEmail(email) {
  if (!email || typeof email !== 'string') return '';
  const trimmed = email.trim();
  const lastAt = trimmed.lastIndexOf('@');
  if (lastAt <= 0) return '';
  const local = trimmed.slice(0, lastAt);
  const beforeDot = (local.split('.')[0] || '').replace(/[^a-zA-Z'-]/g, '');
  if (!beforeDot || beforeDot.length < 2) return '';
  return beforeDot.charAt(0).toUpperCase() + beforeDot.slice(1).toLowerCase();
}

export async function registerUser({ firstName, email, password }) {
  const cleanEmail = email.trim();
  const allowedDomain = getAllowedEmailDomain();

  if (allowedDomain && !isAllowedUniversityEmail(cleanEmail)) {
    const err = new Error(`Please use your Academic City email (name@${allowedDomain})`);
    err.code = 'auth/domain-not-allowed';
    err.allowedDomain = allowedDomain;
    throw err;
  }

  const derived = deriveFirstNameFromEmail(cleanEmail);
  const cleanName = (derived || firstName || '').trim();
  if (!cleanName) {
    const err = new Error('Please enter your first name.');
    err.code = 'auth/missing-first-name';
    throw err;
  }

  const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  await updateProfile(credential.user, { displayName: cleanName });

  await setDoc(doc(db, 'users', credential.user.uid), {
    displayName: cleanName,
    email: cleanEmail,
    createdAt: serverTimestamp(),
  });

  await sendEmailVerification(credential.user);
  return credential.user;
}

export async function resendVerificationEmail() {
  if (!auth.currentUser) {
    throw new Error('Please sign in first to resend the verification email.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function reloadCurrentUser() {
  if (!auth.currentUser) return null;
  await auth.currentUser.reload();
  return auth.currentUser;
}

export async function loginUser({ email, password }) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function logoutUser() {
  await signOut(auth);
}
