# Cozy — Sublease Marketplace App
## Full Product Specification for Codex

---

## 1. PROJECT OVERVIEW

**App Name:** Cozy
**Platform:** iOS (App Store), built with React Native + Expo
**Purpose:** A marketplace for college students and young adults to find and post apartment subleases. Think Airbnb but for subleases — clean, friendly, swipeable.
**Two user roles:**
- **Searcher** — browsing for a sublease
- **Leaser** — has an apartment to sublease out

---

## 2. TECH STACK

| Layer | Technology |
|---|---|
| Framework | React Native + Expo SDK 51 (managed workflow) |
| Language | TypeScript (strict mode) |
| Navigation | Expo Router v3 (file-based routing) |
| State Management | Zustand |
| Backend / Auth | Supabase (Postgres + Auth + Storage + Realtime) |
| Maps | react-native-maps |
| Image Carousel | react-native-reanimated-carousel |
| Animations | react-native-reanimated 3 |
| Gestures | react-native-gesture-handler |
| Forms | react-hook-form + zod |
| Icons | @expo/vector-icons (Ionicons + Feather) |
| Date Picker | @react-native-community/datetimepicker |
| Image Picker | expo-image-picker |
| Location | expo-location |
| Notifications | expo-notifications |
| Linting | ESLint + Prettier |

---

## 3. DESIGN SYSTEM (Airbnb-inspired)

### Color Palette
```
Primary (Coral):      #FF5A5F
Primary Dark:         #E0484D
Primary Light:        #FF8589
Background:           #FFFFFF
Surface:              #F7F7F7
Border:               #EBEBEB
Text Primary:         #222222
Text Secondary:       #717171
Text Tertiary:        #B0B0B0
Success:              #008A05
Warning:              #FFB400
Error:                #C13515
Overlay:              rgba(0,0,0,0.5)
```

### Typography
Use **SF Pro** (default iOS system font via fontFamily: undefined on iOS).

```
Display:    34px, fontWeight: '700'
H1:         28px, fontWeight: '700'
H2:         22px, fontWeight: '600'
H3:         18px, fontWeight: '600'
Body:       16px, fontWeight: '400'
Body Small: 14px, fontWeight: '400'
Caption:    12px, fontWeight: '400'
Label:      13px, fontWeight: '500', letterSpacing: 0.5
```

### Spacing Scale (4px base)
```
xs:  4px
sm:  8px
md:  16px
lg:  24px
xl:  32px
2xl: 48px
3xl: 64px
```

### Border Radius
```
sm:   8px
md:   12px
lg:   16px
xl:   24px
full: 999px
```

### Shadows (iOS)
```
card: {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.08,
  shadowRadius: 8,
  elevation: 3
}
subtle: {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 4,
  elevation: 1
}
```

### Component Specs
- **Buttons:** 52px height, borderRadius: full, fontWeight: '600', 16px font
  - Primary: background #FF5A5F, text white
  - Secondary: background white, border 1.5px #222222, text #222222
  - Ghost: no background, no border, text #FF5A5F
- **Inputs:** 52px height, borderRadius: md (12px), border 1.5px #EBEBEB, 16px font, focused border #222222
- **Cards:** borderRadius: lg (16px), white background, card shadow, overflow hidden
- **Tab Bar:** white background, top border 1px #EBEBEB, height 83px (includes safe area), icons 24px

---

## 4. FILE STRUCTURE

```
cozy/
├── app/
│   ├── _layout.tsx                  # Root layout, auth gate
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── welcome.tsx              # Splash / welcome screen
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── onboarding/
│   │       ├── role.tsx             # Leaser or Searcher?
│   │       └── preferences.tsx      # Housing preferences quiz (Searchers only)
│   ├── (tabs)/
│   │   ├── _layout.tsx              # Bottom tab navigator
│   │   ├── index.tsx                # Home/Browse feed
│   │   ├── saved.tsx                # Saved listings
│   │   ├── messages/
│   │   │   ├── index.tsx            # Conversation list
│   │   │   └── [id].tsx             # Individual conversation
│   │   └── profile/
│   │       ├── index.tsx            # Profile (role-aware)
│   │       └── edit.tsx             # Edit profile
│   └── listing/
│       ├── [id].tsx                 # Listing detail page
│       └── create.tsx               # Create/edit listing (Leasers only)
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Avatar.tsx
│   │   ├── Divider.tsx
│   │   ├── Tag.tsx
│   │   └── BottomSheet.tsx
│   ├── listing/
│   │   ├── ListingCard.tsx          # Card shown in feed
│   │   ├── ListingCardSkeleton.tsx  # Loading skeleton
│   │   ├── ImageCarousel.tsx
│   │   ├── AmenityIcon.tsx
│   │   ├── FilterSheet.tsx          # Bottom sheet for filters
│   │   └── MapView.tsx
│   ├── onboarding/
│   │   ├── ProgressBar.tsx
│   │   └── PreferenceStep.tsx
│   └── messaging/
│       ├── MessageBubble.tsx
│       └── ConversationRow.tsx
├── store/
│   ├── authStore.ts                 # User session, role
│   ├── listingsStore.ts             # Browse + saved
│   └── messagesStore.ts
├── lib/
│   ├── supabase.ts                  # Supabase client
│   ├── constants.ts                 # Colors, spacing, etc.
│   └── utils.ts                     # Helpers (formatPrice, formatDate, etc.)
├── types/
│   └── index.ts                     # All TypeScript interfaces
├── hooks/
│   ├── useListings.ts
│   ├── useMessages.ts
│   └── useProfile.ts
└── assets/
    ├── images/
    └── fonts/
```

---

## 5. DATA MODELS (TypeScript Interfaces)

```typescript
// types/index.ts

export type UserRole = 'searcher' | 'leaser';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  role: UserRole;
  bio: string | null;
  phone: string | null;
  university: string | null;
  created_at: string;
  preferences?: HousingPreferences; // Searchers only
}

export interface HousingPreferences {
  user_id: string;
  budget_min: number;
  budget_max: number;
  move_in_date: string;         // ISO date
  duration_months: number;
  gender_preference: 'male' | 'female' | 'any';
  roommate_count_preference: 'solo' | 'one' | 'multiple' | 'any';
  amenity_preferences: AmenityKey[];
  location_preference: string;  // City/neighborhood text
}

export type FloorPlan = 'studio' | '1bd' | '2bd' | '3bd' | '4bd+';

export type AmenityKey =
  | 'wifi'
  | 'ac'
  | 'heating'
  | 'parking'
  | 'laundry_in_unit'
  | 'laundry_in_building'
  | 'dishwasher'
  | 'gym'
  | 'pool'
  | 'doorman'
  | 'elevator'
  | 'rooftop'
  | 'pets_allowed'
  | 'furnished'
  | 'balcony'
  | 'storage';

export interface Listing {
  id: string;
  leaser_id: string;
  leaser: User;

  // Basic info
  title: string;
  description: string;
  building_name: string;
  floor_plan: FloorPlan;
  floor_number: number | null;
  unit_number: string | null;

  // Media
  images: string[];             // Supabase Storage URLs

  // Pricing & availability
  price_per_month: number;
  available_from: string;       // ISO date
  available_until: string;      // ISO date

  // Location
  address: string;
  city: string;
  state: string;
  zip: string;
  latitude: number;
  longitude: number;

  // Housing info (apartment unit)
  housing_amenities: AmenityKey[];

  // Complex amenities
  complex_name: string;
  complex_description: string;
  complex_amenities: AmenityKey[];

  // Roommate info
  roommate_count: number;       // total people including subleasee
  current_roommates: number;    // existing roommates
  roommate_gender: 'all_male' | 'all_female' | 'mixed' | 'none';
  roommate_description: string;

  // Metadata
  status: 'active' | 'inactive' | 'rented';
  saved_count: number;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface SavedListing {
  id: string;
  user_id: string;
  listing_id: string;
  listing: Listing;
  saved_at: string;
}

export interface Conversation {
  id: string;
  listing_id: string;
  listing: Pick<Listing, 'id' | 'title' | 'images' | 'building_name'>;
  participant_ids: string[];
  participants: User[];
  last_message: Message | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  read: boolean;
  created_at: string;
}
```

---

## 6. SUPABASE SCHEMA

```sql
-- profiles (extends auth.users)
create table profiles (
  id uuid references auth.users primary key,
  name text not null,
  avatar_url text,
  role text not null check (role in ('searcher', 'leaser')),
  bio text,
  phone text,
  university text,
  created_at timestamptz default now()
);

-- housing_preferences
create table housing_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles unique,
  budget_min integer,
  budget_max integer,
  move_in_date date,
  duration_months integer,
  gender_preference text,
  roommate_count_preference text,
  amenity_preferences text[],
  location_preference text,
  updated_at timestamptz default now()
);

-- listings
create table listings (
  id uuid primary key default gen_random_uuid(),
  leaser_id uuid references profiles not null,
  title text not null,
  description text,
  building_name text not null,
  floor_plan text not null,
  floor_number integer,
  unit_number text,
  images text[] default '{}',
  price_per_month integer not null,
  available_from date not null,
  available_until date not null,
  address text not null,
  city text not null,
  state text not null,
  zip text not null,
  latitude float8 not null,
  longitude float8 not null,
  housing_amenities text[] default '{}',
  complex_name text,
  complex_description text,
  complex_amenities text[] default '{}',
  roommate_count integer default 1,
  current_roommates integer default 0,
  roommate_gender text,
  roommate_description text,
  status text default 'active' check (status in ('active','inactive','rented')),
  saved_count integer default 0,
  view_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- saved_listings
create table saved_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles not null,
  listing_id uuid references listings not null,
  saved_at timestamptz default now(),
  unique(user_id, listing_id)
);

-- conversations
create table conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings not null,
  participant_ids uuid[] not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- messages
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations not null,
  sender_id uuid references profiles not null,
  content text not null,
  read boolean default false,
  created_at timestamptz default now()
);
```

---

## 7. NAVIGATION ARCHITECTURE

```
Root (_layout.tsx)
├── (auth) stack — shown when user is NOT logged in
│   ├── welcome         /welcome
│   ├── login           /login
│   ├── signup          /signup
│   └── onboarding/
│       ├── role        /onboarding/role
│       └── preferences /onboarding/preferences
└── (tabs) — shown when user IS logged in
    ├── index (Browse)    /
    ├── saved             /saved
    ├── messages/
    │   ├── index         /messages
    │   └── [id]          /messages/:id
    └── profile/
        ├── index         /profile
        └── edit          /profile/edit

Modals (pushed over tabs):
├── listing/[id]          /listing/:id
└── listing/create        /listing/create
```

---

## 8. SCREEN SPECIFICATIONS

---

### 8.1 WELCOME SCREEN (`/welcome`)

**Layout:** Full-screen, no status bar customization needed beyond dark content.

**Structure:**
```
[Full-bleed background image — beautiful apartment photo]
[Semi-transparent dark gradient overlay from bottom 60%]

[Bottom sheet floating card — white, top-left/right borderRadius 32px]
  Logo: "cozy" wordmark — SF Pro Display, 34px, fontWeight 800, color #FF5A5F
  Tagline: "Find your next home away from home." — 18px, #222222, centered
  [Spacer 24px]
  [Button: "Get started" — Primary, full width]
  [Spacer 12px]
  [Button: "Log in" — Secondary, full width]
  [Spacer 8px]
  [Text: "By continuing you agree to our Terms & Privacy Policy" — 12px, #717171, centered]
```

---

### 8.2 SIGNUP SCREEN (`/signup`)

**Header:** Back arrow (top left), "Create account" title center, 17px fontWeight 600

**Form (scrollable):**
```
[Section: "Your name"]
  First name input
  Last name input

[Section: "Contact"]
  Email input (keyboardType: email-address)
  Phone input (keyboardType: phone-pad) — optional label

[Section: "Password"]
  Password input (secureTextEntry)
  Confirm password input

[CTA Button: "Continue" — Primary, full width, bottom of scroll]
```
Validation via zod. Inline errors below each field in #C13515.

---

### 8.3 LOGIN SCREEN (`/login`)

```
Logo wordmark top center
"Welcome back" — H1
[Email input]
[Password input]
[Forgot password? — Ghost button, right-aligned]
[Spacer]
[Button: "Log in" — Primary, full width]
[Divider: "or"]
[Button: "Continue with Apple" — Secondary, full width, Apple icon]
[Spacer]
["Don't have an account? Sign up" — centered, "Sign up" in #FF5A5F]
```

---

### 8.4 ONBOARDING: ROLE SELECTION (`/onboarding/role`)

No back button. Progress bar: 1/2 steps (shown as thin coral line, 50% filled).

```
"I am..." — H1, top
[Spacer 32px]
[Card Option — large tappable card]:
  Icon: 🔍 (large, 48px)
  Title: "Looking for a place"  — H2
  Subtitle: "Browse subleases from other students" — Body, #717171
  [Selected state: coral border 2px, coral checkmark top-right]

[Card Option]:
  Icon: 🏠
  Title: "I have a place to sublease"
  Subtitle: "Post your lease and find a subleasee"

[CTA: "Continue" — Primary, disabled until selection, full width, bottom]
```

---

### 8.5 ONBOARDING: HOUSING PREFERENCES (`/onboarding/preferences`)

**Only shown to Searchers.** Progress bar: 2/2 (100%).

This is a multi-step wizard within the screen. Use a horizontal scroll/slide animation between steps. Show step counter "Step X of 5" in caption text.

**Step 1 — Budget**
```
"What's your budget?" — H1
"Per month" — Body, #717171
[Range Slider — min $0, max $5000, step $50]
["$XXX – $XXX/mo" — H2, coral, centered, updates live]
```

**Step 2 — Dates**
```
"When do you need it?" — H1
["Move-in date" — Date picker row]
["Move-out / duration" — Date picker row OR duration selector]
  Duration options: 1 mo / 2 mo / 3 mo / 4 mo / 5 mo / 6 mo / longer
  Show as horizontal scrollable chips
```

**Step 3 — Location**
```
"Where are you looking?" — H1
[Search input with location pin icon — autocomplete via Google Places or just free text]
[OR "Use my current location" row]
```

**Step 4 — Roommates**
```
"Roommate preference?" — H1

Gender:
[Chip group — single select]
  "Any" | "Female only" | "Male only"

How many roommates:
[Chip group — single select]
  "Just me" | "1 roommate" | "2 roommates" | "Doesn't matter"
```

**Step 5 — Amenities**
```
"Must-haves?" — H1
"Select all that apply" — Body, #717171
[Grid — 3 columns, tappable amenity tiles]
  Each tile: icon + label, 80px height
  Selected: coral background, white text/icon
  Unselected: #F7F7F7, #484848 text
```

Amenity options: WiFi, A/C, Parking, Gym, Pool, Pets OK, Furnished, Laundry, Balcony, Dishwasher

**Final:**
```
[Button: "Find my place" — Primary]
[Button: "Skip for now" — Ghost, below]
```

---

### 8.6 HOME / BROWSE FEED (`/` — Tab 1)

**Header (not in tab bar, custom):**
```
[SafeAreaView top]
[Row — horizontal padding 16px]:
  Left: "cozy" wordmark — 22px, fontWeight 800, #FF5A5F
  Right: [Avatar — 36px circle, tappable → profile]

[Search bar row — 16px horizontal margin, 12px vertical margin]:
  [Search input — 52px height, borderRadius full, bg #F7F7F7,
   left icon: magnifying glass #717171, placeholder: "Search by building or city..."]
  [Filter button — 52px × 52px, borderRadius full, bg white, border 1px #EBEBEB,
   icon: sliders, marginLeft 12px]
```

**Filter Sheet (bottom sheet — slides up when filter tapped):**
```
Drag handle (top center)
"Filters" — H2
[Close X — top right]

Price range: range slider
Available dates: from / to date pickers
Floor plan: chip group (Studio / 1BD / 2BD / 3BD / 4BD+)
Amenities: same grid as onboarding step 5
Roommate gender: chip group

Bottom bar:
  [Ghost: "Clear all"] [Primary: "Show X listings"]
```

**Listings Feed (FlatList, vertical scroll):**

Each **ListingCard** component:
```
[Card — white, borderRadius 16, card shadow, mx 16, mb 16]:

  [Image — full width, 220px height, borderRadius top 16]:
    [Top-right: Bookmark icon button — 36px, white bg circle,
     filled coral if saved, outline if not]

  [Content — padding 12px]:
    [Row]:
      [Left]:
        "$X,XXX/mo" — 18px, fontWeight 700, #222222
        "Building Name" — 14px, #717171, mt 2
      [Right]:
        "City, State" — 14px, #717171

    [Row — mt 8]:
      [Floor plan badge — coral bg, white text, 12px, borderRadius full, px 8, py 3]
      [Spacer]
      [Available date — "Available Apr 1" — 13px, #717171]

    [Amenity icons row — mt 8, gap 12]:
      Show top 4 amenities as small icon + text pairs
      (e.g. wifi icon + "WiFi", ac icon + "A/C")
      Overflow: "+3 more" in #717171
```

**Empty state:** Illustration + "No listings found. Try adjusting your filters."

**Loading state:** 3 ListingCardSkeleton components (animated shimmer using Reanimated)

---

### 8.7 LISTING DETAIL (`/listing/:id`)

This is a modal screen that slides up. No bottom tab bar.

**Navigation bar (transparent, overlaid on image):**
```
[Back/close button — top left, white circle bg, 36px, X icon]
[Right side — row of 2 buttons, each white circle bg]:
  [Bookmark icon — filled coral if saved, outline if not]
  [Message icon — chat bubble]
```

**Content (ScrollView):**

**Section 1 — Image Carousel:**
```
[Full-width image carousel — 300px height]
  Swipeable between all listing images
  [Bottom overlay: "1 / 4" indicator — small, white, bottom-right]
```

**Section 2 — Header Info (padding 20px):**
```
"Building Name" — H1 (28px, fontWeight 700)
"Studio • Floor 3 • Unit 3B" — Body, #717171, mt 4
[Row — mt 12]:
  "$2,400/mo" — H1, coral
  [Spacer]
  ["Available Apr 1 – Jul 31" — 14px, #717171]
[Divider — mt 16]
```

**Section 3 — About this place (padding 20px):**
```
"About this place" — H2
[Description text — Body, #484848, lineHeight 24, mt 8]
[Show more / Show less toggle at 3 lines]
```

**Section 4 — Apartment amenities (padding 20px):**
```
"What this place offers" — H2
[Grid — 2 columns, each row: icon + label]:
  All housing_amenities listed
  e.g. ✓ WiFi  ✓ Air conditioning  ✓ Parking
```

**[Divider]**

**Section 5 — About the complex (padding 20px):**
```
"About [Complex Name]" — H2
[Complex description — Body]
[Horizontal scrollable list of complex amenity tags]:
  Each: small white card with icon + text, border #EBEBEB, borderRadius md
```

**[Divider]**

**Section 6 — Roommate info (padding 20px):**
```
"Your future roommates" — H2
[Row of info cards — horizontal scroll]:
  Card: "2 roommates" with people icon
  Card: "Mixed gender" with gender icon
[Roommate description text — Body, mt 12]
```

**[Divider]**

**Section 7 — Location (padding 20px):**
```
"Where you'll be" — H2
"123 Main St, Austin, TX 78705" — Body, #717171, mt 4
[MapView — full width, 200px height, borderRadius 16, mt 12]:
  Single marker at listing coordinates
  Static (not interactive) — tap opens Apple Maps
```

**[Divider]**

**Section 8 — About the lister (padding 20px):**
```
[Row]:
  [Avatar — 56px]
  [Column]:
    "Hosted by Maya" — H3
    "Member since 2024" — Caption, #717171
[Bio text if available]
```

**Sticky Bottom Bar (above safe area):**
```
[White bar, top shadow]:
  [Row — padding 16px, align center]:
    "$2,400/mo" — H2, fontWeight 700
    [Spacer]
    [Button: "Message lister" — Primary, width 180]
```

---

### 8.8 SAVED LISTINGS (`/saved` — Tab 2)

**Header:** "Saved" — H1, 28px, fontWeight 700, top padding 16px, left 20px

**Content:**
- If empty: centered illustration + "No saved listings yet.\nStart exploring to save your favorites." + [Primary button: "Explore listings"]
- If populated: same FlatList of ListingCards as browse feed, but with remove-from-saved on bookmark tap (show confirmation snackbar: "Removed from saved")

---

### 8.9 MESSAGES LIST (`/messages` — Tab 3)

**Header:** "Messages" — H1

**ConversationRow component:**
```
[Row — padding 16px, border-bottom 1px #EBEBEB]:
  [Listing thumbnail — 56px × 56px, borderRadius 8]
  [Column — flex 1, ml 12]:
    [Row — align center]:
      "Building Name" — 15px, fontWeight 600, #222222
      [Spacer]
      "2h ago" — 12px, #B0B0B0
    "Other person's name" — 14px, #717171, mt 2
    "Last message preview..." — 14px, #B0B0B0, mt 1, numberOfLines 1
  [Unread badge — 18px circle, coral bg, white text, 12px font — visible if unread]
```

Empty state: "No messages yet.\nMessage a lister to get started."

---

### 8.10 CONVERSATION DETAIL (`/messages/:id`)

**Navigation bar:** Back arrow, listing building name (title, 17px 600), lister avatar (right)

**Messages (FlatList, inverted):**

MessageBubble component:
- **Sent (current user):** right-aligned, coral background (#FF5A5F), white text, borderRadius 18 with bottom-right 4px
- **Received:** left-aligned, #F1F1F1 background, #222222 text, borderRadius 18 with bottom-left 4px
- Timestamp: 11px, #B0B0B0, below bubble, right-aligned for sent, left for received

**Listing preview banner (top, below nav):**
```
[Tappable row — bg #F7F7F7, padding 12px, borderBottom 1px #EBEBEB]:
  [Thumbnail 48px]
  [Column]:
    "Building Name" — 14px, fontWeight 600
    "$2,400/mo · Available Apr 1" — 13px, #717171
  [Chevron right]
```

**Input bar (keyboard-aware, above safe area):**
```
[Row — bg white, borderTop 1px #EBEBEB, padding 12px, align center]:
  [Text input — flex 1, bg #F7F7F7, borderRadius full, px 16, py 12, maxHeight 120]
  [Send button — 40px circle, coral bg, paper plane icon, ml 8]:
    Disabled (gray) when input empty
```

---

### 8.11 PROFILE — SEARCHER (`/profile`)

**Header area:**
```
[SafeAreaView, bg white]
[Top row — "Profile" H1 left, "Settings gear" right]

[Profile card — padding 20px]:
  [Row]:
    [Avatar — 72px circle]
    [Column — ml 16]:
      "Maya Johnson" — H2
      "University of Texas at Austin" — 14px, #717171
      [Edit profile button — small Secondary, mt 4]
```

**Sections:**

**My Preferences section:**
```
"My preferences" — H3, section header style
[Preference rows]:
  Budget: "$1,200 – $1,800/mo"
  Move-in: "April 1, 2025"
  Duration: "3 months"
  Looking in: "Austin, TX"
  Roommates: "Female only"
  Must-haves: [Chip tags: WiFi, A/C, Gym]
[Edit preferences button — Ghost, right-aligned]
```

**Account section:**
```
[Row: Notifications toggle]
[Row: "Help & Support" → chevron]
[Row: "Terms of Service" → chevron]
[Row: "Privacy Policy" → chevron]
[Row: "Log out" → red text, no chevron]
```

---

### 8.12 PROFILE — LEASER (`/profile`)

Same header card as above, but **different sections:**

**My Listings section (LEASER ONLY):**
```
[Row — align center, mt 24]:
  "My listings" — H2
  [Spacer]
  [+ New listing button — small Primary]

[If no listings]:
  [Dashed border card — borderRadius 16, padding 24, border 2px dashed #EBEBEB]:
    "Post your first listing" — H3, center
    "Help students find their next home" — Body, #717171, center
    [Button: "Create listing" — Primary, mt 16]

[If listings exist — vertical list of compact listing cards]:
  Each card:
    [Row — card style]:
      [Thumbnail 80px × 80px — borderRadius 12]
      [Column — flex 1, ml 12]:
        "Building Name" — 15px, fontWeight 600
        "$2,400/mo · Studio" — 14px, #717171
        [Status badge: "Active" green / "Inactive" gray / "Rented" coral]
      [More (...) button — opens action sheet: Edit / Mark as rented / Delete]
```

**Account section:** Same as Searcher

---

### 8.13 CREATE / EDIT LISTING (`/listing/create`)

Multi-step form. Progress bar at top. Steps:

**Step 1: Basic Info**
```
"Tell us about your place" — H1
Building name — text input
Unit number — text input (optional)
Floor number — text input, numeric
Floor plan — chip group (Studio/1BD/2BD/3BD/4BD+)
Description — multiline text input, 6 lines, 500 char max (counter shown)
```

**Step 2: Availability & Price**
```
"Availability" — H1
Available from — date picker
Available until — date picker
Monthly rent — currency input ($), prefix $ label inside input
```

**Step 3: Location**
```
"Where is it?" — H1
Address — text input (Google Places autocomplete or manual)
City, State, Zip — inputs
[Map preview — 180px, borderRadius 16, shows pin once address entered]
```

**Step 4: Unit Amenities**
```
"What does the unit include?" — H1
[Same amenity grid as onboarding — multi-select]
Unit-level: WiFi, A/C, Heating, Parking, Laundry in unit, Dishwasher,
            Furnished, Balcony, Pets allowed
```

**Step 5: Complex Amenities**
```
"What does the complex offer?" — H1
Complex name — text input
Complex description — multiline (optional)
[Amenity grid]:
  Gym, Pool, Doorman, Elevator, Rooftop, Lounge, Package room
```

**Step 6: Roommates**
```
"About your roommates" — H1
Total occupants (including subleasee) — number stepper
Current roommates — number stepper
Roommate gender — chip group (All male / All female / Mixed / No roommates)
Description — multiline input (optional, e.g. "We're grad students, pretty quiet...")
```

**Step 7: Photos**
```
"Add some photos" — H1
"Great photos get 3x more inquiries" — Body, #717171
[Photo grid — 2 columns]:
  First slot: large (2× width) — "Cover photo"
  Remaining: standard grid squares
  Each slot: dashed border card, + icon, tap to add from library
  Max 10 photos
  Reorderable (long press drag)
[Tip card — light coral bg]: "Tip: Include photos of the bedroom, bathroom,
  living area, and building exterior"
```

**Bottom bar:** [Back] [Continue] or [Publish listing] on final step

---

## 9. SHARED COMPONENTS

### AmenityIcon
```typescript
// Maps AmenityKey → icon name + label
const AMENITY_MAP: Record<AmenityKey, { icon: string; label: string }> = {
  wifi: { icon: 'wifi', label: 'WiFi' },
  ac: { icon: 'thermometer', label: 'A/C' },
  heating: { icon: 'flame', label: 'Heating' },
  parking: { icon: 'car', label: 'Parking' },
  laundry_in_unit: { icon: 'shirt', label: 'Laundry in unit' },
  laundry_in_building: { icon: 'shirt', label: 'Laundry' },
  dishwasher: { icon: 'water', label: 'Dishwasher' },
  gym: { icon: 'barbell', label: 'Gym' },
  pool: { icon: 'water', label: 'Pool' },
  doorman: { icon: 'person', label: 'Doorman' },
  elevator: { icon: 'arrow-up', label: 'Elevator' },
  rooftop: { icon: 'sunny', label: 'Rooftop' },
  pets_allowed: { icon: 'paw', label: 'Pets OK' },
  furnished: { icon: 'bed', label: 'Furnished' },
  balcony: { icon: 'business', label: 'Balcony' },
  storage: { icon: 'archive', label: 'Storage' },
}
```

### Button
```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'destructive'
  size: 'sm' | 'md' | 'lg'
  label: string
  onPress: () => void
  disabled?: boolean
  loading?: boolean
  icon?: string
  fullWidth?: boolean
}
```

### BottomSheet
Use `@gorhom/bottom-sheet` library. Configure snap points for half-screen and full-screen variants.

---

## 10. STATE MANAGEMENT (Zustand)

```typescript
// store/authStore.ts
interface AuthStore {
  user: User | null
  session: Session | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setSession: (session: Session | null) => void
  logout: () => Promise<void>
}

// store/listingsStore.ts
interface ListingsStore {
  listings: Listing[]
  savedIds: Set<string>
  filters: FilterState
  isLoading: boolean
  fetchListings: () => Promise<void>
  toggleSave: (listingId: string) => Promise<void>
  setFilters: (filters: Partial<FilterState>) => void
  clearFilters: () => void
}

interface FilterState {
  query: string
  priceMin: number | null
  priceMax: number | null
  floorPlan: FloorPlan | null
  availableFrom: string | null
  amenities: AmenityKey[]
  roommateGender: string | null
}
```

---

## 11. SUPABASE AUTH FLOW

1. User signs up → Supabase creates `auth.users` record
2. Supabase `auth` trigger creates matching `profiles` row
3. After signup, redirect to `/onboarding/role`
4. After role selection, if searcher → `/onboarding/preferences`, else → `/(tabs)/`
5. On login, check `profiles.role` and whether onboarding is complete, route accordingly
6. Use `supabase.auth.onAuthStateChange` in root `_layout.tsx` to gate navigation

---

## 12. REAL-TIME MESSAGING

Use Supabase Realtime:
```typescript
// In conversation screen, subscribe to new messages:
const channel = supabase
  .channel(`conversation:${conversationId}`)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'messages',
    filter: `conversation_id=eq.${conversationId}`
  }, (payload) => {
    // Append new message to list
  })
  .subscribe()
```

---

## 13. IMAGE STORAGE

Use Supabase Storage with bucket `listing-images`.

Storage path format: `{listingId}/{filename}`

Upload via `expo-image-picker`:
1. User picks image from library
2. Compress to max 1200px wide, JPEG quality 0.8
3. Upload to Supabase Storage
4. Store returned public URL in listing `images[]`

---

## 14. IOS-SPECIFIC REQUIREMENTS

- Use `SafeAreaView` from `react-native-safe-area-context` everywhere (not React Native's built-in)
- Respect keyboard avoiding on all form screens using `KeyboardAvoidingView` with behavior `padding`
- Tab bar: use `expo-router`'s Tabs with custom `tabBarStyle` to match design
- Haptic feedback on save/unsave: `expo-haptics` `impactAsync(ImpactFeedbackStyle.Light)`
- Status bar: light content on dark/image backgrounds, dark content on white
- `ScrollView` with `bounces={true}` (iOS default, keep it for native feel)
- `RefreshControl` on all feed screens
- All images via `expo-image` (not React Native's Image) for better caching/performance

---

## 15. CODEX BUILD INSTRUCTIONS

### Phase 1 — Foundation
1. Initialize: `npx create-expo-app@latest cozy --template blank-typescript`
2. Install all dependencies listed in tech stack
3. Set up Expo Router file structure
4. Create `lib/constants.ts` with full design system (colors, spacing, typography, shadows)
5. Create `lib/supabase.ts` with client setup
6. Create all TypeScript interfaces in `types/index.ts`
7. Create all Zustand stores (empty implementations)

### Phase 2 — Auth & Onboarding
8. Build Welcome screen
9. Build Login screen with Supabase auth
10. Build Signup screen with Supabase auth
11. Build Role selection screen
12. Build Preferences quiz (5-step wizard with animation)
13. Set up root `_layout.tsx` auth gate routing

### Phase 3 — Browse Feed & Listing Detail
14. Build `ListingCard` component
15. Build `ListingCardSkeleton` with shimmer animation
16. Build `FilterSheet` bottom sheet
17. Build Browse feed screen with FlatList + search + filters
18. Build all listing detail sections (scroll view)
19. Build `ImageCarousel` component
20. Build `MapView` component
21. Wire up Supabase queries for listings

### Phase 4 — Saved & Messaging
22. Build Saved screen
23. Build Conversation list screen
24. Build Conversation detail screen with real-time
25. Wire up Supabase realtime for messages

### Phase 5 — Profile & Listings Management
26. Build Searcher profile screen
27. Build Leaser profile screen (with My Listings)
28. Build Create Listing multi-step form
29. Build Edit Listing (reuse create form with prefilled data)
30. Wire up image upload to Supabase Storage

### Phase 6 — Polish
31. Add haptic feedback throughout
32. Add loading states and empty states everywhere
33. Add error handling and toast notifications
34. Audit all screens for SafeAreaView and keyboard handling
35. Add RefreshControl to all feed screens

---

## 16. SEED DATA

Create a `seed.ts` script that inserts:
- 2 leaser users + profiles
- 5-8 listings with realistic Austin/NYC/LA data
- Sample images (use Unsplash URLs for apartments)
- 1 searcher user with preferences
- 1 sample conversation + messages

---

*End of Spec — Cozy v1.0*
