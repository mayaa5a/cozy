import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace these with your actual Supabase project values
// You can find them in your Supabase dashboard → Settings → API
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// ─── Auth helpers ─────────────────────────────────────────────────────────────

export async function signUp(email: string, password: string, name: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
    },
  });
  return { data, error };
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  return { session: data.session, error };
}

// ─── Profile helpers ──────────────────────────────────────────────────────────

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return { data, error };
}

export async function updateProfile(userId: string, updates: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  return { data, error };
}

export async function createProfile(userId: string, name: string, role: 'searcher' | 'leaser') {
  const { data, error } = await supabase
    .from('profiles')
    .insert({ id: userId, name, role })
    .select()
    .single();
  return { data, error };
}

export async function getHousingPreferences(userId: string) {
  const { data, error } = await supabase
    .from('housing_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  return { data, error };
}

// ─── Listings helpers ─────────────────────────────────────────────────────────

export async function getListings(filters?: Record<string, unknown>) {
  let query = supabase
    .from('listings')
    .select('*, leaser:profiles(*)')
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (filters?.priceMax) {
    query = query.lte('price_per_month', filters.priceMax);
  }
  if (filters?.priceMin) {
    query = query.gte('price_per_month', filters.priceMin);
  }
  if (filters?.floorPlan) {
    query = query.eq('floor_plan', filters.floorPlan);
  }

  const { data, error } = await query;
  return { data, error };
}

export async function getListing(id: string) {
  const { data, error } = await supabase
    .from('listings')
    .select('*, leaser:profiles(*)')
    .eq('id', id)
    .single();
  return { data, error };
}

export async function getMyListings(leaserId: string) {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('leaser_id', leaserId)
    .order('created_at', { ascending: false });
  return { data, error };
}

export async function createListing(listing: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('listings')
    .insert(listing)
    .select()
    .single();
  return { data, error };
}

export async function updateListing(id: string, updates: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('listings')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

// ─── Saved listings helpers ───────────────────────────────────────────────────

export async function getSavedListings(userId: string) {
  const { data, error } = await supabase
    .from('saved_listings')
    .select('*, listing:listings(*, leaser:profiles(*))')
    .eq('user_id', userId)
    .order('saved_at', { ascending: false });
  return { data, error };
}

export async function saveListing(userId: string, listingId: string) {
  const { data, error } = await supabase
    .from('saved_listings')
    .insert({ user_id: userId, listing_id: listingId })
    .select()
    .single();
  return { data, error };
}

export async function unsaveListing(userId: string, listingId: string) {
  const { error } = await supabase
    .from('saved_listings')
    .delete()
    .eq('user_id', userId)
    .eq('listing_id', listingId);
  return { error };
}

// ─── Messaging helpers ────────────────────────────────────────────────────────

export async function getConversations(userId: string) {
  const { data, error } = await supabase
    .from('conversations')
    .select('*, listing:listings(id, title, images, building_name, price_per_month, available_from)')
    .contains('participant_ids', [userId])
    .order('updated_at', { ascending: false });
  return { data, error };
}

export async function getMessages(conversationId: string) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });
  return { data, error };
}

export async function sendMessage(conversationId: string, senderId: string, content: string) {
  const { data, error } = await supabase
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: senderId, content })
    .select()
    .single();

  // Update conversation updated_at
  await supabase
    .from('conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', conversationId);

  return { data, error };
}

export async function getOrCreateConversation(
  listingId: string,
  senderId: string,
  leaserId: string,
) {
  // Check if conversation already exists
  const { data: existing } = await supabase
    .from('conversations')
    .select('*')
    .eq('listing_id', listingId)
    .contains('participant_ids', [senderId])
    .contains('participant_ids', [leaserId])
    .single();

  if (existing) return { data: existing, error: null };

  const { data, error } = await supabase
    .from('conversations')
    .insert({
      listing_id: listingId,
      participant_ids: [senderId, leaserId],
    })
    .select()
    .single();

  return { data, error };
}

// ─── Storage helpers ──────────────────────────────────────────────────────────

export async function uploadListingImage(
  listingId: string,
  uri: string,
  filename: string,
): Promise<string | null> {
  const response = await fetch(uri);
  const blob = await response.blob();

  const path = `${listingId}/${filename}`;
  const { error } = await supabase.storage
    .from('listing-images')
    .upload(path, blob, { contentType: 'image/jpeg', upsert: true });

  if (error) {
    console.error('Upload error:', error);
    return null;
  }

  const { data } = supabase.storage.from('listing-images').getPublicUrl(path);
  return data.publicUrl;
}
