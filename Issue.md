# Feature Specification: Interactive Birthday Card App with Admin Panel

## 1. Overview & Objective
Build an interactive, customizable Birthday Greeting Web Application using **React** and **Supabase**. 

The app allows admins to create and manage multiple personalized birthday greeting pages (e.g. `domain.com/hbd/sarah`) complete with photos, custom background music, countdown timers, animated text, and interactive animations (envelope opening & confetti).

---

## 2. Tech Stack & Libraries
- **Frontend Framework**: React (Vite)
- **State Management & Routing**: `react-router-dom`
- **Backend / Database**: Supabase Database & Supabase Storage
- **UI & Animations**: CSS / `framer-motion` / `canvas-confetti` / `lucide-react` (icons)

---

## 3. Database & Storage Architecture (Supabase)

### Table: `birthday_cards`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary Key (default: `gen_random_uuid()`) |
| `slug` | `text` | Unique URL path (e.g. `sarah-2026`) |
| `recipient_name` | `text` | Name of the birthday person |
| `birthday_date` | `timestamptz` | Target date/time for countdown |
| `headline` | `text` | Short greeting title |
| `message` | `text` | Main birthday wish text |
| `music_url` | `text` | Audio file URL / direct link |
| `created_at` | `timestamptz` | Default: `now()` |

### Table: `birthday_photos`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary Key |
| `card_id` | `uuid` | Foreign key -> `birthday_cards(id)` (ON DELETE CASCADE) |
| `photo_url` | `text` | Image URL from Supabase Storage |
| `caption` | `text` | Optional photo caption |
| `order_index` | `int` | Sequence order for gallery/slideshow |

### Supabase Storage
- Create a public bucket named `birthday-assets` for photo uploads.

---

## 4. Implementation Roadmap

### Phase 1: Routing & Architecture Setup
- Install required packages:
  - `react-router-dom`
  - `framer-motion` (for animations)
  - `canvas-confetti` (for confetti effects)
  - `lucide-react` (for icons)
- Configure routes in `src/App.jsx`:
  - `/:slug` -> `PublicBirthdayPage`
  - `/admin/login` -> `AdminLogin`
  - `/admin` -> `AdminDashboard` (Protected Route)
  - `/admin/cards/new` -> `CardEditor` (Protected Route)
  - `/admin/cards/:id/edit` -> `CardEditor` (Protected Route)

---

### Phase 2: Public Interactive Birthday Page (`/:slug`)

#### Step 2.1: Data Fetching
- Fetch card details from `birthday_cards` where `slug === params.slug`.
- Fetch corresponding photos from `birthday_photos` ordered by `order_index`.

#### Step 2.2: Interactive Sequence Flow
1. **Interactive Envelope Screen**:
   - Render an interactive envelope component.
   - User clicks or taps to "Open Envelope".
   - Trigger opening animation (`framer-motion`), launch confetti (`canvas-confetti`), and start background music.
2. **Background Music Player**:
   - Audio player with auto-play on envelope open.
   - Floating audio toggle button (Play / Pause / Mute).
3. **Countdown Timer**:
   - Display days, hours, minutes, and seconds remaining until `birthday_date`.
4. **Animated Messages**:
   - Display `headline` and `message` with fade-in or typing effect.
5. **Photo Slideshow / Gallery**:
   - Carousel or grid layout showcasing all uploaded photos with captions.

---

### Phase 3: Admin Panel Development (`/admin`)

#### Step 3.1: Authentication
- Setup Supabase Auth for admin login (`supabase.auth.signInWithPassword`).
- Protect `/admin` routes using an Auth Guard wrapper.

#### Step 3.2: Card Management (Dashboard)
- List all created birthday cards with their public URL slug link.
- Action buttons: Create New Card, Edit Card, Delete Card.

#### Step 3.3: Card & Photo Editor
- **Form Fields**:
  - Recipient Name
  - Custom URL Slug
  - Birthday Date & Time
  - Headline & Main Message
  - Background Music URL
- **Photo Uploader**:
  - File picker to upload images to Supabase Storage bucket `birthday-assets`.
  - Save uploaded image URLs to `birthday_photos` table.
  - Drag-and-drop or index sorting for photo order.

---

### Phase 4: Polish, Responsiveness & Verification
- Design with vibrant mobile-first CSS (glassmorphism, soft gradients, smooth transitions).
- Test envelope opening animations and music playback across mobile & desktop browsers.
- Verify full CRUD operations in Admin Panel.
