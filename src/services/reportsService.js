import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';

const REPORTS_COLLECTION = 'reports';

export const REPORT_REASONS = [
  'Fake or spam',
  'Abusive',
  'Already returned',
  'Other',
];

export async function createReport({ item, reporterUid, reason, note = '' }) {
  if (!item?.id || !reporterUid) {
    throw new Error('Sign in and verify your email to report a post.');
  }

  const reportId = `${item.id}_${reporterUid}`;
  const reportRef = doc(db, REPORTS_COLLECTION, reportId);
  const cleanNote = note.trim().slice(0, 200);

  try {
    await setDoc(reportRef, {
      itemId: item.id,
      itemTitle: item.title || 'Campus item',
      reporterUid,
      reason,
      note: cleanNote,
      createdAt: serverTimestamp(),
      status: 'open',
    });
  } catch (err) {
    // Non-admins cannot update existing reports, so a duplicate setDoc triggers permission-denied
    if (err?.code === 'permission-denied' || err?.code === 'already-exists') {
      throw new Error('You have already reported this post.');
    }
    throw err;
  }
}

export function subscribeOpenReports(onData, onError) {
  const q = query(
    collection(db, REPORTS_COLLECTION),
    where('status', '==', 'open'),
    orderBy('createdAt', 'desc')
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

export async function dismissReport(reportId) {
  await updateDoc(doc(db, REPORTS_COLLECTION, reportId), {
    status: 'dismissed',
  });
}
