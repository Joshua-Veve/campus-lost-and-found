# Campus Lost & Found

A mobile-first Vite + React + Firebase web application built for a university Human-Computer Interaction (HCI) class demonstration. Students and staff can report lost or found items, search and filter reports across campus, message posters safely in real time without exposing personal contact details, and manage post statuses.

## Features

1. **Email/Password Authentication** (`src/pages/AuthPage.jsx`, `src/services/authService.js`): Register, sign in, sign out, protected routes, inline validation, plain-language auth errors, and a privacy notice aligned with **Ghana's Data Protection Act, 2012 (Act 843)**.
2. **Report Lost & Found Items** (`src/pages/ReportPage.jsx`, `src/components/ItemForm.jsx`): Hick's Law 8-option category icon grid, campus location selector, date picker, and photo upload.
3. **Resilient Image Upload (`uploadImage(file)`)** (`src/services/storageService.js`): Validates image MIME type and 5MB max size, attempts Firebase Storage first, and automatically falls back to client-side JPEG compression (max 800px wide, quality 0.7, strictly under 300KB) stored as a base64 string in Firestore if Storage is unavailable on a Spark/free project.
4. **Browse, Search & Filters** (`src/pages/BrowsePage.jsx`): Responsive 1/2/3-column card grid with Lost/Found/All toggle, keyword search, category, location, and date filters.
5. **Item Detail & First-Name-Only Privacy** (`src/pages/ItemDetailPage.jsx`): Shows photo, description, location, date, status (text + icon + colour), and poster's first name only.
6. **Realtime In-App Messaging** (`src/pages/MessagesPage.jsx`, `src/pages/ChatPage.jsx`, `src/services/messagesService.js`): Deterministic conversation IDs (`itemId_uid1_uid2`) prevent duplicate threads; Firestore `onSnapshot` listeners deliver messages instantaneously without sharing emails or phone numbers.
7. **Status Management, Edit & Delete** (`src/pages/MyPostsPage.jsx`, `src/components/ConfirmDialog.jsx`): Owners can switch item status (`Lost`, `Found`, `Claimed`, `Returned`), edit details, or delete with a native `<dialog>` confirmation modal.
8. **Feedback, Offline Handling & Seed Data** (`src/hooks/useToast.jsx`, `src/components/OfflineBanner.jsx`, `src/services/seedService.js`): Loading skeletons, `aria-live` toasts, offline banner with Retry button, and a one-click **Load 8 Sample Items** button.

## Folder Structure

```text
campus-lost-and-found/
├── .env                        # Your Firebase Web App config (from .env.example)
├── .env.example                # Template environment variables
├── firebase.json               # Hosting, Firestore, Storage, and Emulator config
├── firestore.rules             # Firestore security rules
├── firestore.indexes.json      # Firestore indexes
├── storage.rules               # Firebase Storage rules (images <= 5MB, signed-in only)
└── src/
    ├── firebase.js             # Modular Firebase v9+ SDK setup reading from .env
    ├── constants/campusData.js # 8 categories, campus locations, status badges
    ├── utils/errorMessages.js  # Plain-language auth/Firestore error mapping & first-name helper
    ├── hooks/                  # useAuth, useToast, useOnlineStatus
    ├── services/               # authService, itemsService, messagesService, storageService, seedService
    ├── components/             # AppLayout, ProtectedRoute, ItemForm, ItemCard, CategoryGrid, ConfirmDialog, etc.
    └── pages/                  # AuthPage, HomePage, BrowsePage, ReportPage, EditItemPage, ItemDetailPage, MyPostsPage, MessagesPage, ChatPage
```

## Firebase Setup Steps

### 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
2. Name it (e.g. `campus-lost-and-found`) and complete project creation.

### 2. Enable Authentication & Cloud Firestore
1. In the left sidebar, open **Build > Authentication > Get started**.
2. Under **Sign-in method**, enable **Email/Password** and save.
3. Open **Build > Firestore Database > Create database**, choose a region near you, and start in **production mode** (you will deploy `firestore.rules` below).
4. *(Optional)* If your project has **Firebase Storage** enabled, open **Build > Storage > Get started**. If not, the app automatically compresses photos client-side (<300KB JPEG) and stores them safely in Firestore.

### 3. Configure `.env`
1. In Firebase Console, go to **Project settings (gear icon) > Your apps > Web (`</>`)** and register a Web app.
2. Copy the Firebase SDK config values into `.env` in the project root:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_USE_FIREBASE_EMULATOR=false
```

### 4. Install Dependencies & Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### 5. Deploy Security Rules

Install or run Firebase CLI and deploy your Firestore and Storage rules:

```bash
npx firebase-tools@latest login
npx firebase-tools@latest use --add   # select your Firebase project
npx firebase-tools@latest deploy --only firestore:rules,firestore:indexes
```

If you enabled Firebase Storage:

```bash
npx firebase-tools@latest deploy --only storage
```

### 6. Deploy to Firebase Hosting

Build the production bundle and deploy to Firebase Hosting:

```bash
npm run build
npx firebase-tools@latest deploy --only hosting
```

## Optional: Running with Local Firebase Emulators

To test locally without touching production data (requires Java installed):

```bash
# Terminal 1: start Auth, Firestore, and Storage emulators
npm run emulators

# Terminal 2: run Vite with emulator mode enabled
VITE_USE_FIREBASE_EMULATOR=true npm run dev
```
