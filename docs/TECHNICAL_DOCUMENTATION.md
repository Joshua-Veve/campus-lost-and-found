# Campus Lost & Found — Technical Documentation

## 1. Architecture Overview

Campus Lost & Found is a single-page application (SPA) built with **Vite + React 19 + React Router 7** on the frontend and **Firebase (Modular Web SDK v11)** on the backend, deployed on **Vercel**.

```text
campus-lost-and-found/
├── .env                        # Local Firebase credentials (git-ignored)
├── .env.example                # Environment variable template (incl. VITE_ALLOWED_EMAIL_DOMAIN)
├── .firebaserc                 # Default Firebase project alias (campus-lost-and-found-30892)
├── firebase.json               # Emulator, Firestore, Storage, Hosting config
├── firestore.rules             # Cloud Firestore security rules (isCampusUser, isAdmin, public items)
├── firestore.indexes.json      # Composite index definitions
├── storage.rules               # Firebase Storage security rules (isCampusUser, image/* <= 5MB)
├── vercel.json                 # Vercel SPA rewrite rules
├── docs/
│   ├── HCI_PROJECT_REPORT.md   # Academic HCI project report
│   └── TECHNICAL_DOCUMENTATION.md
└── src/
    ├── firebase.js             # Firebase app, Auth, Firestore, Storage & Emulator setup
    ├── App.jsx                 # Route tree (public, protected, admin) & Auth/Toast providers
    ├── main.jsx                # App bootstrap & global stylesheet imports
    ├── constants/
    │   ├── campusData.js       # 8 categories & 4 status definitions
    │   └── locations.js        # 12 campus LOCATIONS, formatLocation(), sanitizeLocationDetail()
    ├── utils/
    │   ├── archiving.js        # ARCHIVE_AFTER_DAYS (60), RETURNED_ARCHIVE_DAYS (14), isItemArchived()
    │   ├── errorMessages.js    # Plain-language auth/Firestore errors, getFirstName(), date/time helpers
    │   ├── matching.js         # Pure rule-based possible-match scorer (threshold >= 4, top 3)
    │   ├── matching.test.js    # Vitest unit tests for matching.js (4/4 passing)
    │   ├── navigation.js       # sanitizeReturnTo() internal-path guard
    │   └── unreadMessages.js   # Per-conversation read tracking for unread badge & toasts
    ├── hooks/
    │   ├── useAdmin.js         # Reads admins/{uid} to determine admin role
    │   ├── useAuth.jsx         # Auth context, onAuthStateChanged, isVerified, isCampusEmail
    │   ├── useOnlineStatus.js  # Browser online/offline listener
    │   └── useToast.jsx        # Accessible aria-live="polite" toast queue
    ├── services/
    │   ├── authService.js      # signInWithCampusGoogle() (@acity.edu.gh), domain checks, logoutUser()
    │   ├── itemsService.js     # Realtime item subscriptions, scoped match query, CRUD, archive/renew
    │   ├── messagesService.js  # Deterministic thread IDs & realtime messaging
    │   ├── reportsService.js   # Report-a-post creation (1 per user per item) & admin moderation
    │   ├── storageService.js   # uploadImage(file) with client-side JPEG fallback (< 300KB)
    │   └── seedService.js      # Seeds 8 realistic demo items + 1 open sample report
    ├── components/
    │   ├── ui/                 # ActionCard, Button, Chip, EmptyState, HighlightCard, PageHero, StatCard
    │   ├── AdminRoute.jsx      # Route guard requiring signed-in admin
    │   ├── AppLayout.jsx       # Sticky Header + main landmark + live message listener + Floating BottomNav
    │   ├── BottomNav.jsx       # Floating pill nav (4 items signed-in w/ unread badge; 3 items guest)
    │   ├── CategoryGrid.jsx    # 8-option category radio grid
    │   ├── ConfirmDialog.jsx   # Native <dialog> confirmation modal (initial focus on Cancel)
    │   ├── Header.jsx          # Logo, Admin link (admins only), first name, Log out / Sign in
    │   ├── Icons.jsx           # Unified lucide-react icon wrapper
    │   ├── ItemCard.jsx        # Item card (with status, security-office, archived & sample badges) + Skeleton
    │   ├── ItemForm.jsx        # Shared Lost / Found / Edit form with validation & photo privacy hint
    │   ├── Logo.jsx            # Swappable brand tile & wordmark
    │   ├── OfflineBanner.jsx   # Offline/network error banner with Retry
    │   ├── ProtectedRoute.jsx  # Route guard saving safe returnTo path
    │   ├── ReportPostDialog.jsx# Native <dialog> for reporting a post (4 reasons + 200-char note)
    │   ├── StatusBadge.jsx     # Dot + icon + text status pill
    │   └── VerificationBanner.jsx # Banner if an account is unverified
    ├── pages/
    │   ├── AdminPage.jsx       # Reports, Held at security office, Archived tabs + Seed Demo Items
    │   ├── AuthPage.jsx        # Single-button Academic City Google Sign-In + Act 843 notice
    │   ├── BrowsePage.jsx      # Search, collapsible mobile filters, 12 locations, archived/sample toggles
    │   ├── ChatPage.jsx        # Real-time 1:1 thread with item location & live StatusBadge header
    │   ├── EditItemPage.jsx    # Prefilled owner edit form
    │   ├── HomePage.jsx        # Hero, subgrid StatCard, ActionCards, HighlightCard, recent reports
    │   ├── ItemDetailPage.jsx  # Full details, Possible Matches, WhatsApp share, Report post, owner actions
    │   ├── MessagesPage.jsx    # Real-time conversation inbox with unread indicators & timestamps
    │   ├── MyPostsPage.jsx     # Owner stats, inline status dropdown, match count, Renew, Edit, Delete
    │   └── ReportPage.jsx      # Report Lost & Report Found (with security-office handover flag)
    └── styles/                 # tokens.css, global.css, components.css, pages.css
```

---

## 2. Routes & Access Control

| Route | Component | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/auth` | `AuthPage` | Public (redirects to `returnTo` or `/` if signed in) | Academic City Google Sign-In (`@acity.edu.gh`) |
| `/` | `HomePage` | Public | Dashboard stats, quick report actions, latest found spotlight, recent items |
| `/browse` | `BrowsePage` | Public | Search, collapsible mobile filters, category/location/date/archived filters |
| `/items/:itemId` | `ItemDetailPage` | Public | Full item details, WhatsApp share; Message / Report / owner actions require sign-in |
| `/report/lost` | `ReportPage` (`type="lost"`) | Protected (`@acity.edu.gh`) | Report a lost item |
| `/report/found` | `ReportPage` (`type="found"`) | Protected (`@acity.edu.gh`) | Report a found item (photo encouraged, security-office handover option) |
| `/items/:itemId/edit` | `EditItemPage` | Protected (owner only) | Edit existing post |
| `/my-posts` | `MyPostsPage` | Protected (`@acity.edu.gh`) | User's own posts with status update, match counts, renew, edit, and delete |
| `/messages` | `MessagesPage` | Protected (`@acity.edu.gh`) | Real-time list of user's conversations with unread indicators |
| `/messages/:convId` | `ChatPage` | Protected (participants only) | Real-time 1:1 chat thread with timestamps and item `StatusBadge` |
| `/admin` | `AdminPage` | Admin only (`AdminRoute`) | Moderation tabs: Reports, Held at security office, Archived + Seed Demo Items |

---

## 3. Environment Variables

Configure `.env` locally (and Vercel Environment Variables in production) using `.env.example`:

| Variable | Description |
| :--- | :--- |
| `VITE_FIREBASE_API_KEY` | Firebase Web App API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain (`<project>.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Cloud Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase Web App ID |
| `VITE_ALLOWED_EMAIL_DOMAIN` | Allowed university Google domain (`acity.edu.gh`; also enforced in `firestore.rules` & `storage.rules`) |
| `VITE_USE_FIREBASE_EMULATOR` | Set `"true"` only when running local Firebase emulators |

---

## 4. Key Services & Helpers

### `signInWithCampusGoogle()` (`src/services/authService.js`)
1. Launches `signInWithPopup` with `GoogleAuthProvider` configured with `{ hd: 'acity.edu.gh', prompt: 'select_account' }`.
2. Strictly validates the domain after the last `@` case-insensitively (rejecting personal Gmail and look-alike domains such as `acity.edu.gh.evil.com`). Non-matching accounts are immediately signed out.
3. Creates `users/{uid}` once on first sign-in so `createdAt` remains immutable.

### `uploadImage(file)` (`src/services/storageService.js`)
1. Validates `file.type.startsWith('image/')` and `file.size <= 5MB`.
2. Attempts `uploadBytes` + `getDownloadURL` to Firebase Storage (4.5s timeout).
3. Falls back to offscreen `<canvas>` JPEG compression (`<= 800px` wide, quality `0.7`, stepping down until base64 `< 300KB`) stored safely in Firestore.

### `formatLocation(item)` & `LOCATIONS` (`src/constants/locations.js`)
- `LOCATIONS`: 12 fixed campus locations (`Hostel A`, `Hostel B`, `Student car park`, `Lecturer car park`, `Old cafeteria`, `Yellow bar`, `Wafflemania`, `Academic block`, `Presidential lounge`, `Library`, `Lecture hall`, `Other / off campus`).
- `formatLocation(item)`: Returns `"Location · locationDetail"` when `locationDetail` is non-empty, otherwise `"Location"`.

### `findPossibleMatches(targetItem, candidates)` (`src/utils/matching.js`)
- Pure rule-based matcher: same category (`+3`), same location (`+2`), dates within 7 days (`+2`), shared meaningful title words excluding stopwords and words `< 3` chars (`+1` each). Returns top 3 open, non-hidden, non-archived opposite-type posts with score `>= 4`. Verified by `src/utils/matching.test.js` (`npx vitest run`).

### `buildConversationId(itemId, uidA, uidB)` (`src/services/messagesService.js`)
- Returns `${itemId}_${[uidA, uidB].sort().join('_')}` so any two users discussing the same item always share one deterministic thread.

---

## 5. Admin Setup

1. Sign in to the live app with your `@acity.edu.gh` Google account.
2. In **Firebase Console > Authentication > Users**, copy your account's **User UID**.
3. In **Firebase Console > Firestore Database**, create a collection named `admins` and add a document whose **Document ID** is your User UID (e.g., `{ role: "admin" }`).
4. Reload the app — the **Admin** link appears in the header and `/admin` unlocks.

---

## 6. Local Development, Testing & Deployment

### Run Locally & Run Unit Tests
```bash
npm install
npx vitest run
npm run dev
```

### Run with Local Firebase Emulators (Requires Java)
```bash
# Terminal 1
npm run emulators

# Terminal 2
VITE_USE_FIREBASE_EMULATOR=true npm run dev
```

### Deploy Security Rules & Indexes
```bash
npx firebase-tools@latest login
npx firebase-tools@latest deploy --only firestore:rules,firestore:indexes
```

### Build & Deploy to Vercel
```bash
npm run build
vercel --prod
```
