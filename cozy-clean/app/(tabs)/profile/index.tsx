import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../../../components/ui/Avatar';
import { Colors, Spacing, Radius, Shadows } from '../../../lib/constants';
import { formatRelativeTime } from '../../../lib/utils';
import { useActivityStore, type RecentActivityItem } from '../../../store/activityStore';
import { useAuthStore } from '../../../store/authStore';
import { useListingsStore } from '../../../store/listingsStore';
import { MOCK_LISTINGS } from '../../../lib/mockData';

type MenuIconName = React.ComponentProps<typeof Ionicons>['name'];

interface MenuItem {
  icon: MenuIconName;
  label: string;
  onPress: () => void;
  destructive?: boolean;
  badge?: number;
}

export default function ProfileScreen() {
  const { isGuest, user, logout } = useAuthStore();
  const { savedIds } = useListingsStore();
  const recentActivity = useActivityStore((state) => state.recentActivity);
  const markActivityRead = useActivityStore((state) => state.markActivityRead);
  const markAllActivityRead = useActivityStore((state) => state.markAllActivityRead);
  const unreadActivityCount = useActivityStore((state) => state.unreadActivityCount());

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/welcome');
        },
      },
    ]);
  };

  // ── Guest view ──
  if (isGuest) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Text style={styles.pageTitle}>Account</Text>
        <View style={styles.guestWrap}>
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person-outline" size={40} color={Colors.primary} />
          </View>
          <Text style={styles.guestTitle}>You're browsing as a guest</Text>
          <Text style={styles.guestSubtitle}>
            Create an account to save listings, message leasers, and manage your profile.
          </Text>
          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={() => router.push('/(auth)/signup')}
            activeOpacity={0.8}
          >
            <Text style={styles.ctaBtnText}>Create an account</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/(auth)/login')}
            activeOpacity={0.7}
            style={{ marginTop: 4 }}
          >
            <Text style={styles.linkText}>Already have an account? Sign in</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Logged-in view ──
  const savedCount = savedIds.size;
  const myListingsCount =
    user?.role === 'leaser'
      ? MOCK_LISTINGS.filter((l) => l.leaser_id === user.id).length
      : 0;

  const displayName = user?.name ?? 'Your Name';
  const roleLabel = user?.role === 'leaser' ? 'Leaser' : 'Searcher';
  const roleIcon: MenuIconName = user?.role === 'leaser' ? 'home' : 'search';

  const accountItems: MenuItem[] = [
    {
      icon: 'person-outline',
      label: 'Edit profile',
      onPress: () => router.push('/profile/edit'),
    },
    ...(user?.role === 'searcher'
      ? [
          {
            icon: 'options-outline' as MenuIconName,
            label: 'My preferences',
            onPress: () => router.push('/(auth)/onboarding/preferences'),
          },
        ]
      : []),
    {
      icon: 'notifications-outline',
      label: 'Notifications',
      onPress: () => {},
    },
  ];

  const leaserItems: MenuItem[] =
    user?.role === 'leaser'
      ? [
          {
            icon: 'home-outline',
            label: 'My listings',
            onPress: () => {},
            badge: myListingsCount > 0 ? myListingsCount : undefined,
          },
          {
            icon: 'add-circle-outline',
            label: 'Post a sublease',
            onPress: () => router.push('/listing/create'),
          },
        ]
      : [];

  const supportItems: MenuItem[] = [
    {
      icon: 'help-circle-outline',
      label: 'Help & support',
      onPress: () => {},
    },
    {
      icon: 'information-circle-outline',
      label: 'About Cozy',
      onPress: () => {},
    },
  ];

  const dangerItems: MenuItem[] = [
    {
      icon: 'log-out-outline',
      label: 'Log out',
      onPress: handleLogout,
      destructive: true,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Profile hero ── */}
        <View style={styles.profileCard}>
          <Avatar uri={user?.avatar_url} name={displayName} size={80} />
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{displayName}</Text>
            <View style={styles.roleBadge}>
              <Ionicons name={roleIcon} size={12} color={Colors.primary} />
              <Text style={styles.roleBadgeText}>{roleLabel}</Text>
            </View>
            {user?.university ? (
              <View style={styles.metaRow}>
                <Ionicons name="school-outline" size={14} color={Colors.textSecondary} />
                <Text style={styles.metaText}>{user.university}</Text>
              </View>
            ) : null}
            {user?.bio ? (
              <Text style={styles.bio} numberOfLines={2}>
                {user.bio}
              </Text>
            ) : (
              <TouchableOpacity onPress={() => router.push('/profile/edit')}>
                <Text style={styles.addBio}>+ Add a bio</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* ── Stats ── */}
        <View style={styles.statsRow}>
          {user?.role === 'searcher' && (
            <StatPill icon="bookmark" value={savedCount} label="Saved" />
          )}
          {user?.role === 'leaser' && (
            <StatPill icon="home" value={myListingsCount} label="Listings" />
          )}
          <StatPill icon="chatbubble" value={3} label="Messages" />
          <StatPill icon="eye" value={12} label="Views" />
        </View>

        <RecentActivitySection
          items={recentActivity}
          unreadCount={unreadActivityCount}
          onItemPress={markActivityRead}
          onMarkAllRead={markAllActivityRead}
        />

        {/* ── Menu sections ── */}
        <View style={{ height: Spacing.md }} />
        <MenuSection items={accountItems} />
        {leaserItems.length > 0 && (
          <MenuSection items={leaserItems} title="Sublease" />
        )}
        <MenuSection items={supportItems} title="Support" />
        <MenuSection items={dangerItems} />

        <Text style={styles.version}>Cozy v1.0 · Made with ❤️</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── StatPill ──────────────────────────────────────────────────────────────────

function StatPill({
  icon,
  value,
  label,
}: {
  icon: MenuIconName;
  value: number;
  label: string;
}) {
  return (
    <View style={styles.statPill}>
      <Ionicons name={icon} size={18} color={Colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function RecentActivitySection({
  items,
  unreadCount,
  onItemPress,
  onMarkAllRead,
}: {
  items: RecentActivityItem[];
  unreadCount: number;
  onItemPress: (id: string) => void;
  onMarkAllRead: () => void;
}) {
  return (
    <View style={styles.activitySection}>
      <View style={styles.activityHeaderRow}>
        <Text style={styles.activityTitle}>Recent Activity</Text>
        {unreadCount > 0 ? (
          <TouchableOpacity onPress={onMarkAllRead} activeOpacity={0.7}>
            <Text style={styles.markReadText}>Mark all read</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.activityCard}>
        {items.length === 0 ? (
          <View style={styles.activityEmpty}>
            <View style={styles.activityEmptyIcon}>
              <Ionicons name="notifications-outline" size={22} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.activityEmptyTitle}>No recent activity</Text>
              <Text style={styles.activityEmptyText}>
                Listing matches and roommate suggestions will appear here.
              </Text>
            </View>
          </View>
        ) : (
          items.slice(0, 5).map((item, index) => (
            <View key={item.id}>
              <TouchableOpacity
                style={styles.activityRow}
                activeOpacity={0.75}
                onPress={() => onItemPress(item.id)}
              >
                <View style={[styles.activityIcon, !item.read && styles.activityIconUnread]}>
                  <Ionicons
                    name={item.type === 'roommate_match' ? 'people-outline' : 'home-outline'}
                    size={18}
                    color={item.read ? Colors.textSecondary : Colors.primary}
                  />
                </View>
                <View style={styles.activityCopy}>
                  <View style={styles.activityTitleRow}>
                    <Text style={[styles.activityItemTitle, !item.read && styles.activityUnreadText]}>
                      {item.title}
                    </Text>
                    {!item.read ? <View style={styles.activityUnreadDot} /> : null}
                  </View>
                  <Text style={styles.activityMessage}>{item.message}</Text>
                  <Text style={styles.activityTime}>{formatRelativeTime(item.created_at)}</Text>
                </View>
              </TouchableOpacity>
              {index < Math.min(items.length, 5) - 1 ? <View style={styles.activityDivider} /> : null}
            </View>
          ))
        )}
      </View>
    </View>
  );
}

// ── MenuSection ───────────────────────────────────────────────────────────────

function MenuSection({ items, title }: { items: MenuItem[]; title?: string }) {
  return (
    <View style={styles.menuSection}>
      {title ? <Text style={styles.menuSectionTitle}>{title}</Text> : null}
      <View style={styles.menuCard}>
        {items.map((item, i) => (
          <View key={item.label}>
            <TouchableOpacity
              style={styles.menuRow}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.menuIconWrap,
                  item.destructive && styles.menuIconWrapDestructive,
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={18}
                  color={item.destructive ? Colors.error : Colors.primary}
                />
              </View>
              <Text
                style={[
                  styles.menuLabel,
                  item.destructive && styles.menuLabelDestructive,
                ]}
              >
                {item.label}
              </Text>
              {item.badge !== undefined && (
                <View style={styles.menuBadge}>
                  <Text style={styles.menuBadgeText}>{item.badge}</Text>
                </View>
              )}
              {!item.destructive && (
                <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
              )}
            </TouchableOpacity>
            {i < items.length - 1 && <View style={styles.menuDivider} />}
          </View>
        ))}
      </View>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  pageTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.white,
  },
  scrollContent: { paddingBottom: 120 },

  // Profile card
  profileCard: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  profileInfo: { flex: 1 },
  name: { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryFaint,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    marginBottom: 8,
  },
  roleBadgeText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  metaText: { fontSize: 13, color: Colors.textSecondary },
  bio: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  addBio: { fontSize: 14, color: Colors.primary, fontWeight: '500' },

  // Stats
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  statPill: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontSize: 18, fontWeight: '700', color: Colors.text },
  statLabel: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500' },

  // Activity
  activitySection: {
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.md,
  },
  activityHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  markReadText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '700',
  },
  activityCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    ...Shadows.subtle,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: Spacing.md,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityIconUnread: {
    backgroundColor: Colors.primaryFaint,
  },
  activityCopy: {
    flex: 1,
  },
  activityTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  activityItemTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  activityUnreadText: {
    fontWeight: '800',
  },
  activityMessage: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginTop: 3,
  },
  activityTime: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 5,
  },
  activityUnreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  activityDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 64,
  },
  activityEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: Spacing.md,
  },
  activityEmptyIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primaryFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityEmptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  activityEmptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginTop: 2,
  },

  // Menu
  menuSection: { marginBottom: Spacing.sm, paddingHorizontal: Spacing.md },
  menuSectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  menuCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    ...Shadows.subtle,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    gap: 12,
  },
  menuIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.primaryFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconWrapDestructive: { backgroundColor: Colors.errorFaint },
  menuLabel: { flex: 1, fontSize: 15, color: Colors.text, fontWeight: '500' },
  menuLabelDestructive: { color: Colors.error },
  menuBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  menuBadgeText: { fontSize: 11, fontWeight: '700', color: Colors.white },
  menuDivider: { height: 1, backgroundColor: Colors.border, marginLeft: 60 },

  version: {
    fontSize: 12,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },

  // Guest
  guestWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
    backgroundColor: Colors.white,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestTitle: { fontSize: 20, fontWeight: '700', color: Colors.text, textAlign: 'center' },
  guestSubtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  ctaBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 999,
    marginTop: Spacing.sm,
  },
  ctaBtnText: { color: Colors.white, fontWeight: '600', fontSize: 16 },
  linkText: { color: Colors.primary, fontSize: 14, textDecorationLine: 'underline' },
});
