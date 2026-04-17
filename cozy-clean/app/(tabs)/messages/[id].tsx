import { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Avatar from '../../../components/ui/Avatar';
import { Colors, Spacing, Radius, Shadows } from '../../../lib/constants';
import { useAuthStore } from '../../../store/authStore';
import { MOCK_LISTINGS } from '../../../lib/mockData';

// ── Mock data ─────────────────────────────────────────────────────────────────

const MOCK_CONVERSATIONS: Record<
  string,
  {
    listing: (typeof MOCK_LISTINGS)[0];
    other_user: (typeof MOCK_LISTINGS)[0]['leaser'];
    messages: { id: string; sender: 'me' | 'them'; content: string; time: string }[];
  }
> = {
  'conv-1': {
    listing: MOCK_LISTINGS[0],
    other_user: MOCK_LISTINGS[0].leaser,
    messages: [
      {
        id: 'm1',
        sender: 'them',
        content: 'Hi! Thanks for your interest in my sublease 😊',
        time: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      },
      {
        id: 'm2',
        sender: 'me',
        content: 'Hey! Is this still available for May?',
        time: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      },
      {
        id: 'm3',
        sender: 'them',
        content: "Yes it is! It's available May 15th through August 15th.",
        time: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
      },
      {
        id: 'm4',
        sender: 'me',
        content: 'Awesome! Is the price negotiable at all?',
        time: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
      },
      {
        id: 'm5',
        sender: 'them',
        content:
          "I'm a little flexible if you do a longer term. Could do $1,200 for the full summer.",
        time: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      },
    ],
  },
  'conv-2': {
    listing: MOCK_LISTINGS[2],
    other_user: MOCK_LISTINGS[2].leaser,
    messages: [
      {
        id: 'm1',
        sender: 'me',
        content: 'Hi Jordan! Love the listing — is the 2BD still available?',
        time: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      },
      {
        id: 'm2',
        sender: 'them',
        content: 'Hey! Yes, still available. Are you looking for the full lease or just one room?',
        time: new Date(Date.now() - 1000 * 60 * 60 * 3.5).toISOString(),
      },
      {
        id: 'm3',
        sender: 'me',
        content: "Sounds great! I'll take a look this week.",
        time: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      },
    ],
  },
  'conv-3': {
    listing: MOCK_LISTINGS[4],
    other_user: MOCK_LISTINGS[4].leaser,
    messages: [
      {
        id: 'm1',
        sender: 'them',
        content: 'Hi! I saw you viewed my listing. Any questions?',
        time: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
      },
      {
        id: 'm2',
        sender: 'me',
        content: 'Can I schedule a viewing this weekend?',
        time: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
      },
    ],
  },
};

type ChatMessage = { id: string; sender: 'me' | 'them'; content: string; time: string };

// ── Screen ────────────────────────────────────────────────────────────────────

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();

  const conv = MOCK_CONVERSATIONS[id ?? ''];
  const [messages, setMessages] = useState<ChatMessage[]>(conv?.messages ?? []);
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList>(null);

  const sendMessage = useCallback(() => {
    const text = input.trim();
    if (!text) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      content: text,
      time: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newMsg]);
    setInput('');

    // Scroll to bottom
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }, [input]);

  if (!conv) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Conversation not found</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>

        <Avatar
          uri={conv.other_user.avatar_url}
          name={conv.other_user.name}
          size={36}
        />

        <View style={styles.headerInfo}>
          <Text style={styles.headerName} numberOfLines={1}>
            {conv.other_user.name}
          </Text>
          <Text style={styles.headerListing} numberOfLines={1}>
            {conv.listing.building_name}
          </Text>
        </View>

        {/* Listing thumbnail */}
        <TouchableOpacity
          onPress={() => router.push(`/listing/${conv.listing.id}`)}
          activeOpacity={0.8}
        >
          <Image
            source={{ uri: conv.listing.images[0] }}
            style={styles.listingThumb}
            contentFit="cover"
          />
        </TouchableOpacity>
      </View>

      {/* ── Messages ── */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <Bubble message={item} />}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        onLayout={() => listRef.current?.scrollToEnd({ animated: false })}
      />

      {/* ── Input bar ── */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <SafeAreaView edges={['bottom']} style={styles.inputWrap}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Message..."
              placeholderTextColor={Colors.textTertiary}
              multiline
              maxLength={500}
              returnKeyType="default"
            />
            <TouchableOpacity
              style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
              onPress={sendMessage}
              activeOpacity={0.8}
              disabled={!input.trim()}
            >
              <Ionicons name="arrow-up" size={20} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ── Bubble ────────────────────────────────────────────────────────────────────

function Bubble({ message }: { message: ChatMessage }) {
  const isMe = message.sender === 'me';
  const timeStr = new Date(message.time).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <View style={[styles.bubbleWrap, isMe ? styles.bubbleRight : styles.bubbleLeft]}>
      <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
        <Text style={[styles.bubbleText, isMe ? styles.bubbleTextMe : styles.bubbleTextThem]}>
          {message.content}
        </Text>
      </View>
      <Text style={[styles.bubbleTime, isMe ? styles.bubbleTimeRight : styles.bubbleTimeLeft]}>
        {timeStr}
      </Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 10,
    backgroundColor: Colors.white,
  },
  backIcon: { padding: 2 },
  headerInfo: { flex: 1 },
  headerName: { fontSize: 15, fontWeight: '600', color: Colors.text },
  headerListing: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  listingThumb: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
  },

  // Messages
  messagesContent: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: 4,
  },
  bubbleWrap: {
    marginBottom: 8,
  },
  bubbleLeft: {
    alignItems: 'flex-start',
  },
  bubbleRight: {
    alignItems: 'flex-end',
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleMe: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 21,
  },
  bubbleTextMe: { color: Colors.white },
  bubbleTextThem: { color: Colors.text },
  bubbleTime: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginTop: 3,
    marginHorizontal: 4,
  },
  bubbleTimeRight: { textAlign: 'right' },
  bubbleTimeLeft: { textAlign: 'left' },

  // Input
  inputWrap: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.white,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    backgroundColor: Colors.surface,
    borderRadius: 21,
    paddingHorizontal: 16,
    paddingTop: 11,
    paddingBottom: 11,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.subtle,
  },
  sendBtnDisabled: {
    backgroundColor: Colors.border,
  },

  // Not found
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  notFoundText: { fontSize: 16, color: Colors.textSecondary },
  backBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: Colors.primary,
  },
  backBtnText: { color: Colors.white, fontWeight: '600' },
});
