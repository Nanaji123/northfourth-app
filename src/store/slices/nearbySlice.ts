import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {NearbyUserType} from '../../navigation/types';
import {backendApi} from '../../api/backend';

export const fetchNearbyUsers = createAsyncThunk(
  'nearby/fetchNearbyUsers', 
  async ({lat, lng}: {lat: number, lng: number}, {rejectWithValue}) => {
    try {
      const data = await backendApi.getNearbyUsers(lat, lng);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const sendConnectRequest = createAsyncThunk(
  'nearby/sendConnectRequest',
  async (userId: string, {rejectWithValue}) => {
    try {
      await backendApi.sendConnectionRequest(userId);
      return userId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const respondToConnection = createAsyncThunk(
  'nearby/respondToConnection',
  async ({connectionId, status, userId}: {connectionId: string, status: 'accepted' | 'rejected', userId: string}, {rejectWithValue}) => {
    try {
      await backendApi.updateConnectionRequest(connectionId, status);
      return {userId, status};
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

interface NearbyState {
  users: NearbyUserType[];
  isScanning: boolean;
  scanComplete: boolean;
  error: string | null;
}

const initialState: NearbyState = {
  users: [],
  isScanning: false,
  scanComplete: false,
  error: null,
};

const nearbySlice = createSlice({
  name: 'nearby',
  initialState,
  reducers: {
    startScan(state) {
      state.isScanning = true;
      state.scanComplete = false;
      state.error = null;
    },
    scanComplete(state) {
      state.isScanning = false;
      state.scanComplete = true;
    },
    cancelRequest(state, action: PayloadAction<string>) {
      const user = state.users.find(u => u.id === action.payload);
      if (user) {user.requestSent = false;}
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchNearbyUsers.pending, state => {
        state.isScanning = true;
        state.error = null;
      })
      .addCase(fetchNearbyUsers.fulfilled, (state, action) => {
        state.users = action.payload;
        state.isScanning = false;
        state.scanComplete = true;
      })
      .addCase(fetchNearbyUsers.rejected, (state, action) => {
        state.isScanning = false;
        state.scanComplete = true;
        state.error = action.payload as string;
      })
      .addCase(sendConnectRequest.fulfilled, (state, action) => {
        const user = state.users.find(u => u.id === action.payload);
        if (user) {
          user.requestSent = true;
        }
      })
      .addCase(respondToConnection.fulfilled, (state, action) => {
        if (action.payload.status === 'accepted') {
          const user = state.users.find(u => u.id === action.payload.userId);
          if (user) {
            user.connected = true;
            user.requestSent = false;
          }
        }
      });
  }
});

export const {startScan, scanComplete, cancelRequest} = nearbySlice.actions;
export default nearbySlice.reducer;
