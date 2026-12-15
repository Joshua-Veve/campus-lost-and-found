import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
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

/**
 * Public Browse/Home query: filters hidden == false to match Firestore rules.
 */
export function subscribeAllItems(onData, onError) {
  const q = query(
    collection(db, ITEMS_COLLECTION),
    where('hidden', '==', false),
    orderBy('createdAt', 'desc')
  );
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

/**
 * Admin moderation query: reads all items including hidden and archived.
 */
export function subscribeAllItemsAdmin(onData, onError) {
  const q = query(collection(db, ITEMS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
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

/**
 * Fetches candidate opposite-type items with a single scoped query (type + category + hidden == false)
 * so matching never reads the entire collection.
 */
export function subscribeMatchCandidates({ oppositeType, category }, onData, onError) {
  if (!oppositeType || !category) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, ITEMS_COLLECTION),
    where('type', '==', oppositeType),
    where('category', '==', category),
    where('hidden', '==', false),
    limit(25)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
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
    type: payload.type,
    title: payload.title.trim(),
    description: payload.description.trim(),
    category: payload.category,
    location: payload.location.trim(),
    locationDetail: sanitizeLocationDetail(payload.locationDetail),
    date: payload.date,
    imageUrl: payload.imageUrl || '',
    status: payload.type,
    hidden: false,
    ownerUid: user.uid,
    ownerName: getFirstName(user.displayName || user.email),
    createdAt: serverTimestamp(),
  };

  if (payload.type === 'found' && payload.heldBy === 'security') {
    docData.heldBy = 'security';
  }

  const docRef = await addDoc(collection(db, ITEMS_COLLECTION), docData);
  return docRef.id;
}

export async function updateItem(itemId, payload) {
  const ref = doc(db, ITEMS_COLLECTION, itemId);
  const updateData = {
    type: payload.type,
    title: payload.title.trim(),
    description: payload.description.trim(),
    category: payload.category,
    location: payload.location.trim(),
    locationDetail: sanitizeLocationDetail(payload.locationDetail),
    date: payload.date,
    imageUrl: payload.imageUrl || '',
  };

  if (payload.type === 'found') {
    updateData.heldBy = payload.heldBy === 'security' ? 'security' : '';
  }

  await updateDoc(ref, updateData);
}

export async function updateItemStatus(itemId, status) {
  const ref = doc(db, ITEMS_COLLECTION, itemId);
  const updates = { status };
  if (status === 'returned') {
    updates.returnedAt = serverTimestamp();
  }
  await updateDoc(ref, updates);
}

export async function renewItem(itemId) {
  const ref = doc(db, ITEMS_COLLECTION, itemId);
  await updateDoc(ref, {
    createdAt: serverTimestamp(),
    archived: false,
  });
}

export async function setItemHidden(itemId, hidden) {
  const ref = doc(db, ITEMS_COLLECTION, itemId);
  await updateDoc(ref, { hidden: Boolean(hidden) });
}

export async function setItemArchived(itemId, archived) {
  const ref = doc(db, ITEMS_COLLECTION, itemId);
  await updateDoc(ref, {
    archived: Boolean(archived),
    ...(archived ? {} : { createdAt: serverTimestamp() }),
  });
}

export async function deleteItem(itemId) {
  const ref = doc(db, ITEMS_COLLECTION, itemId);
  await deleteDoc(ref);
}
