import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { getFirstName } from '../utils/errorMessages';

const CONVERSATIONS_COLLECTION = 'conversations';

/**
 * Deterministic conversation ID so the same two users never create duplicate
 * threads for the same item.
 */
export function buildConversationId(itemId, uidA, uidB) {
  const sortedUids = [uidA, uidB].sort();
  return `${itemId}_${sortedUids[0]}_${sortedUids[1]}`;
}

export async function startOrGetConversation({ item, currentUser }) {
  if (!currentUser?.uid) {
    throw new Error('Please sign in to message the poster.');
  }
  if (!item?.id || !item?.ownerUid) {
    throw new Error('This item is missing poster details.');
  }
  if (item.ownerUid === currentUser.uid) {
    throw new Error('You cannot start a conversation with yourself.');
  }

  const convId = buildConversationId(item.id, currentUser.uid, item.ownerUid);
  const convRef = doc(db, CONVERSATIONS_COLLECTION, convId);
  const existing = await getDoc(convRef);

  if (!existing.exists()) {
    const participants = [currentUser.uid, item.ownerUid].sort();
    const myFirstName = getFirstName(currentUser.displayName || currentUser.email);
    const ownerFirstName = getFirstName(item.ownerName);

    await setDoc(convRef, {
      itemId: item.id,
      itemTitle: item.title,
      participants,
      participantNames: {
        [currentUser.uid]: myFirstName,
        [item.ownerUid]: ownerFirstName,
      },
      lastMessage: '',
      updatedAt: serverTimestamp(),
    });
  }

  return convId;
}

export function subscribeUserConversations(uid, onData, onError) {
  if (!uid) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, CONVERSATIONS_COLLECTION),
    where('participants', 'array-contains', uid)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => {
        const aMs = typeof a.updatedAt?.toMillis === 'function' ? a.updatedAt.toMillis() : 0;
        const bMs = typeof b.updatedAt?.toMillis === 'function' ? b.updatedAt.toMillis() : 0;
        return bMs - aMs;
      });
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeConversation(convId, onData, onError) {
  if (!convId) {
    onData(null);
    return () => {};
  }
  const ref = doc(db, CONVERSATIONS_COLLECTION, convId);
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

export function subscribeMessages(convId, onData, onError) {
  if (!convId) {
    onData([]);
    return () => {};
  }

  const q = query(
    collection(db, CONVERSATIONS_COLLECTION, convId, 'messages'),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const messages = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(messages);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function sendMessage({ convId, senderUid, text }) {
  const cleanText = text.trim();
  if (!cleanText) return;

  await addDoc(collection(db, CONVERSATIONS_COLLECTION, convId, 'messages'), {
    senderUid,
    text: cleanText,
    createdAt: serverTimestamp(),
  });

  await updateDoc(doc(db, CONVERSATIONS_COLLECTION, convId), {
    lastMessage: cleanText,
    updatedAt: serverTimestamp(),
  });
}
