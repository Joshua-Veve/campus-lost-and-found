# Campus Lost & Found — University HCI Project Report

**Live Application:** https://campus-lost-and-found-theta-cyan.vercel.app  
**Source Repository:** https://github.com/Joshua-Veve/campus-lost-and-found  
**Tech Stack:** Vite, React 19, React Router 7, Firebase Authentication, Cloud Firestore, Vercel  

---

## 1. Project Proposal & Problem Statement

### 1.1 Background
On university campuses, misplaced personal belongings—such as laptops, student ID cards, hostel keys, wallets, and textbooks—are typically reported through informal channels such as departmental WhatsApp groups, physical notice boards, or word of mouth. These ad-hoc channels suffer from three major usability and safety problems:

1. **Information Fragmentation & Poor Searchability:** Posts scroll out of view quickly in group chats, forcing students to scroll through hundreds of unrelated messages with no structured filtering by category, location, or date.
2. **Privacy & Safety Risks:** Students who post lost or found items in public groups often expose their personal phone numbers or full email addresses, creating spam, harassment, and data-protection risks.
3. **Lack of Lifecycle Visibility:** Once an item is claimed or returned, old messages remain active without status updates, causing wasted trips and repeated inquiries.

### 1.2 Proposed Solution
**Campus Lost & Found** is a mobile-first web application designed specifically for a university campus community. It centralises lost and found reporting into a calm, structured, searchable platform with:
- Structured reporting for **Lost** and **Found** items using an 8-category icon grid and a fixed list of 9 campus locations (with optional specific room/floor details).
- Real-time keyword search and filtering by report type, category, campus location, and date.
- Privacy-preserving **in-app real-time messaging** that displays only posters' first names—never emails or phone numbers—aligned with **Ghana's Data Protection Act, 2012 (Act 843)**.
- Full item lifecycle tracking (**Lost**, **Found**, **Claimed**, **Returned**) and owner-only post editing and deletion.

---

## 2. Project Aims & Objectives

### 2.1 Primary Aim
To design, implement, and evaluate an accessible, mobile-first Campus Lost & Found web application that reduces the time and friction required to report, discover, and safely return misplaced items on campus.

### 2.2 Specific Objectives
1. **Fast, Low-Friction Reporting:** Enable a signed-in student to report a lost or found item in under 2 minutes with clear inline validation and optional/encouraged photo upload.
2. **Efficient Discovery:** Provide instant keyword search (matching titles, descriptions, locations, and specific room/spot details) alongside category, location, and date filters.
3. **Privacy-First Communication:** Protect user contact details by storing emails privately and enabling deterministic 1:1 real-time in-app messaging (`onSnapshot`) showing first names only.
4. **Clear System Feedback & Error Prevention:** Surface loading skeletons, `aria-live` toast notifications, plain-language authentication/network error messages, offline retry banners, and a confirmation modal before permanent post deletion.
5. **High Accessibility & Mobile Ergonomics:** Achieve WCAG 2.1 AA contrast (`>= 4.5:1`), `44px+` touch targets, full keyboard navigability, non-colour-only status indicators, and responsive layouts tested at `390px` (mobile) and `1440px` (desktop).

---

## 3. Target Users & Core Scenarios

| User Group | Primary Goal | Key Tasks |
| :--- | :--- | :--- |
| **Student who lost an item** | Quickly check if someone found it, or post a lost report. | Browse & filter Found items, message the finder, or submit a Lost report from Home. |
| **Student / Staff who found an item** | Post the item with a photo and hand it over safely without sharing personal contact info. | Submit a Found report with photo, reply in real-time chat, mark status as `Claimed` then `Returned`. |
| **Demo Presenter / Evaluator** | Demonstrate all core flows reliably in class. | Register/sign in, seed 8 realistic campus items, filter, message between two accounts, edit, and delete. |

---

## 4. HCI Principles & Design Decisions

Every screen and component in the codebase is shaped by established Human-Computer Interaction (HCI) laws and usability heuristics:

### 4.1 Hick's Law (Reducing Decision Time)
- **8-Category Icon Grid (`src/components/CategoryGrid.jsx`):** Rather than presenting a long ungrouped dropdown, item categories are presented as an 8-option visual icon grid (`Electronics`, `IDs & Cards`, `Keys`, `Bags`, `Books & Notes`, `Clothing`, `Wallets`, `Other`), allowing rapid visual recognition.
- **Standardized Campus Locations (`src/constants/locations.js`):** Locations are constrained to 9 familiar campus landmarks (`Hostel A`, `Hostel B`, `Student car park`, `Lecturer car park`, `Old cafeteria`, `Yellow bar`, `Wafflemania`, `Academic block`, `Presidential lounge`), paired with an optional `Specific place` input (e.g., `A2`) for precision without clutter.

### 4.2 Fitts's Law (Target Size & Reachability)
- **Large Primary Targets (`src/styles/tokens.css`, `src/styles/global.css`):** All interactive controls meet or exceed `44px` height; primary action buttons and form inputs are `52px` tall (`--control-height: 52px`) and span full width on mobile (`btn-cta-mobile`).
- **Thumb-Reachable Navigation (`src/components/BottomNav.jsx`):** A centred floating pill navigation bar (`Home`, `Browse`, `My Posts`, `Messages`) stays anchored near the bottom edge for effortless one-handed mobile use.
- **3-Tap Maximum Rule:** Any core task (Report Lost, Report Found, Browse by Category, My Posts, Messages) is reachable in 1–2 taps from the Home screen.

### 4.3 Nielsen's Usability Heuristics
- **Visibility of System Status:** Shimmer skeletons (`ItemCardSkeleton`) during Firestore loading, `aria-live="polite"` toast notifications (`ToastProvider`), inline character counters (`0/60`), and `StatusBadge` pills on every card and detail view.
- **Match Between System and Real World:** Plain campus building names, human-readable relative message timestamps, and plain-English auth/network error translations (`src/utils/errorMessages.js`) replacing raw Firebase error codes.
- **Error Prevention:** Native `<dialog>` confirmation modal (`ConfirmDialog.jsx`) before deleting a post, with initial keyboard focus placed on the safe `Cancel` button.
- **Help Users Recognize, Diagnose, and Recover from Errors:** Post-interaction inline validation (`onBlur` and `onSubmit`, clearing on `input`), form data preserved on server/network errors, and an `OfflineBanner` with a `Retry` button.

### 4.4 Accessibility (WCAG 2.1 Level AA)
- **Contrast (`>= 4.5:1`):** Monochrome `#0A0A0A` primary text and `#5C5C5C` secondary text on `#FFFFFF` / `#F5F5F5` surfaces; status pills use high-contrast text-on-tint pairings.
- **Never Colour Alone (WCAG 1.4.1):** Every `StatusBadge` combines a coloured indicator dot, a `lucide-react` icon, and a visible text label (`Lost`, `Found`, `Claimed`, `Returned`).
- **Keyboard & Screen Reader Support:** Skip-to-content link, `3px` `:focus-visible` rings, semantic `<header>`, `<nav>`, `<main>`, `<article>`, and `<dl>` landmarks, explicit `<label for>` associations, `alt` text on all item photos, and `prefers-reduced-motion` support.

### 4.5 Privacy by Design (Ghana's Data Protection Act, 2012 — Act 843)
- Registration displays an explicit privacy notice explaining that email and contact details are never shared.
- `getFirstName()` strips surnames and emails so only first names appear on item cards, item details, and chats.
- Firestore security rules lock `users/{uid}` to `request.auth.uid == uid` only (`allow list: if false`).

---

## 5. Visual & Interaction Design System

The application uses a **minimal, monochrome editorial theme** defined centrally in `src/styles/tokens.css`, `src/styles/global.css`, `src/styles/components.css`, and `src/styles/pages.css`:

- **Colour Palette:** Soft grey canvas (`#F5F5F5`), crisp white surfaces (`#FFFFFF`), `#0A0A0A` monochrome primary accent, hairline `#E6E6E6` borders, `#EDEDED` dividers. Colour is reserved strictly for semantic status indicators (`Lost`, `Found`, `Claimed`, `Returned`) and toast status icons.
- **Typography:** `Inter` (loaded via Google Fonts) with bold, tightly tracked display headlines (`H1`: `32px–52px`, weight `800`, `-0.04em` tracking) and uppercase `12px` eyebrow labels (`0.12em` tracking).
- **Geometry & Elevation:** `24px–28px` card radii, `14px` control/tile radii, `999px` pill badges/chips/nav, and diffuse `0 20px 60px rgba(0,0,0,0.06)` card shadows with subtle `2px` hover lift.

### Screen Inventory
1. **Login / Register (`/auth`):** Centred `520px` card with logo, eyebrow, title, tab switcher, show/hide password toggle, and Ghana Act 843 privacy notice.
2. **Home (`/`):** Editorial hero, 3-column `StatCard` (`Items reported`, `Active posts`, `Returned`), `ActionCard` rows (`I lost something`, `I found something`), `HighlightCard` (`Latest found item`), category chips, and recent reports.
3. **Report Lost (`/report/lost`) & Report Found (`/report/found`):** 8-category icon grid, title, description, required `Location` dropdown + optional `Specific place` (`0/60`), date picker, and photo uploader.
4. **Browse (`/browse`):** Type filter chips (`All`, `Lost`, `Found`), uniform `52px` single-row filter bar on desktop (keyword search matching title/description/location/`locationDetail`, Category, Location, Date) + `"Clear filters"`, and a responsive 2-column (mobile) / 3-column (desktop) card grid.
5. **Item Detail (`/items/:itemId`):** Full photo, `StatusBadge`, formatted location (`Location · Detail`), date, category, poster first name, and either `"Message <Name>"` (viewer) or status selector + Edit + Delete (owner).
6. **Edit Post (`/items/:itemId/edit`):** Prefilled form preserving existing photo and `locationDetail`.
7. **My Posts (`/my-posts`):** Personal posting `StatCard` plus owner cards with inline status dropdown, Edit button, and Delete confirmation dialog.
8. **Messages (`/messages`) & Chat (`/messages/:convId`):** Real-time inbox list and 1:1 chat thread with black sent bubbles, `#F0F0F0` received bubbles, circular send button, and item + formatted location header.

---

## 6. System Architecture & Technical Implementation

### 6.1 Data Model (Cloud Firestore)
- `users/{uid}`: `{ displayName, email, createdAt }`
- `items/{itemId}`: `{ type, title, description, category, location, locationDetail, date, imageUrl, status, ownerUid, ownerName, createdAt }`
- `conversations/{convId}`: `{ itemId, itemTitle, participants: [uid1, uid2], participantNames, lastMessage, updatedAt }`
  - Deterministic ID: `${itemId}_${[uid1, uid2].sort().join('_')}` prevents duplicate threads.
- `conversations/{convId}/messages/{msgId}`: `{ senderUid, text, createdAt }`

### 6.2 Resilient Image Upload (`uploadImage(file)`)
Implemented in `src/services/storageService.js`, `uploadImage(file)` validates image MIME types and a `5MB` ceiling, attempts Firebase Storage upload first, and automatically falls back to client-side `<canvas>` JPEG compression (max `800px` wide, `0.7` quality, strictly `< 300KB` base64 data URL) stored in Firestore when Storage is unavailable.

### 6.3 Security Rules (`firestore.rules` & `storage.rules`)
- Only authenticated users can read items; users can only create items with their own `ownerUid` and update/delete items they own.
- `locationDetail` is validated as an optional string of at most `60` characters.
- Conversations and messages are readable and writable strictly by users listed in `participants`.
- Storage rules restrict writes to signed-in owners, `image/*` MIME types, and `<= 5MB`.

---

## 7. Testing & Verification

The application was verified end-to-end in headless Google Chrome against local Firebase Auth & Firestore emulators at both **mobile (`390×844`)** and **desktop (`1440×900`)** viewports, as well as a live smoke check on the production Vercel deployment:
- **Responsive & Visual Checks:** Confirmed zero horizontal overflow across all screens, uniform `52px` filter controls aligned in one row on desktop and stacked on mobile, clean header without status/role clutter, and `#F5F5F5` / `#0A0A0A` tokens applied consistently.
- **Functional Flows Verified:**
  1. Registration (with Act 843 privacy notice) -> inline validation -> Report Lost (without `locationDetail`) -> visible in My Posts.
  2. Report Found with photo (verified `<300KB` base64 JPEG fallback) and `locationDetail` (`Academic block · A2`) -> visible in Browse.
  3. Browse filtering (type chips, `"A2"` keyword search, category, location, `"Clear filters"`) -> Item Detail -> 2-account real-time messaging with location shown in chat header.
  4. Edit post (prefilled `location` + `locationDetail`), status update to `Returned`, `<dialog>` delete confirmation, and `Seed 8 Sample Items`.
- **Build & Production Check:** `npm run build` passed (`vite build`), and the live Vercel URL (`https://campus-lost-and-found-theta-cyan.vercel.app/auth`) rendered cleanly with zero console or page errors.

---

## 8. Limitations & Future Work

- **Push / Email Notifications:** Adding Firebase Cloud Messaging (FCM) or email alerts when a new chat message arrives would further reduce response times.
- **Campus Map Integration:** Plotting the 9 campus locations on an interactive campus map could aid new students unfamiliar with building names.
- **Moderation & Abuse Reporting:** Adding a "Report post" flag for campus security administrators in a future phase.
