import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { sanitizeLocationDetail } from '../constants/locations';
import { db } from '../firebase';
import { getFirstName } from '../utils/errorMessages';

const ITEMS_COLLECTION = 'items';

function sortByCreatedAtDesc(items) {
  return [...items].sort((a, b) => {
    const aMs = typeof a.createdAt?.toMillis === 'function' ? a.createdAt.toMillis() : 0;
    const bMs = typeof b.createdAt?.toMillis === 'function' ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

export function subscribeAllItems(onData, onError) {
  const q = query(collection(db, ITEMS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeUserItems(uid, onData, onError) {
  if (!uid) {
    onData([]);
    return () => {};
  }
  // Query by ownerUid only and sort client-side so it works cleanly even before composite indexes finish building
  const q = query(collection(db, ITEMS_COLLECTION), where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(sortByCreatedAtDesc(items));
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeItemById(itemId, onData, onError) {
  if (!itemId) {
    onData(null);
    return () => {};
  }
  const ref = doc(db, ITEMS_COLLECTION, itemId);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      onData({ id: snapshot.id, ...snapshot.data() });
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function createItem(payload, user) {
  if (!user?.uid) {
    throw new Error('You must be signed in to post an item.');
  }

  const docData = {
    type: payload.type, // 'lost' | 'found'
    title: payload.title.trim(),
    description: payload.description.trim(),
    category: payload.category,
    location: payload.location.trim(),
    locationDetail: sanitizeLocationDetail(payload.locationDetail),
    date: payload.date,
    imageUrl: payload.imageUrl || '',
    status: payload.type, // initial status matches 'lost' or 'found'
    ownerUid: user.uid,
    // Ghana Data Protection Act, 2012 (Act 843): store & expose first name only
    ownerName: getFirstName(user.displayName || user.email),
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, ITEMS_COLLECTION), docData);
  return docRef.id;
}

export async function updateItem(itemId, payload) {
  const ref = doc(db, ITEMS_COLLECTION, itemId);
  await updateDoc(ref, {
    type: payload.type,
    title: payload.title.trim(),
    description: payload.description.trim(),
    category: payload.category,
    location: payload.location.trim(),
    locationDetail: sanitizeLocationDetail(payload.locationDetail),
    date: payload.date,
    imageUrl: payload.imageUrl || '',
  });
}

export async function updateItemStatus(itemId, status) {
  const ref = doc(db, ITEMS_COLLECTION, itemId);
  await updateDoc(ref, { status });
}

export async function deleteItem(itemId) {
  const ref = doc(db, ITEMS_COLLECTION, itemId);
  await deleteDoc(ref);
}
