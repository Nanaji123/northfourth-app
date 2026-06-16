import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {ChatConversation, ChatMessage} from '../../navigation/types';
import {Colors} from '../../theme/colors';

const MOCK_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'c1', userId: 'n3', userName: 'Rahul Dev', userRole: 'Designer',
    initials: 'RD', color: Colors.success,
    lastMessage: 'Would love to collab on that UI library!',
    lastMessageTime: '2m ago', unread: 2,
  },
  {
    id: 'c2', userId: 'n1', userName: 'Arjun Sharma', userRole: 'Developer',
    initials: 'AS', color: Colors.primary,
    lastMessage: 'Check out this repo, it\'s relevant 🔗',
    lastMessageTime: '1h ago', unread: 0,
  },
];

const MOCK_MESSAGES: Record<string, ChatMessage[]> = {
  c1: [
    {id: 'm1', chatId: 'c1', senderId: 'n3', text: 'Hey! Saw your post about design systems 👀', timestamp: '10:30 AM'},
    {id: 'm2', chatId: 'c1', senderId: 'me', text: "Hey Rahul! Yeah, I've been thinking about it a lot lately.", timestamp: '10:32 AM'},
    {id: 'm3', chatId: 'c1', senderId: 'n3', text: "I'm actually building a small component library. Would love to collab on that UI library!", timestamp: '10:33 AM'},
  ],
  c2: [
    {id: 'm4', chatId: 'c2', senderId: 'n1', text: 'Yo! Great post on RN. We should connect.', timestamp: 'Yesterday'},
    {id: 'm5', chatId: 'c2', senderId: 'me', text: 'Absolutely! Always up to talk React Native.', timestamp: 'Yesterday'},
    {id: 'm6', chatId: 'c2', senderId: 'n1', text: 'Check out this repo, it\'s relevant 🔗', timestamp: '9:15 AM'},
  ],
};

interface ChatState {
  conversations: ChatConversation[];
  messages: Record<string, ChatMessage[]>;
}

const initialState: ChatState = {
  conversations: MOCK_CONVERSATIONS,
  messages: MOCK_MESSAGES,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    sendMessage(state, action: PayloadAction<{chatId: string; text: string}>) {
      const {chatId, text} = action.payload;
      const msg: ChatMessage = {
        id: `m${Date.now()}`,
        chatId,
        senderId: 'me',
        text,
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
      };
      if (!state.messages[chatId]) {state.messages[chatId] = [];}
      state.messages[chatId].push(msg);

      // Update last message in conversation
      const convo = state.conversations.find(c => c.id === chatId);
      if (convo) {
        convo.lastMessage = text;
        convo.lastMessageTime = 'Just now';
        convo.unread = 0;
      }
    },
    markRead(state, action: PayloadAction<string>) {
      const convo = state.conversations.find(c => c.id === action.payload);
      if (convo) {convo.unread = 0;}
    },
    addConversation(state, action: PayloadAction<ChatConversation>) {
      const exists = state.conversations.find(c => c.userId === action.payload.userId);
      if (!exists) {
        state.conversations.unshift(action.payload);
        state.messages[action.payload.id] = [];
      }
    },
  },
});

export const {sendMessage, markRead, addConversation} = chatSlice.actions;
export default chatSlice.reducer;
