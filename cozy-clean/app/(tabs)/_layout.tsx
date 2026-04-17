import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Shadows } from '../../lib/constants';
import { getDemoUnreadMessageCount } from '../../lib/demoMessages';
import { useActivityStore } from '../../store/activityStore';
import { useMessagesStore } from '../../store/messagesStore';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface TabIconProps {
  icon: IconName;      // unfocused icon name
  iconFocused: IconName; // focused icon name
  focused: boolean;
}

function TabIcon({ icon, iconFocused, focused }: TabIconProps) {
  return (
    <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
      <Ionicons
        name={focused ? iconFocused : icon}
        size={25}
        color={focused ? Colors.primary : Colors.textTertiary}
      />
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const unreadActivityCount = useActivityStore((state) => state.unreadActivityCount());
  const storeUnreadMessages = useMessagesStore((state) => state.unreadCount);
  const unreadMessages = storeUnreadMessages || getDemoUnreadMessageCount();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          ...styles.tabBar,
          height: 58 + insets.bottom,
          paddingBottom: insets.bottom,
        },
        tabBarItemStyle: styles.tabBarItem,
        tabBarIconStyle: styles.tabBarIcon,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon="home-outline"
              iconFocused="home"
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon="bookmark-outline"
              iconFocused="bookmark"
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="roommates"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon="people-outline"
              iconFocused="people"
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          tabBarBadge: unreadMessages > 0 ? unreadMessages : undefined,
          tabBarBadgeStyle: styles.tabBadge,
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon="chatbubble-outline"
              iconFocused="chatbubble"
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarBadge: unreadActivityCount > 0 ? unreadActivityCount : undefined,
          tabBarBadgeStyle: styles.tabBadge,
          tabBarIcon: ({ focused }) => (
            <TabIcon
              icon="person-outline"
              iconFocused="person"
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 0,
    ...Shadows.subtle,
    ...(Platform.OS === 'ios' ? {} : {}),
  },
  tabBarItem: {
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 0,
  },
  tabBarIcon: {
    marginTop: 0,
  },
  tabIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconActive: {
    backgroundColor: Colors.primaryFaint,
  },
  tabBadge: {
    backgroundColor: Colors.primary,
    color: Colors.white,
    fontSize: 11,
    fontWeight: '800',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    lineHeight: 16,
  },
});
