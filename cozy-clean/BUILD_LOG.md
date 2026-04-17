# Cozy — Build Log

---

## Phase 1 — Foundation
**Status:** Complete

### Project Setup
- Initialized React Native + Expo SDK 55 project (TypeScript, managed workflow)
- Configured Expo Router v3 (file-based routing) as the navigation system
- Set up `app.json` with iOS-only target, bundle ID `com.cozy.app`, scheme `cozy`
- Configured `babel.config.js` with Reanimated and Expo Router plugins

### Dependencies Installed
| Package | Purpose |
|---|---|
| expo-router | File-based navigation |
| zustand | Global state management |
| @supabase/supabase-js | Backend (auth, DB, storage, realtime) |
| react-hook-form + zod | Form handling + validation |
| react-native-reanimated | Animations |
| react-native-gesture-handler | Gestures |
| @gorhom/bottom-sheet | Filter/action bottom sheets |
| expo-image | Performant image loading with caching |
| expo-image-picker | Camera roll access for listing photos |
| expo-location | Location services |
| expo-haptics | Haptic feedback |
| expo-linear-gradient | Gradient overlays |
| @expo/vector-icons | Ionicons icon set |
| react-native-maps | Map view on listing detail |
| react-native-reanimated-carousel | Image carousel on listing detail |
| @react-native-async-storage/async-storage | Persistent auth session storage |

### Design System (`lib/constants.ts`)
- Full color palette — primary coral `#FF5A5F`, background, surface, border, text hierarchy, status colors
- Spacing scale (4px base: xs → 3xl)
- Border radius scale (sm → full)
- Typography presets (display, h1–h3, body, caption, label)
- iOS shadow presets (subtle, card, strong)
- Amenity metadata map — icon + label for all 16 amenity types
- Floor plan and roommate gender label maps

### TypeScript Interfaces (`types/index.ts`)
- `User` — profile fields, role, preferences
- `HousingPreferences` — budget, dates, gender, amenities, location
- `Listing` — full listing schema (unit info, pricing, location, amenities, complex info, roommate info)
- `SavedListing`, `Conversation`, `Message`
- `FilterState`, `CreateListingData`
- Enums: `UserRole`, `FloorPlan`, `AmenityKey`, `RoommateGender`, `ListingStatus`

### Supabase Client (`lib/supabase.ts`)
- Auth helpers: signUp, signIn, signOut, getSession
- Profile helpers: getProfile, createProfile, updateProfile
- Listings helpers: getListings (with filters), getListing, getMyListings, createListing, updateListing
- Saved listings helpers: getSavedListings, saveListing, unsaveListing
- Messaging helpers: getConversations, getMessages, sendMessage, getOrCreateConversation
- Storage helper: uploadListingImage (Supabase Storage, `listing-images` bucket)

### Utilities (`lib/utils.ts`)
- `formatPrice` / `formatPricePerMonth`
- `formatShortDate` / `formatFullDate` / `formatAvailability`
- `formatRelativeTime` (e.g. "2h ago")
- `truncate`, `capitalize`, `getInitials`, `generateFilename`, `hasOverlap`

### State Management (Zustand stores)
- `authStore` — user, session, loading state, init (reads persisted session on launch), logout
- `listingsStore` — listings feed, filter state, saved IDs, client-side filter logic, optimistic save/unsave toggle
- `messagesStore` — conversations, messages by conversation ID, optimistic send, Supabase realtime subscription

### App Shell
- Root `_layout.tsx` — auth gate, routes to `(auth)` or `(tabs)` based on session + onboarding state, Supabase auth listener
- `(auth)/_layout.tsx` — auth stack navigator
- `(tabs)/_layout.tsx` — bottom tab bar (Explore, Saved, Messages, Profile) with custom icon + label component, safe area aware
- Stub screens for all 4 tabs + listing detail + create listing so the app runs end-to-end

---

## Phase 2 — Auth & Onboarding
**Status:** Complete

### Welcome Screen
- Full-bleed hero apartment photo with gradient overlay
- Floating bottom sheet with logo, tagline, "Get started" and "Log in" CTAs
- Terms of service notice

### Login Screen
- Email + password form with real-time zod validation
- Server error banner for invalid credentials
- Forgot password link
- Supabase `signInWithPassword` integration
- Routes to main tabs on success, onboarding if profile incomplete

### Signup Screen
- First name, last name, email, phone (optional), password, confirm password
- Inline field errors, password visibility toggle
- Supabase `signUp` integration with name passed as user metadata
- Routes to role selection on completion

### Role Selection (Onboarding Step 1)
- Progress bar (50% filled)
- Two large tappable cards: "Looking for a place" (Searcher) vs "I have a place to sublease" (Leaser)
- Selected card highlights with coral border + coral checkmark
- Creates profile row in Supabase `profiles` table on continue
- Searchers route to preferences quiz; Leasers route directly to main app

### Housing Preferences Quiz (Onboarding Step 2 — Searchers only)
- Progress bar (100% filled)
- 5-step horizontal pager wizard with back navigation and step counter
- **Step 1 — Budget:** Visual budget display, quick-select chips ($500 → $3k)
- **Step 2 — Duration:** Chip selector (1 mo → 6 mo+)
- **Step 3 — Location:** Location input with quick-select city chips (Austin, NYC, LA, Chicago, Boston, Seattle)
- **Step 4 — Roommates:** Gender preference chips + roommate count chips
- **Step 5 — Amenities:** Tile grid for unit amenities (WiFi, A/C, Parking, Furnished, etc.) + complex amenities (Gym, Pool, Elevator, etc.)
- Saves to Supabase `housing_preferences` table via upsert
- "Skip for now" option on final step

### Shared UI Components
- **Button** — primary, secondary, ghost, destructive variants; sm/md/lg sizes; loading spinner; optional icon (left or right)
- **Input** — label, error, hint, left/right icon, password toggle, focus border state
- **Avatar** — image (expo-image) with name-initials fallback, any size
- **Badge** — primary, success, warning, error, neutral variants
- **Tag** — selectable pill chip (used throughout onboarding and filters)
- **Divider** — configurable vertical margin

---

---

## Phase 3 — Browse Feed & Listing Detail
**Status:** Complete

### Tab Bar
- Updated all 4 tab labels to final names: **Listings**, **Saved**, **Messaging**, **Account**
- Tab icons updated: home (Listings), bookmark (Saved), chatbubble (Messaging), person (Account)

### Mock Data (`lib/mockData.ts`)
- 6 realistic sublease listings across Austin TX, New York NY, and Los Angeles CA
- Each listing has full data: images (Unsplash), descriptions, amenities, roommate info, lister profiles
- Used as the live data source until Supabase is connected — listings store falls back automatically

### Listings Feed (`app/(tabs)/index.tsx`)
- Header with "cozy" wordmark and user avatar
- Search bar — filters listings live by building name, city, title, address
- Filter button — highlights in black when active filters are applied
- Active filter chips row — shows applied filters with a "Clear all" chip
- Result count label ("X subleases available")
- FlatList of ListingCards with pull-to-refresh
- Empty state with icon, message, and "Clear filters" button
- Full filter modal (pageSheet presentation):
  - Floor plan chips (Studio → 4BD+)
  - Max price chips ($1k → $5k)
  - Amenity chips (WiFi, A/C, Parking, Gym, Pool, Furnished, Pets, Laundry)
  - "Show X listings" apply button with live count

### ListingCard (`components/listing/ListingCard.tsx`)
- Full-width card with 210px image, card shadow, border radius 16
- Bookmark button (white circle, top-right of image) — fills coral if saved, prompts sign-in for guests
- Floor plan badge overlay (bottom-left of image)
- Price + City/State row
- Building name
- Availability date range
- Top 4 amenity icons with labels

### Listing Detail (`app/listing/[id].tsx`)
- Horizontal swipeable image carousel with page indicator ("1 / 3")
- Floating overlay buttons: close (X), bookmark, message — appear over the image
- **Section 1 — Header:** building name, floor/unit info, price, availability range
- **Section 2 — About:** description with "Show more / Show less" toggle at 4 lines
- **Section 3 — Unit amenities:** full icon + label grid of everything the unit includes
- **Section 4 — About the complex:** complex name, description, scrollable amenity chips in coral
- **Section 5 — Roommates:** 3-stat card (current roommates, gender, total occupants) + description
- **Section 6 — Location:** address text + tappable map placeholder that opens Apple Maps
- **Section 7 — About the lister:** avatar, name, member year, university, bio
- Sticky bottom bar: price + "Message lister" button
- Guest users get an Alert prompting sign-in when tapping bookmark or message

### Guest Mode (added in Phase 2.5)
- "Continue as guest" underlined link on welcome screen
- `isGuest` flag in auth store bypasses all Supabase auth
- Saved, Messaging, Account tabs show a sign-in prompt with icon + message + CTA buttons
- Browse and listing detail fully accessible to guests

---

*Next: Phase 4 — Saved Listings & Messaging*
