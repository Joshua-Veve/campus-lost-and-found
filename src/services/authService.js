import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { getFirstName } from '../utils/errorMessages';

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

/**
 * Signs in with Google and strictly enforces the Academic City (@acity.edu.gh) domain.
 * Users never need to create a separate password—just sign in once with their school Google account.
 */
export async function signInWithCampusGoogle() {
  const allowedDomain = getAllowedEmailDomain();
  const provider = new GoogleAuthProvider();

  provider.setCustomParameters({
    ...(allowedDomain ? { hd: allowedDomain } : {}),
    prompt: 'select_account',
  });

  const credential = await signInWithPopup(auth, provider);
  const firebaseUser = credential.user;
  const cleanEmail = (firebaseUser.email || '').trim().toLowerCase();

  if (allowedDomain && !isAllowedUniversityEmail(cleanEmail)) {
    await signOut(auth);
    const err = new Error(`Please sign in with your Academic City Google account (@${allowedDomain}).`);
    err.code = 'auth/domain-not-allowed';
    err.allowedDomain = allowedDomain;
    throw err;
  }

  const displayName =
    getFirstName(firebaseUser.displayName) !== 'Student'
      ? firebaseUser.displayName.trim()
      : deriveFirstNameFromEmail(cleanEmail) || 'Student';

  if (firebaseUser.displayName !== displayName) {
    await updateProfile(firebaseUser, { displayName });
  }

  // Create users/{uid} once on first sign-in so createdAt remains immutable
  const userRef = doc(db, 'users', firebaseUser.uid);
  const existing = await getDoc(userRef);
  if (!existing.exists()) {
    await setDoc(userRef, {
      displayName,
      email: cleanEmail,
      createdAt: serverTimestamp(),
    });
  }

  return firebaseUser;
}

export async function logoutUser() {
  await signOut(auth);
}
