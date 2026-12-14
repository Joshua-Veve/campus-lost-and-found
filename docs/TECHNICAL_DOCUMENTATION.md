# Campus Lost & Found — Technical Documentation

## 1. Architecture Overview

Campus Lost & Found is a single-page application (SPA) built with **Vite + React 19 + React Router 7** on the frontend and **Firebase (Modular Web SDK v11)** on the backend, hosted on **Vercel**.

```text
campus-lost-and-found/
├── .env                        # Local Firebase credentials (git-ignored)
├── .env.example                # Environment variable template
├── .firebaserc                 # Default Firebase project alias
├── firebase.json               # Emulator, Firestore, Storage, Hosting config
├── firestore.rules             # Cloud Firestore security rules
├── firestore.indexes.json      # Composite index definitions
├── storage.rules               # Firebase Storage security rules
├── vercel.json                 # Vercel SPA rewrite rules
├── docs/
│   ├── HCI_PROJECT_REPORT.md   # Academic HCI project report
│   └── TECHNICAL_DOCUMENTATION.md
└── src/
    ├── firebase.js             # Firebase app, Auth, Firestore, Storage & Emulator setup
    ├── App.jsx                 # Route tree & Auth/Toast providers
    ├── main.jsx                # App bootstrap & global stylesheet imports
    ├── constants/
    │   ├── campusData.js       # 8 categories & 4 status definitions
    │   └── locations.js        # 9 campus LOCATIONS, formatLocation(), sanitizeLocationDetail()
    ├── utils/
    │   └── errorMessages.js    # Plain-language auth/Firestore errors, getFirstName(), date helpers
    ├── hooks/
    │   ├── useAuth.jsx         # Auth context, onAuthStateChanged, refreshUser, manualLogout flag
    │   ├── useOnlineStatus.js  # Browser online/offline listener
    │   └── useToast.jsx        # Accessible aria-live="polite" toast queue
    ├── services/
    │   ├── authService.js      # registerUser, loginUser, logoutUser
    │   ├── itemsService.js     # Realtime item subscriptions & CRUD
    │   ├── messagesService.js  # Deterministic thread IDs & realtime messaging
    │   ├── storageService.js   # uploadImage(file) with client-side JPEG fallback
    │   └── seedService.js      # 8 sample campus items with inline SVG placeholders
    ├── components/
    │   ├── ui/                 # ActionCard, Button, Chip, EmptyState, HighlightCard, PageHero, StatCard
    │   ├── AppLayout.jsx       # Sticky Header + main landmark + Floating BottomNav
    │   ├── BottomNav.jsx       # 4-item floating pill navigation
    │   ├── CategoryGrid.jsx    # 8-option category radio grid
    │   ├── ConfirmDialog.jsx   # Native <dialog> confirmation modal
    │   ├── Header.jsx          # Logo, user first name, Log out button
    │   ├── Icons.jsx           # Unified lucide-react icon wrapper
    │   ├── ItemCard.jsx        # Item card + ItemCardSkeleton
    │   ├── ItemForm.jsx        # Shared Lost / Found / Edit form with validation
    │   ├── Logo.jsx            # Swappable brand tile & wordmark
    │   ├── OfflineBanner.jsx   # Offline/network error banner with Retry
    │   ├── ProtectedRoute.jsx  # Route guard for authenticated users
    │   └── StatusBadge.jsx     # Dot + icon + text status pill
    ├── pages/                  # AuthPage, HomePage, BrowsePage, ReportPage, EditItemPage,
    │                           # ItemDetailPage, MyPostsPage, MessagesPage, ChatPage
    └── styles/                 # tokens.css, global.css, components.css, pages.css
```

---

## 2. Routes & Access Control

| Route | Component | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/auth` | `AuthPage` | Public (redirects to `/` if signed in) | Sign in or create account |
| `/` | `HomePage` | Protected | Dashboard stats, quick report actions, latest found spotlight |
| `/browse` | `BrowsePage` | Protected | Search, filter (type, category, location, date), and item grid |
| `/report/lost` | `ReportPage` (`type="lost"`) | Protected | Report a lost item |
| `/report/found` | `ReportPage` (`type="found"`) | Protected | Report a found item (photo encouraged) |
| `/items/:itemId` | `ItemDetailPage` | Protected | Full item details, owner controls, or "Message" CTA |
| `/items/:itemId/edit` | `EditItemPage` | Protected (owner only) | Edit existing post |
| `/my-posts` | `MyPostsPage` | Protected | User's own posts with status update, edit, and delete |
| `/messages` | `MessagesPage` | Protected | Real-time list of user's conversations |
| `/messages/:convId` | `ChatPage` | Protected (participants only) | Real-time 1:1 chat thread |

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
| `VITE_USE_FIREBASE_EMULATOR` | Set `"true"` only when running local Firebase emulators |

---

## 4. Key Services & Helpers

### `uploadImage(file)` (`src/services/storageService.js`)
1. Validates `file.type.startsWith('image/')` and `file.size <= 5MB`.
2. Attempts `uploadBytes` + `getDownloadURL` to Firebase Storage (with a 4.5s timeout).
3. If Storage is unavailable or unprovisioned, compresses the image on an offscreen `<canvas>` (`<= 800px` wide, JPEG quality `0.7`, stepping down if needed so base64 output is `< 300KB`) and returns the data URL string for Firestore storage.

### `formatLocation(item)` & `LOCATIONS` (`src/constants/locations.js`)
- `LOCATIONS`: 9 fixed campus locations.
- `formatLocation(item)`: Returns `"Location · locationDetail"` when `locationDetail` is non-empty, otherwise `"Location"`.

### `buildConversationId(itemId, uidA, uidB)` (`src/services/messagesService.js`)
- Returns `${itemId}_${[uidA, uidB].sort().join('_')}` so any two users discussing the same item always share one deterministic thread.

---

## 5. Local Development & Deployment

### Run Locally
```bash
npm install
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
