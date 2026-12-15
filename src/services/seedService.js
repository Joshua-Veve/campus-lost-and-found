import { addDoc, collection, doc, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { getFirstName } from '../utils/errorMessages';

function svgPlaceholder(bg, accent, label, glyph) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
    <rect width="640" height="420" fill="${bg}"/>
    <circle cx="320" cy="185" r="84" fill="${accent}" opacity="0.14"/>
    <text x="320" y="205" text-anchor="middle" font-size="68" font-family="system-ui, sans-serif">${glyph}</text>
    <text x="320" y="318" text-anchor="middle" font-size="24" font-weight="600" fill="${accent}" font-family="Inter, system-ui, sans-serif">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function daysAgoIso(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

export const SAMPLE_ITEMS = [
  // Matching pair (lost + found) for rule-based matching demo
  {
    type: 'lost',
    category: 'electronics',
    title: 'Silver MacBook Air charger',
    description:
      'Left on a study desk after the afternoon tutorial. Has a small monochrome sticker on the adapter.',
    location: 'Academic block',
    locationDetail: 'A2',
    dateOffset: 1,
    status: 'lost',
    imageUrl: svgPlaceholder('#F0F0F0', '#0A0A0A', 'MacBook Charger', '💻'),
  },
  {
    type: 'found',
    category: 'electronics',
    title: 'MacBook Air USB-C charger in A2',
    description:
      'Found plugged in at the front desk of A2 after the 3pm seminar.',
    location: 'Academic block',
    locationDetail: 'A2',
    dateOffset: 0,
    status: 'found',
    imageUrl: svgPlaceholder('#F0FDF4', '#166534', 'Found Charger', '🔌'),
  },
  // Held at security office demo item
  {
    type: 'found',
    category: 'id_cards',
    title: 'Academic City Student ID Card',
    description:
      'Picked up near the library entrance and handed in to campus security.',
    location: 'Library',
    locationDetail: 'Main entrance desk',
    dateOffset: 0,
    status: 'found',
    heldBy: 'security',
    imageUrl: svgPlaceholder('#F0FDF4', '#166534', 'Student ID Card', '🪪'),
  },
  // Other / off campus demo item
  {
    type: 'lost',
    category: 'wallets',
    title: 'Brown leather bi-fold wallet',
    description:
      'Dropped while boarding the evening shuttle outside campus.',
    location: 'Other / off campus',
    locationDetail: 'Tse Addo shuttle stop',
    dateOffset: 2,
    status: 'lost',
    imageUrl: svgPlaceholder('#FEF2F2', '#B91C1C', 'Leather Wallet', '👛'),
  },
  // Archived demo item (65 days old)
  {
    type: 'found',
    category: 'other',
    title: 'Compact black umbrella',
    description:
      'Left under a seat in the main lecture hall.',
    location: 'Lecture hall',
    locationDetail: 'Row D',
    dateOffset: 65,
    createdDaysAgo: 65,
    status: 'found',
    imageUrl: svgPlaceholder('#F3F4F6', '#404040', 'Black Umbrella', '☂️'),
  },
  // Reported post demo item (receives a sample open report)
  {
    type: 'found',
    category: 'keys',
    title: 'Bunch of 3 keys on green lanyard',
    description:
      'Found by a table near the window. Includes a small brass padlock key.',
    location: 'Wafflemania',
    locationDetail: 'Table near the window',
    dateOffset: 1,
    status: 'found',
    seedReport: true,
    imageUrl: svgPlaceholder('#F0FDF4', '#166534', 'Keys & Lanyard', '🔑'),
  },
  {
    type: 'lost',
    category: 'bags',
    title: 'Navy blue Jansport backpack',
    description:
      'Contains two spiral notebooks and a scientific calculator.',
    location: 'Hostel A',
    locationDetail: 'Ground floor lobby',
    dateOffset: 2,
    status: 'lost',
    imageUrl: svgPlaceholder('#FEF2F2', '#B91C1C', 'Navy Backpack', '🎒'),
  },
  {
    type: 'found',
    category: 'clothing',
    title: 'Black zip-up hoodie (Size M)',
    description:
      'Left on the bench by the outdoor seating area in the evening.',
    location: 'Yellow bar',
    locationDetail: '',
    dateOffset: 4,
    status: 'found',
    imageUrl: svgPlaceholder('#F3F4F6', '#404040', 'Black Hoodie', '🧥'),
  },
];

/**
 * Seeds 8 realistic sample items (marked isSample: true) and one sample open report
 * so moderators can demo reported posts, security office items, archived items,
 * matching pairs, and "Other / off campus" immediately.
 */
export async function seedSampleItems(user) {
  if (!user?.uid) {
    throw new Error('Sign in before loading sample items.');
  }
  const ownerName = getFirstName(user.displayName || user.email);

  const createdRefs = await Promise.all(
    SAMPLE_ITEMS.map((item) => {
      const createdAt = item.createdDaysAgo
        ? Timestamp.fromMillis(Date.now() - item.createdDaysAgo * 24 * 60 * 60 * 1000)
        : serverTimestamp();

      const payload = {
        type: item.type,
        title: item.title,
        description: item.description,
        category: item.category,
        location: item.location,
        locationDetail: item.locationDetail || '',
        date: daysAgoIso(item.dateOffset),
        imageUrl: item.imageUrl,
        status: item.status,
        hidden: false,
        isSample: true,
        ownerUid: user.uid,
        ownerName,
        createdAt,
      };
      if (item.heldBy === 'security') {
        payload.heldBy = 'security';
      }
      return addDoc(collection(db, 'items'), payload).then((ref) => ({ ref, item }));
    })
  );

  // Create a sample open report for the flagged item
  const flagged = createdRefs.find((entry) => entry.item.seedReport);
  if (flagged) {
    const reportId = `${flagged.ref.id}_${user.uid}`;
    await setDoc(doc(db, 'reports', reportId), {
      itemId: flagged.ref.id,
      itemTitle: flagged.item.title,
      reporterUid: user.uid,
      reason: 'Already returned',
      note: 'Sample moderation report for class demonstration.',
      createdAt: serverTimestamp(),
      status: 'open',
    });
  }

  return SAMPLE_ITEMS.length;
}
