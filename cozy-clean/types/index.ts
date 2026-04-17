export type UserRole = 'searcher' | 'leaser';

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

export type RoommateGender = 'all_male' | 'all_female' | 'mixed' | 'none';

export type ListingStatus = 'active' | 'inactive' | 'rented';

export interface HousingPreferences {
  user_id: string;
  budget_min: number;
  budget_max: number;
  move_in_date?: string | null;
  duration_months?: number | null;
  gender_preference: 'male' | 'female' | 'any';
  roommate_count_preference: 'solo' | 'one' | 'multiple' | 'any';
  amenity_preferences: AmenityKey[];
  location_preference: string;
  sleep_style?: 'early' | 'flexible' | 'late' | null;
  cleanliness?: 'relaxed' | 'moderate' | 'very_clean' | null;
  guest_preference?: 'rare' | 'sometimes' | 'often' | null;
  noise_tolerance?: 'quiet' | 'moderate' | 'lively' | null;
  room_type_preference?: FloorPlan | 'private_room' | 'any' | null;
}

export interface RoommateCandidate {
  id: string;
  name: string;
  avatar_url: string | null;
  university?: string | null;
  bio?: string | null;
  major?: string | null;
  social_links?: {
    instagram?: string;
    linkedin?: string;
    tiktok?: string;
  };
  bookmarked_listing_ids?: string[];
  preferences: HousingPreferences;
}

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
  preferences?: HousingPreferences;
}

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
  images: string[];

  // Pricing & availability
  price_per_month: number;
  available_from: string;
  available_until: string;

  // Location
  address: string;
  city: string;
  state: string;
  zip: string;
  latitude: number;
  longitude: number;

  // Unit amenities
  housing_amenities: AmenityKey[];

  // Complex info
  complex_name: string;
  complex_description: string;
  complex_amenities: AmenityKey[];

  // Roommate info
  roommate_count: number;
  current_roommates: number;
  roommate_gender: RoommateGender;
  roommate_description: string;

  // Metadata
  status: ListingStatus;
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

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

export interface Conversation {
  id: string;
  listing_id: string;
  listing: Pick<Listing, 'id' | 'title' | 'images' | 'building_name' | 'price_per_month' | 'available_from'>;
  participant_ids: string[];
  participants: User[];
  last_message: Message | null;
  created_at: string;
  updated_at: string;
}

export interface FilterState {
  query: string;
  priceMin: number | null;
  priceMax: number | null;
  floorPlan: FloorPlan | null;
  availableFrom: string | null;
  amenities: AmenityKey[];
  roommateGender: RoommateGender | null;
}

export interface CreateListingData {
  title: string;
  description: string;
  building_name: string;
  floor_plan: FloorPlan;
  floor_number: number | null;
  unit_number: string | null;
  price_per_month: number;
  available_from: string;
  available_until: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  latitude: number;
  longitude: number;
  housing_amenities: AmenityKey[];
  complex_name: string;
  complex_description: string;
  complex_amenities: AmenityKey[];
  roommate_count: number;
  current_roommates: number;
  roommate_gender: RoommateGender;
  roommate_description: string;
  images: string[];
}
