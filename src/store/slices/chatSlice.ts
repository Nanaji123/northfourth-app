import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {ChatConversation, ChatMessage} from '../../navigation/types';
import {backendApi} from '../../api/backend';

export const fetchConversations = createAsyncThunk(
  'chat/fetchConversations',
  async (_, {rejectWithValue}) => {
    try {
      const data = await backendApi.getConversations();
      return data as ChatConversation[];
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async (chatId: string, {rejectWithValue}) => {
    try {
      const data = await backendApi.getMessages(chatId);
      return { chatId, messages: data as ChatMessage[] };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const sendNewMessage = createAsyncThunk(
  'chat/sendNewMessage',
  async ({chatId, text}: {chatId: string, text: string}, {rejectWithValue}) => {
    try {
      const data = await backendApi.sendMessage(chatId, text);
      return data as ChatMessage;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const initiateConversation = createAsyncThunk(
  'chat/initiateConversation',
  async (receiverId: string, {rejectWithValue}) => {
    try {
      const data = await backendApi.startConversation(receiverId);
      return data; // { id, isNew }
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

interface ChatState {
  conversations: ChatConversation[];
  messages: Record<string, ChatMessage[]>;
  loading: boolean;
  error: string | null;
}

const initialState: ChatState = {
  conversations: [],
  messages: {},
  loading: false,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    markRead(state, action: PayloadAction<string>) {
      const convo = state.conversations.find(c => c.id === action.payload);
      if (convo) {convo.unread = 0;}
    },
    // Optimistic message update
    addOptimisticMessage(state, action: PayloadAction<{chatId: string; text: string}>) {
      const {chatId, text} = action.payload;
      const msg: ChatMessage = {
        id: `optimistic-${Date.now()}`,
        chatId,
        senderId: 'me',
        text,
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
      };
      if (!state.messages[chatId]) {state.messages[chatId] = [];}
      state.messages[chatId].push(msg);

      const convo = state.conversations.find(c => c.id === chatId);
      if (convo) {
        convo.lastMessage = text;
        convo.lastMessageTime = 'Just now';
        convo.unread = 0;
      }
    }
  },
  extraReducers: builder => {
    builder
      // Fetch Conversations
      .addCase(fetchConversations.pending, state => {
        state.loading = true;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.loading = false;
        state.conversations = action.payload;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Fetch Messages
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.messages[action.payload.chatId] = action.payload.messages;
      })

      // Send New Message
      .addCase(sendNewMessage.fulfilled, (state, action) => {
        const {chatId, id} = action.payload;
        // Replace optimistic message if needed, or just let it be and rely on next fetch.
        // For simplicity, we can just replace the last optimistic message or fetch again.
        // Since addOptimisticMessage already pushed it, we just update its ID here if we want, 
        // but it's simpler to just push it if we didn't use optimistic, or replace the optimistic one.
        // We'll leave it as is, maybe replacing the last 'optimistic-' message.
        if (state.messages[chatId]) {
          const optIdx = state.messages[chatId].findIndex(m => m.id.startsWith('optimistic-'));
          if (optIdx !== -1) {
            state.messages[chatId][optIdx] = action.payload;
          } else {
            state.messages[chatId].push(action.payload);
          }
        }
      });
  },
});

export const {markRead, addOptimisticMessage} = chatSlice.actions;
export default chatSlice.reducer;
