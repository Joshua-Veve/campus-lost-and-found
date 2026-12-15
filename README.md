# Campus Lost & Found

A mobile-first, privacy-preserving Vite + React 19 + Firebase web application built for Academic City University (`@acity.edu.gh`). Guests can browse lost and found reports without an account, while students and staff sign in with their university Google account to report items, message finders privately in real time, and manage posts.

**Live App:** https://campus-lost-and-found-theta-cyan.vercel.app

## Features

1. **Campus Google Sign-In & Public Browsing** (`src/pages/AuthPage.jsx`, `src/services/authService.js`): Anyone can browse Home, Browse, and Item Detail without an account. Acting (reporting, messaging, managing posts, reporting a post) uses single-click **Google Sign-In restricted to `@acity.edu.gh`** (enforced in both the UI and Firestore/Storage rules), automatically returning users to the page they came from (`returnTo`), with a privacy notice aligned with **Ghana's Data Protection Act, 2012 (Act 843)**.
2. **Report Lost & Found Items** (`src/pages/ReportPage.jsx`, `src/components/ItemForm.jsx`): Hick's Law 8-option category icon grid, 12 fixed campus locations + `Specific place` (required `"Where exactly?"` for `Other / off campus`), date picker, photo privacy hint (`"Avoid showing ID numbers or faces in photos."`), and a `"I handed this item to the security office"` handover checkbox on Found items.
3. **Resilient Image Upload (`uploadImage(file)`)** (`src/services/storageService.js`): Validates image MIME type and `5MB` limit, tries Firebase Storage first, and automatically falls back to client-side JPEG compression (`<= 800px` wide, quality `0.7`, strictly `< 300KB`) stored as a base64 string in Firestore.
4. **Browse, Search & Collapsible Filters** (`src/pages/BrowsePage.jsx`): Responsive card grid with Lost/Found/All chips, keyword search (`"Title, colour or room"`), collapsible `Filters (N)` toggle on mobile (`<= 640px`), Category, Location, Date (`"Any date"` / `"Clear date"`), `"Show archived"`, and `"Clear filters"`.
5. **Item Detail, Possible Matches & WhatsApp Share** (`src/pages/ItemDetailPage.jsx`, `src/utils/matching.js`): Full photo, `StatusBadge` (dot + icon + text), `"Held at security office"` banner, first-name-only poster identity, `"Share on WhatsApp"` (no personal details), `"Report post"` dialog, and rule-based **Possible Matches** for owners' open posts.
6. **Realtime In-App Messaging & Unread Notifications** (`src/pages/MessagesPage.jsx`, `src/pages/ChatPage.jsx`, `src/utils/unreadMessages.js`): Deterministic conversation IDs (`itemId_uid1_uid2`), Firestore `onSnapshot` instant delivery, item location + live `StatusBadge` in the chat header, bubble timestamps, live unread count badge on `BottomNav`, and incoming-message toasts.
7. **Status Management, Edit, Renew & Delete** (`src/pages/MyPostsPage.jsx`, `src/components/ConfirmDialog.jsx`): Inline status dropdown (`Lost`, `Found`, `Claimed`, `Returned`), Possible Matches count, `"Renew post"` for archived items (older than 60 days or Returned > 14 days), Edit, and outlined danger Delete with a native `<dialog>` confirmation modal.
8. **Admin Moderation & Demo Seeding** (`src/pages/AdminPage.jsx`, `src/services/reportsService.js`, `src/services/seedService.js`): Admin-only `/admin` page (`admins/{uid}`) with `Reports` (dismiss, hide, delete), `Held at security office` (mark collected -> `Returned`), and `Archived` (archive/restore) tabs, plus a one-click **Seed Demo Items** button.

## Folder Structure

```text
campus-lost-and-found/
├── .env                        # Local Firebase Web App config (from .env.example)
├── .env.example                # Template environment variables
├── firebase.json               # Hosting, Firestore, Storage, and Emulator config
├── firestore.rules             # Firestore security rules (isCampusUser, isAdmin, public items)
├── firestore.indexes.json      # Firestore composite indexes
├── storage.rules               # Firebase Storage rules (isCampusUser, image/* <= 5MB)
├── docs/                       # HCI_PROJECT_REPORT.md & TECHNICAL_DOCUMENTATION.md
└── src/
    ├── firebase.js             # Modular Firebase v11 SDK setup reading from .env
    ├── constants/              # campusData.js (8 categories, 4 statuses), locations.js (12 locations)
    ├── utils/                  # archiving, errorMessages, matching (+ matching.test.js), navigation, unreadMessages
    ├── hooks/                  # useAuth, useAdmin, useToast, useOnlineStatus
    ├── services/               # authService, itemsService, messagesService, reportsService, storageService, seedService
    ├── components/             # ui/*, AppLayout, ProtectedRoute, AdminRoute, ItemForm, ItemCard, ReportPostDialog, etc.
    └── pages/                  # AuthPage, HomePage, BrowsePage, ReportPage, EditItemPage, ItemDetailPage, MyPostsPage, MessagesPage, ChatPage, AdminPage
```

## Firebase Setup Steps

### 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a project (e.g. `campus-lost-and-found`).

### 2. Enable Google Sign-In & Cloud Firestore
1. Open **Build > Authentication > Sign-in method**, enable **Google**, set a support email, and save.
2. Add your production domain (e.g. `campus-lost-and-found-theta-cyan.vercel.app`) under **Authentication > Settings > Authorized domains**.
3. Open **Build > Firestore Database > Create database** and start in **production mode** (then deploy `firestore.rules` below).
4. *(Optional)* Enable **Firebase Storage** if desired; otherwise photos automatically use the `< 300KB` client-side JPEG fallback.

### 3. Configure `.env`
Copy `.env.example` to `.env` and fill in your Firebase Web App config:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_ALLOWED_EMAIL_DOMAIN=acity.edu.gh
VITE_USE_FIREBASE_EMULATOR=false
```

### 4. Grant Admin Access (Optional)
Sign in once with your `@acity.edu.gh` Google account, copy your **User UID** from **Authentication > Users**, and create a document at `admins/<YOUR_UID>` in Firestore (e.g. `{ role: "admin" }`).

### 5. Install, Test & Run Locally

```bash
npm install
npx vitest run
npm run dev
```

### 6. Deploy Security Rules, Indexes & Production App

```bash
npx firebase-tools@latest login
npx firebase-tools@latest deploy --only firestore:rules,firestore:indexes
npm run build
vercel --prod
```

## Optional: Local Firebase Emulators

```bash
# Terminal 1 (requires Java)
npm run emulators

# Terminal 2
VITE_USE_FIREBASE_EMULATOR=true npm run dev
```
