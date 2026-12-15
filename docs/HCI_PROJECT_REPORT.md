# Campus Lost & Found — University HCI Project Report

**Live Application:** https://campus-lost-and-found-theta-cyan.vercel.app  
**Source Repository:** https://github.com/Joshua-Veve/campus-lost-and-found  
**Institution:** Academic City University (`@acity.edu.gh`)  
**Tech Stack:** Vite, React 19, React Router 7, Firebase Authentication (Google Sign-In), Cloud Firestore, Firebase Storage (with canvas JPEG fallback), Vercel  

---

## 1. Project Proposal & Problem Statement

### 1.1 Background
On university campuses, misplaced personal belongings—such as laptops, student ID cards, hostel keys, wallets, water bottles, hoodies, and textbooks—are typically reported through informal channels such as departmental WhatsApp groups, physical notice boards, or asking security officers who hold unclaimed items without a searchable system. These informal channels suffer from five major usability and safety problems:

1. **Information Fragmentation & Short Lifespan:** Posts scroll out of view quickly in group chats with no structured organisation.
2. **No Searchable Record:** Students cannot filter by item category, campus location, or date.
3. **Privacy & Safety Risks:** Students who post in public groups expose personal phone numbers or full email addresses, inviting spam or harassment.
4. **No Visibility of Status:** Nobody knows whether an item has been claimed or returned, causing wasted trips and repeated inquiries.
5. **No Moderation or Handover Tracking:** Fake or resolved posts linger indefinitely, and items handed to the campus security office are disconnected from online posts.

### 1.2 Proposed Solution
**Campus Lost & Found** is a mobile-first, privacy-preserving single-page web application built for the Academic City University community:
- **Public Browsing, Campus Sign-In to Act:** Anyone can browse Home, Browse, and Item Detail without creating an account. Posting, messaging, reporting, and managing posts require a single-click **Google Sign-In restricted to `@acity.edu.gh` accounts** (no separate password or registration form), with automatic return to the page the user came from (`returnTo`).
- **Structured Reporting:** Lost and Found forms use an 8-category icon grid, **12 fixed campus locations** (including `Library`, `Lecture hall`, and `Other / off campus`), an optional 60-character `Specific place` field (automatically renamed `"Where exactly?"` and required when `Other / off campus` is chosen), a date picker, a photo uploader with privacy hint (`"Avoid showing ID numbers or faces in photos."`), and a `"I handed this item to the security office"` checkbox on Found reports.
- **Discovery & Matching:** Real-time keyword search (`"Title, colour or room"`), type chips (`All`, `Lost`, `Found`), collapsible mobile filters (`Filters (N)`), Category/Location/Date filters (with `"Any date"` and `"Clear date"`), `"Show archived"` toggle, and **rule-based Possible Matches** for owners' open posts.
- **Privacy-First Real-Time Messaging:** Deterministic 1:1 chat threads showing **first names only**, item location and live `StatusBadge` in the chat header, timestamps on every bubble, live in-app unread count badge on the bottom navigation, and instant incoming-message toasts—aligned with **Ghana's Data Protection Act, 2012 (Act 843)**.
- **Lifecycle, Moderation & Cold-Start Support:** Four-state status tracking (`Lost`, `Found`, `Claimed`, `Returned`), owner edit/delete/renew controls, client-side archiving (60 days old or Returned > 14 days), post reporting (`Report post`), an `/admin` moderation console (`Reports`, `Held at security office`, `Archived`, plus demo seeding), and `"Share on WhatsApp"` (no personal details).

---

## 2. Project Aims & Objectives

### 2.1 Primary Aim
To design, build, and evaluate a user-centred, accessible, mobile-first web application that helps students report, find, and safely recover lost belongings on campus by applying HCI principles, guidelines, and theories throughout the design lifecycle.

### 2.2 Specific Objectives
1. **Fast, Low-Friction Reporting:** Enable a signed-in student to report a lost or found item in under 2 minutes with clear inline validation and resilient photo upload.
2. **Frictionless Access & Campus Trust:** Allow public browsing without an account wall while restricting actions to verified `@acity.edu.gh` Google accounts enforced in both the UI and Firebase Security Rules.
3. **Efficient Discovery & Matching:** Provide instant keyword search, consistent filters, and transparent rule-based Possible Matches between open Lost and Found posts.
4. **Privacy-First Communication:** Keep email addresses and phone numbers private via real-time in-app messaging (`onSnapshot`) with first-name-only identities, unread indicators, and message timestamps.
5. **Moderation, Archiving & Security-Office Integration:** Support post reporting, admin moderation (`/admin`), security-office handover tracking, and client-side archiving with owner post renewal.
6. **High Accessibility & Mobile Ergonomics:** Achieve WCAG 2.1 AA contrast (`>= 4.5:1`), `44px+` touch targets, `52px` form controls, keyboard navigability, non-colour-only status indicators, and verified responsive layouts at `360px`, `390px`, `430px`, and `1440px`.

---

## 3. Target Users & Core Scenarios

| User Group | Primary Goal | Key Tasks |
| :--- | :--- | :--- |
| **Owner (primary)** | Check if someone found their item or post a lost report quickly while stressed. | Browse/filter Found items, review Possible Matches, message the finder privately, or post a Lost report. |
| **Finder (primary)** | Post a found item with a photo in under a minute without sharing personal contact details. | Submit a Found report (optionally flagging `Held at security office`), reply in chat, mark `Claimed` then `Returned`. |
| **Visitor / Guest** | Check whether a lost item is already listed before signing in. | Open Home, Browse, and Item Detail without an account; tap **Sign in to message** and return directly to the item after Google Sign-In. |
| **Security Officer / Admin (secondary)** | Review flagged posts, track items held at the security office, and manage archived listings. | Open `/admin` to dismiss reports, hide/delete posts, mark security-office items collected (`Returned`), archive/restore posts, or seed demo items. |

---

## 4. HCI Principles & Design Decisions

### 4.1 Hick's Law (Reducing Decision Time)
- **8-Category Icon Grid (`src/components/CategoryGrid.jsx`):** Visual recognition across `Electronics`, `IDs & Cards`, `Keys`, `Bags`, `Books & Notes`, `Clothing`, `Wallets`, and `Other`.
- **12 Fixed Campus Locations (`src/constants/locations.js`):** `Hostel A`, `Hostel B`, `Student car park`, `Lecturer car park`, `Old cafeteria`, `Yellow bar`, `Wafflemania`, `Academic block`, `Presidential lounge`, `Library`, `Lecture hall`, and `Other / off campus`, paired with progressive disclosure (`Specific place`, becoming required `"Where exactly?"` for off-campus items).

### 4.2 Fitts's Law (Target Size & Reachability)
- **Generous Targets (`src/styles/tokens.css`):** Every interactive control is at least `44px`; primary buttons and inputs are `52px` (`--control-height: 52px`) and span full width on mobile.
- **Thumb-Reachable Navigation (`src/components/BottomNav.jsx`):** A centred floating pill navigation bar (`Home`, `Browse`, `My Posts`, `Messages` for signed-in users; `Home`, `Browse`, `Sign in` for guests) with safe-area bottom padding so page content is never covered.
- **3-Tap Maximum Rule:** Every core task is reachable in 1–2 taps from Home.

### 4.3 Nielsen's Usability Heuristics
- **Visibility of System Status:** Shimmer skeletons (`ItemCardSkeleton`), `aria-live="polite"` toasts, live unread message count badge on `BottomNav`, message timestamps, character counters (`0/60`, `0/200`), `StatusBadge` pills on cards/details/chat header, and live chip counts.
- **Match Between System and Real World:** Real Academic City campus landmarks, plain-English prompts (`"Lost something? Found something?"`), human-readable relative dates/times, and plain-language error mapping (`src/utils/errorMessages.js`).
- **Error Prevention:** Native `<dialog>` confirmation modal (`ConfirmDialog.jsx`) with initial focus on `Cancel` and an outlined danger style for Delete; 5MB/image validation before upload; one-report-per-user-per-item enforcement.
- **Help Users Recognize, Diagnose, and Recover from Errors:** Post-interaction inline validation (`onBlur`/`onSubmit`, clearing on input), preserved form data on errors, and an `OfflineBanner` with `Retry`.

### 4.4 Norman's Seven Stages & Gestalt Principles
- **Norman:** Report flows bridge the gulfs of execution (clear Home `ActionCard` cues, icon grid, fixed locations) and evaluation (loading states, toasts, live stat updates, `StatusBadge`).
- **Gestalt:** Proximity and subgrid row alignment in `StatCard` (`Reported`, `Active`, `Returned`), common region in rounded white cards on `#F5F5F5`, similarity across item cards and status pills, and figure-ground contrast via the single `#0A0A0A` primary action per screen.

### 4.5 Accessibility (WCAG 2.1 Level AA)
- **Contrast (`>= 4.5:1`):** `#0A0A0A` primary text and `#5C5C5C` secondary text on `#FFFFFF`/`#F5F5F5`; high-contrast status pills.
- **Never Colour Alone (WCAG 1.4.1):** Every `StatusBadge` combines a coloured dot, a `lucide-react` icon, and a text label.
- **Keyboard & Assistive Tech:** Skip-to-content link, `3px` `:focus-visible` outlines, semantic landmarks, `aria-expanded`/`aria-controls` on collapsible mobile filters, explicit `<label for>`, image `alt` text, `aria-live="polite"` toasts, and `prefers-reduced-motion` support.

### 4.6 Privacy by Design (Ghana's Data Protection Act, 2012 — Act 843)
- **Data Minimisation:** Only display name, university email, and account creation timestamp are stored in `users/{uid}`; phone numbers are never collected.
- **First-Name-Only Exposure:** `getFirstName()` strips surnames and emails so only first names appear on cards, details, and chat threads; `users/{uid}` is never listable or readable by guests or other users.
- **Explicit Notices:** Privacy notice displayed on `/auth`, public-handover reminder in chat, and `"Avoid showing ID numbers or faces in photos."` on the photo upload field.

---

## 5. Visual & Interaction Design System

Defined centrally in `src/styles/tokens.css`, `src/styles/global.css`, `src/styles/components.css`, and `src/styles/pages.css`:
- **Palette:** `#F5F5F5` canvas, `#FFFFFF` surfaces, `#0A0A0A` monochrome primary accent, `#E6E6E6` hairline borders; colour reserved for status badges and toast icons.
- **Typography:** `Inter` via Google Fonts (`H1` `32px–52px`, weight `800`, `-0.04em` tracking; uppercase `12px` eyebrow labels; `tabular-nums` on `StatCard` figures).
- **Geometry:** `24px–28px` card radii, `14px` control radii, `999px` pills, soft diffuse shadows with subtle `2px` hover lift.

### Screen Inventory (11 Routes)
1. **Sign In (`/auth`):** Centred card with logo, Academic City Google Sign-In (`@acity.edu.gh`), Ghana Act 843 privacy notice, and safe `returnTo` redirect.
2. **Home (`/` — public):** `"Lost something? Found something?"` hero, subgrid 3-column `StatCard` (`Reported`, `Active`, `Returned`), `"I lost something"` / `"I found something"` action cards, `HighlightCard` (`Latest found item`), category shortcuts, and recent reports.
3. **Report Lost (`/report/lost`) & Report Found (`/report/found`):** 8-category icon grid, title, description, 12-location dropdown + `Specific place` (`"Where exactly?"` required for `Other / off campus`), date picker, photo upload with privacy hint, and `"I handed this item to the security office"` checkbox (Found).
4. **Browse (`/browse` — public):** Type chips with live counts, keyword search (`"Title, colour or room"`), collapsible `Filters (N)` panel on mobile (`<= 640px`), uniform `52px` desktop filter row (Category, Location, Date with `"Any date"`/`"Clear date"`), `"Show archived"` checkbox, admin `"Include sample items"` toggle (checked by default so demo items are immediately usable), and `"Clear filters"`.
5. **Item Detail (`/items/:itemId` — public):** Full photo, `StatusBadge`, `"Held at security office"` badge & collection notice (when applicable), formatted location, date, poster first name, `"Message <Name>"` (or `"Sign in to message <Name>"` for guests), `"Share on WhatsApp"`, `"Report post"` (for non-owners), Possible Matches section (for owners' open posts), and owner Edit/Delete/Status controls.
6. **Edit Post (`/items/:itemId/edit`):** Prefilled owner form with Replace/Remove photo controls and `locationDetail`.
7. **My Posts (`/my-posts`):** Personal `StatCard`, inline status dropdown, Possible Matches count badge, `"Renew post"` for archived items, Edit button, and outlined danger Delete button with confirmation dialog.
8. **Messages (`/messages`) & Chat (`/messages/:convId`):** Real-time inbox with unread badges and timestamps; 1:1 chat thread with item title, formatted location, live `StatusBadge` in the header, public-handover safety reminder, black sent bubbles, `#F0F0F0` received bubbles, and bubble timestamps.
9. **Admin Moderation (`/admin` — admins only):** Guarded by `AdminRoute` and `admins/{uid}`. Three tabs—`Reports` (dismiss, hide post, delete post), `Held at security office` (mark collected -> `Returned`), and `Archived` (archive/restore)—plus a `Seed Demo Items` utility button.

---

## 6. System Architecture & Technical Implementation

### 6.1 Data Model (Cloud Firestore)
- `users/{uid}`: `{ displayName, email, createdAt }`
- `items/{itemId}`: `{ type, title, description, category, location, locationDetail, date, imageUrl, status, ownerUid, ownerName, createdAt, hidden, heldBy, isSample, returnedAt }`
- `conversations/{convId}`: `{ itemId, itemTitle, participants: [uid1, uid2], participantNames, lastMessage, lastSenderUid, updatedAt }`
  - Deterministic ID: `${itemId}_${[uid1, uid2].sort().join('_')}` prevents duplicate threads.
- `conversations/{convId}/messages/{msgId}`: `{ senderUid, text, createdAt }`
- `reports/{itemId}_${reporterUid}`: `{ itemId, itemTitle, reporterUid, reason, note, createdAt, status }`
- `admins/{uid}`: Marker document created in Firebase Console granting admin moderation permissions.

### 6.2 Key Services & Utilities
- **Campus Google Auth (`src/services/authService.js`):** `signInWithCampusGoogle()` uses `GoogleAuthProvider` (`hd: 'acity.edu.gh'`, `prompt: 'select_account'`), validates the domain after the last `@` case-insensitively, auto-signs out non-`@acity.edu.gh` accounts, derives a clean first name, and writes `users/{uid}` once.
- **Resilient Image Upload (`src/services/storageService.js`):** `uploadImage(file)` validates `image/*` and `<= 5MB`, tries Firebase Storage (4.5s timeout), and falls back to offscreen `<canvas>` JPEG compression (`<= 800px`, quality `0.7`, strictly `< 300KB` base64 data URL).
- **Rule-Based Matching (`src/utils/matching.js`):** Pure scoring function (`category +3`, `location +2`, `date within 7 days +2`, shared meaningful title words `+1` each, threshold `>= 4`, top 3 sorted) queried via a single scoped `subscribeMatchCandidates` query.
- **Client-Side Archiving (`src/utils/archiving.js`):** Items older than `ARCHIVE_AFTER_DAYS = 60` or `Returned` for over `14` days are treated as archived and hidden by default on Home/Browse unless `"Show archived"` is checked.
- **Unread Message Notifications (`src/utils/unreadMessages.js`):** Tracks per-conversation read timestamps in `localStorage` to power the `BottomNav` unread counter and real-time incoming-message toasts in `AppLayout.jsx`.

### 6.3 Security Rules (`firestore.rules` & `storage.rules`)
- Helper `isCampusUser()` enforces `request.auth != null && request.auth.token.email_verified == true && request.auth.token.email.matches('^[^@]+@acity\\.edu\\.gh$')` on all item, conversation, message, report, and storage writes.
- Helper `isAdmin()` checks `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`.
- `items`: Publicly readable (`allow read: if true`) so guests can browse; writes require `isCampusUser()`, `ownerUid == request.auth.uid` on create, owner-or-admin on update/delete, `locationDetail <= 60` chars, and `heldBy` restricted to `'security'` or absent.
- `users`: Readable/writable only by the user themselves (`allow list: if false`).
- `conversations` & `messages`: Strictly restricted to listed `participants` who satisfy `isCampusUser()`.
- `reports`: `isCampusUser()` can create once per item (`${itemId}_${uid}`); only `isAdmin()` can read or update; nobody can delete.
- `admins`: Users can read only their own `admins/{uid}` marker; writes denied from clients.

---

## 7. Testing & Verification

1. **Unit Tests (`npx vitest run`):** `src/utils/matching.test.js` — 4/4 tests passing covering scoring weights, stopword/short-word filtering, threshold `>= 4`, and exclusion of same-type/hidden/closed/archived items.
2. **Firestore Security Rules Verification (Firebase Emulator):** Automated rules tests verified:
   - Guests can read `items` but are denied on `users`, `conversations`, `messages`, `reports`, and `admins`.
   - Unverified users, non-`@acity.edu.gh` accounts, and look-alike domains (`acity.edu.gh.evil.com`, `notacity.edu.gh`) are blocked from writing.
   - Normal users cannot read `reports` or edit another user's post; duplicate reports are blocked.
   - Admins can read/update `reports` and moderate (`hide`/`delete`/`mark collected`) items.
3. **Responsive & Live Production Verification:**
   - Verified `npm run build` (`vite build`) cleanly with zero errors.
   - Checked `360px`, `390px`, `430px`, and `1440px` layouts (including subgrid `StatCard` baseline alignment and floating `BottomNav` clearance) with zero horizontal overflow.
   - Live smoke check on `https://campus-lost-and-found-theta-cyan.vercel.app/` and `/browse` confirmed seeded demo items render immediately with zero console or page errors.

---

## 8. Limitations & Future Work

- **Off-App Push / Email Notifications:** In-app unread badges and real-time toasts work while the app is open, but background push (FCM) or email alerts when the browser tab is closed remain future work.
- **Server-Side Scheduled Archiving:** Archiving currently runs on the client (`ARCHIVE_AFTER_DAYS = 60`); a scheduled Cloud Function is the long-term production approach.
- **Claim Verification Questions:** Optional owner-defined challenge questions before messaging could further improve handover verification.
- **Interactive Campus Map & ML Matching:** Plotting the 12 campus locations on a map and exploring image-similarity matching are left for future iterations.
