import { create } from 'zustand';

export type ActivityType = 'listing_match' | 'roommate_match' | 'notification';

export interface RecentActivityItem {
  id: string;
  title: string;
  message: string;
  created_at: string;
  read: boolean;
  type: ActivityType;
}

const DEMO_ACTIVITY_ITEMS: Array<Omit<RecentActivityItem, 'id' | 'created_at' | 'read'>> = [
  {
    title: 'New listing match',
    message: 'A new sublease matches your preferences.',
    type: 'listing_match',
  },
  {
    title: 'Strong roommate suggestion',
    message: 'You have a high-compatibility roommate match waiting.',
    type: 'roommate_match',
  },
];

interface ActivityStore {
  recentActivity: RecentActivityItem[];
  demoActivityAddedThisSession: boolean;
  addActivity: (item: Omit<RecentActivityItem, 'id' | 'created_at' | 'read'>) => void;
  addDemoAuthActivity: () => void;
  markActivityRead: (id: string) => void;
  markAllActivityRead: () => void;
  unreadActivityCount: () => number;
}

export const useActivityStore = create<ActivityStore>((set, get) => ({
  recentActivity: [],
  demoActivityAddedThisSession: false,

  addActivity: (item) => {
    const activity: RecentActivityItem = {
      ...item,
      id: `${item.type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      created_at: new Date().toISOString(),
      read: false,
    };

    set((state) => ({
      recentActivity: [activity, ...state.recentActivity].slice(0, 20),
    }));
  },

  addDemoAuthActivity: () => {
    if (get().demoActivityAddedThisSession) return;

    const now = Date.now();
    const activity = DEMO_ACTIVITY_ITEMS.map((item, index) => ({
      ...item,
      id: `${item.type}-demo-${now}-${index}`,
      created_at: new Date(now + index * 1000).toISOString(),
      read: false,
    }));

    set((state) => ({
      recentActivity: [...activity, ...state.recentActivity].slice(0, 20),
      demoActivityAddedThisSession: true,
    }));
  },

  markActivityRead: (id) => {
    set((state) => ({
      recentActivity: state.recentActivity.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      ),
    }));
  },

  markAllActivityRead: () => {
    set((state) => ({
      recentActivity: state.recentActivity.map((item) => ({ ...item, read: true })),
    }));
  },

  unreadActivityCount: () => get().recentActivity.filter((item) => !item.read).length,
}));
