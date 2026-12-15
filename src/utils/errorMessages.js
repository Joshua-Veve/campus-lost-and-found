/**
 * Maps Firebase Auth & Firestore error codes to plain, helpful language
 * (Nielsen #9: Help users recognize, diagnose, and recover from errors).
 */
export function getFriendlyAuthError(error) {
  const code = error?.code || '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Incorrect email or password. Double-check your details and try again.';
    case 'auth/user-not-found':
      return 'No account matches that email address. Try registering instead.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Your password is too short. Please choose at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address (for example, ama@campus.edu).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute before trying again.';
    case 'auth/network-request-failed':
      return 'Unable to reach the server. Check your internet connection and retry.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact campus support for help.';
    case 'auth/api-key-not-valid':
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
    case 'auth/invalid-api-key':
      return 'Firebase API key is not configured yet. Add your Firebase project config to .env (or run the local emulators) and restart the dev server.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in your Firebase project. Enable it in Firebase Console > Authentication > Sign-in method.';
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not set up for this project yet. Enable Authentication in Firebase Console.';
    case 'auth/domain-not-allowed':
      return error?.allowedDomain
        ? `Please sign in with your Academic City Google account (@${error.allowedDomain}).`
        : 'Please sign in with your Academic City Google account (@acity.edu.gh).';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing. Click the button again to sign in.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Google Sign-In in Firebase Console yet.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window is already open. Complete it or try again.';
    case 'auth/email-not-verified':
      return 'Please verify your Academic City email first.';
    default:
      if (code.includes('api-key-not-valid')) {
        return 'Firebase API key is not configured yet. Add your Firebase project config to .env (or run the local emulators) and restart the dev server.';
      }
      return error?.message && !error.message.includes('Firebase:')
        ? error.message
        : 'Something went wrong while signing in. Please try again.';
  }
}

export function getFriendlyFirestoreError(error) {
  const code = error?.code || '';

  if (code === 'permission-denied') {
    return 'You do not have permission to perform this action.';
  }
  if (code === 'unavailable' || code === 'failed-precondition') {
    return 'Connection to Campus Lost & Found is temporarily unavailable. Please retry.';
  }
  if (code === 'not-found') {
    return 'That item or conversation could not be found. It may have been removed.';
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'You appear to be offline. Reconnect to the internet and try again.';
  }
  return 'Could not save or load data right now. Please check your connection and retry.';
}

// Ghana Data Protection Act, 2012 (Act 843) data minimisation:
// Never expose full names, emails, or phone numbers on public posts or chats.
export function getFirstName(fullName) {
  if (!fullName || typeof fullName !== 'string') return 'Student';
  const trimmed = fullName.trim();
  if (!trimmed) return 'Student';
  // Guard against accidentally passing an email address as a display name
  if (trimmed.includes('@')) {
    return trimmed.split('@')[0].split(/[._-]/)[0] || 'Student';
  }
  return trimmed.split(/\s+/)[0];
}

export function formatItemDate(dateStr) {
  if (!dateStr) return 'Unknown date';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMessageTime(timestamp) {
  if (!timestamp) return '';
  const date = typeof timestamp?.toDate === 'function' ? timestamp.toDate() : new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (sameDay) {
    return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function isNetworkError(error) {
  const code = error?.code || '';
  return (
    code === 'unavailable' ||
    code === 'auth/network-request-failed' ||
    (typeof navigator !== 'undefined' && !navigator.onLine)
  );
}
