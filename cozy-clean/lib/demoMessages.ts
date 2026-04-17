import { MOCK_LISTINGS } from './mockData';

export const MOCK_CONVERSATIONS = [
  {
    id: 'conv-1',
    listing: MOCK_LISTINGS[0],
    other_user: MOCK_LISTINGS[0].leaser,
    last_message: {
      content: 'Hey! Is this still available for May?',
      created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    },
    unread: true,
  },
  {
    id: 'conv-2',
    listing: MOCK_LISTINGS[2],
    other_user: MOCK_LISTINGS[2].leaser,
    last_message: {
      content: "Sounds great! I'll take a look this week.",
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    },
    unread: false,
  },
  {
    id: 'conv-3',
    listing: MOCK_LISTINGS[4],
    other_user: MOCK_LISTINGS[4].leaser,
    last_message: {
      content: 'Can I schedule a viewing this weekend?',
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    },
    unread: false,
  },
];

export type MockConversation = (typeof MOCK_CONVERSATIONS)[0];

export const getDemoUnreadMessageCount = () =>
  MOCK_CONVERSATIONS.filter((conversation) => conversation.unread).length;
