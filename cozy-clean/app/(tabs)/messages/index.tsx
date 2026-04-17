import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Colors, Spacing, Radius } from '../../../lib/constants';
import { useAuthStore } from '../../../store/authStore';
import { formatRelativeTime } from '../../../lib/utils';
import { MOCK_CONVERSATIONS, type MockConversation } from '../../../lib/demoMessages';

export default function MessagesScreen() {
  const { isGuest } = useAuthStore();

  if (isGuest) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Text style={styles.header}>Messages</Text>
        <View style={styles.guestWrap}>
          <View style={styles.emptyIcon}>
            <Ionicons name="chatbubble-outline" size={36} color={Colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>Your inbox lives here</Text>
          <Text style={styles.emptySubtitle}>
            Sign in to message leasers and ask about available subleases.
          </Text>
          <TouchableOpacity
            style={styles.signInBtn}
            onPress={() => router.push('/(auth)/login')}
            activeOpacity={0.8}
          >
            <Text style={styles.signInText}>Sign in</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/(auth)/signup')}
            activeOpacity={0.7}
            style={{ marginTop: 8 }}
          >
            <Text style={styles.signUpLink}>Create an account</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.header}>Messages</Text>

      <FlatList
        data={MOCK_CONVERSATIONS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ConversationRow conversation={item} />}
        ItemSeparatorComponent={() => <View style={styles.divider} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="chatbubbles-outline" size={36} color={Colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptySubtitle}>
              Message a leaser from any listing to start a conversation
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function ConversationRow({ conversation }: { conversation: MockConversation }) {
  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.7}
      onPress={() =>
        router.push({
          pathname: '/messages/[id]',
          params: { id: conversation.id },
        })
      }
    >
      {/* Listing thumbnail */}
      <Image
        source={{ uri: conversation.listing.images[0] }}
        style={styles.thumbnail}
        contentFit="cover"
      />

      {/* Text content */}
      <View style={styles.rowContent}>
        <View style={styles.rowTop}>
          <Text style={styles.userName} numberOfLines={1}>
            {conversation.other_user.name}
          </Text>
          <Text style={styles.timestamp}>
            {formatRelativeTime(conversation.last_message.created_at)}
          </Text>
        </View>
        <Text style={styles.listingTitle} numberOfLines={1}>
          {conversation.listing.title}
        </Text>
        <View style={styles.lastMsgRow}>
          <Text
            style={[
              styles.lastMessage,
              conversation.unread && styles.lastMessageUnread,
            ]}
            numberOfLines={1}
          >
            {conversation.last_message.content}
          </Text>
          {conversation.unread && <View style={styles.unreadDot} />}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  listContent: { paddingBottom: 100 },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: Spacing.lg + 60 + Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
    gap: Spacing.md,
    backgroundColor: Colors.white,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
  },
  rowContent: { flex: 1 },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  userName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
    marginRight: 8,
  },
  timestamp: {
    fontSize: 12,
    color: Colors.textTertiary,
  },
  listingTitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  lastMsgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lastMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
  },
  lastMessageUnread: {
    color: Colors.text,
    fontWeight: '500',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    flexShrink: 0,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primaryFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  emptySubtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  guestWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  signInBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 999,
    marginTop: Spacing.sm,
  },
  signInText: { color: Colors.white, fontWeight: '600', fontSize: 16 },
  signUpLink: {
    color: Colors.primary,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});
