import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../../api/backend';

export interface ConnectionRequest {
  connectionId: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    role: string;
    bio: string;
    initials: string;
    color: string;
    avatarUrl: string | null;
  };
}

export interface Connection {
  connectionId: string;
  connectedAt: string;
  id: string;
  name: string;
  role: string;
  bio: string;
  skills: string[];
  initials: string;
  color: string;
  avatarUrl: string | null;
}

interface ConnectionsState {
  incoming: ConnectionRequest[];
  sent: ConnectionRequest[];
  myConnections: Connection[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ConnectionsState = {
  incoming: [],
  sent: [],
  myConnections: [],
  isLoading: false,
  error: null,
};

// Fetch incoming & sent requests
export const fetchConnectionRequests = createAsyncThunk(
  'connections/fetchRequests',
  async (_, { rejectWithValue }) => {
    try {
      return await backendApi.getConnectionRequests();
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Fetch accepted connections
export const fetchMyConnections = createAsyncThunk(
  'connections/fetchMyConnections',
  async (_, { rejectWithValue }) => {
    try {
      return await backendApi.getMyConnections();
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Accept an incoming request
export const acceptRequest = createAsyncThunk(
  'connections/acceptRequest',
  async (connectionId: string, { rejectWithValue }) => {
    try {
      await backendApi.acceptConnectionRequest(connectionId);
      return connectionId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Decline an incoming request
export const declineRequest = createAsyncThunk(
  'connections/declineRequest',
  async (connectionId: string, { rejectWithValue }) => {
    try {
      await backendApi.declineConnectionRequest(connectionId);
      return connectionId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Withdraw a sent request
export const withdrawRequest = createAsyncThunk(
  'connections/withdrawRequest',
  async (connectionId: string, { rejectWithValue }) => {
    try {
      await backendApi.withdrawConnectionRequest(connectionId);
      return connectionId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const connectionsSlice = createSlice({
  name: 'connections',
  initialState,
  reducers: {
    clearConnectionsError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      // Fetch requests
      .addCase(fetchConnectionRequests.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchConnectionRequests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.incoming = action.payload.incoming || [];
        state.sent = action.payload.sent || [];
      })
      .addCase(fetchConnectionRequests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch connections
      .addCase(fetchMyConnections.fulfilled, (state, action) => {
        state.myConnections = action.payload;
      })
      // Accept → remove from incoming
      .addCase(acceptRequest.fulfilled, (state, action) => {
        state.incoming = state.incoming.filter(r => r.connectionId !== action.payload);
      })
      // Decline → remove from incoming
      .addCase(declineRequest.fulfilled, (state, action) => {
        state.incoming = state.incoming.filter(r => r.connectionId !== action.payload);
      })
      // Withdraw → remove from sent
      .addCase(withdrawRequest.fulfilled, (state, action) => {
        state.sent = state.sent.filter(r => r.connectionId !== action.payload);
      });
  },
});

export const { clearConnectionsError } = connectionsSlice.actions;
export default connectionsSlice.reducer;
