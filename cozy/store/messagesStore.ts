import { create } from 'zustand';
import type { Conversation, Message } from '../types';
import {
  getConversations,
  getMessages,
  sendMessage as supabaseSendMessage,
  getOrCreateConversation,
  supabase,
} from '../lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';

interface MessagesStore {
  conversations: Conversation[];
  messagesByConversation: Record<string, Message[]>;
  isLoading: boolean;
  activeConversationId: string | null;
  unreadCount: number;
  realtimeChannel: RealtimeChannel | null;

  fetchConversations: (userId: string) => Promise<void>;
  fetchMessages: (conversationId: string) => Promise<void>;
  sendMessage: (conversationId: string, senderId: string, content: string) => Promise<void>;
  startConversation: (
    listingId: string,
    senderId: string,
    leaserId: string,
  ) => Promise<string | null>;
  subscribeToConversation: (conversationId: string) => void;
  unsubscribeFromConversation: () => void;
  setActiveConversation: (id: string | null) => void;
}

export const useMessagesStore = create<MessagesStore>((set, get) => ({
  conversations: [],
  messagesByConversation: {},
  isLoading: false,
  activeConversationId: null,
  unreadCount: 0,
  realtimeChannel: null,

  fetchConversations: async (userId: string) => {
    set({ isLoading: true });
    try {
      const { data, error } = await getConversations(userId);
      if (error) throw error;
      set({ conversations: (data as Conversation[]) ?? [], isLoading: false });
    } catch (e) {
      console.error('fetchConversations error:', e);
      set({ isLoading: false });
    }
  },

  fetchMessages: async (conversationId: string) => {
    try {
      const { data, error } = await getMessages(conversationId);
      if (error) throw error;
      set((state) => ({
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: (data as Message[]) ?? [],
        },
      }));
    } catch (e) {
      console.error('fetchMessages error:', e);
    }
  },

  sendMessage: async (conversationId: string, senderId: string, content: string) => {
    // Optimistic update
    const optimistic: Message = {
      id: `optimistic-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: senderId,
      content,
      read: false,
      created_at: new Date().toISOString(),
    };

    set((state) => ({
      messagesByConversation: {
        ...state.messagesByConversation,
        [conversationId]: [
          ...(state.messagesByConversation[conversationId] ?? []),
          optimistic,
        ],
      },
    }));

    const { data, error } = await supabaseSendMessage(conversationId, senderId, content);
    if (error) {
      // Rollback optimistic
      set((state) => ({
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: (state.messagesByConversation[conversationId] ?? []).filter(
            (m) => m.id !== optimistic.id,
          ),
        },
      }));
      return;
    }

    // Replace optimistic with real message
    set((state) => ({
      messagesByConversation: {
        ...state.messagesByConversation,
        [conversationId]: (state.messagesByConversation[conversationId] ?? []).map((m) =>
          m.id === optimistic.id ? (data as Message) : m,
        ),
      },
    }));
  },

  startConversation: async (listingId: string, senderId: string, leaserId: string) => {
    const { data, error } = await getOrCreateConversation(listingId, senderId, leaserId);
    if (error) {
      console.error('startConversation error:', error);
      return null;
    }
    return data?.id ?? null;
  },

  subscribeToConversation: (conversationId: string) => {
    const { realtimeChannel } = get();
    if (realtimeChannel) {
      supabase.removeChannel(realtimeChannel);
    }

    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;
          set((state) => {
            const existing = state.messagesByConversation[conversationId] ?? [];
            // Avoid duplicate from optimistic update
            const isOptimisticDuplicate = existing.some(
              (m) =>
                m.content === newMessage.content &&
                m.sender_id === newMessage.sender_id &&
                m.id.startsWith('optimistic'),
            );
            if (isOptimisticDuplicate) return state;
            return {
              messagesByConversation: {
                ...state.messagesByConversation,
                [conversationId]: [...existing, newMessage],
              },
            };
          });
        },
      )
      .subscribe();

    set({ realtimeChannel: channel });
  },

  unsubscribeFromConversation: () => {
    const { realtimeChannel } = get();
    if (realtimeChannel) {
      supabase.removeChannel(realtimeChannel);
      set({ realtimeChannel: null });
    }
  },

  setActiveConversation: (id: string | null) => {
    set({ activeConversationId: id });
  },
}));
