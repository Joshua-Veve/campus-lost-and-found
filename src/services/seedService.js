import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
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
  {
    type: 'lost',
    category: 'electronics',
    title: 'Silver MacBook Air 13" in grey sleeve',
    description:
      'Left on a study desk after the afternoon tutorial. Has a small monochrome sticker on the bottom corner.',
    location: 'Academic block',
    locationDetail: 'A2',
    dateOffset: 1,
    status: 'lost',
    imageUrl: svgPlaceholder('#F0F0F0', '#0A0A0A', 'Silver Laptop', '💻'),
  },
  {
    type: 'found',
    category: 'id_cards',
    title: 'University Student ID Card',
    description:
      'Picked up near the main lounge seating area. Kept safely—message to verify your name and collect.',
    location: 'Presidential lounge',
    locationDetail: '',
    dateOffset: 0,
    status: 'found',
    imageUrl: svgPlaceholder('#F0FDF4', '#166534', 'Student ID Card', '🪪'),
  },
  {
    type: 'found',
    category: 'keys',
    title: 'Bunch of 3 keys on green lanyard',
    description:
      'Found by a table near the window. Includes a small brass padlock key and hostel fob.',
    location: 'Wafflemania',
    locationDetail: 'Table near the window',
    dateOffset: 1,
    status: 'found',
    imageUrl: svgPlaceholder('#F0FDF4', '#166534', 'Keys & Lanyard', '🔑'),
  },
  {
    type: 'lost',
    category: 'bags',
    title: 'Navy blue Jansport backpack',
    description:
      'Contains two spiral notebooks and a scientific calculator. Left outside the ground-floor entrance.',
    location: 'Hostel A',
    locationDetail: 'Ground floor lobby',
    dateOffset: 2,
    status: 'lost',
    imageUrl: svgPlaceholder('#FEF2F2', '#B91C1C', 'Navy Backpack', '🎒'),
  },
  {
    type: 'found',
    category: 'books',
    title: 'Human-Computer Interaction Textbook',
    description:
      'Hardcover edition with yellow sticky tabs inside. Found on a bench after lunch.',
    location: 'Old cafeteria',
    locationDetail: '',
    dateOffset: 2,
    status: 'claimed',
    imageUrl: svgPlaceholder('#FFFBEB', '#92400E', 'HCI Textbook', '📘'),
  },
  {
    type: 'lost',
    category: 'wallets',
    title: 'Brown leather bi-fold wallet',
    description:
      'Dropped near the parking bay around 5:30pm. Holds campus meal card and receipts.',
    location: 'Student car park',
    locationDetail: '',
    dateOffset: 3,
    status: 'lost',
    imageUrl: svgPlaceholder('#FEF2F2', '#B91C1C', 'Leather Wallet', '👛'),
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
  {
    type: 'found',
    category: 'other',
    title: 'Matte teal insulated water bottle',
    description:
      'Stainless steel 750ml bottle left near the hostel stairwell.',
    location: 'Hostel B',
    locationDetail: '2nd floor, near the stairs',
    dateOffset: 5,
    status: 'returned',
    imageUrl: svgPlaceholder('#F3F4F6', '#404040', 'Water Bottle', '🧴'),
  },
];

/**
 * Seeds 8 realistic sample items into Firestore.
 * Uses the signed-in user's UID as ownerUid so writes satisfy Firestore security rules.
 */
export async function seedSampleItems(user) {
  if (!user?.uid) {
    throw new Error('Sign in before loading sample items.');
  }
  const ownerName = getFirstName(user.displayName || user.email);

  const writes = SAMPLE_ITEMS.map((item) =>
    addDoc(collection(db, 'items'), {
      type: item.type,
      title: item.title,
      description: item.description,
      category: item.category,
      location: item.location,
      locationDetail: item.locationDetail || '',
      date: daysAgoIso(item.dateOffset),
      imageUrl: item.imageUrl,
      status: item.status,
      ownerUid: user.uid,
      ownerName,
      createdAt: serverTimestamp(),
    })
  );

  await Promise.all(writes);
  return SAMPLE_ITEMS.length;
}
