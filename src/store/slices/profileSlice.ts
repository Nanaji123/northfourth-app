import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { backendApi } from '../../api/backend';

export interface ProfileData {
  fullName: string;
  email: string;
  bio: string;
  role: string;
  avatarUrl: string | null;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  skills: string[];
  companyName: string;
  yearsOfExperience: number;
  availabilityStatus: string;
  postsCount: number;
  followersCount: number;
  followingCount: number;
}

interface ProfileState {
  data: ProfileData | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ProfileState = {
  data: null,
  isLoading: false,
  error: null,
};

export const fetchMyProfile = createAsyncThunk(
  'profile/fetchMyProfile',
  async (_, { rejectWithValue }) => {
    try {
      return await backendApi.getMyProfile();
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateMyProfile = createAsyncThunk(
  'profile/updateMyProfile',
  async ({ userId, data }: { userId: string; data: Record<string, any> }, { rejectWithValue }) => {
    try {
      return await backendApi.updateProfile(userId, data);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfileError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchMyProfile.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.data = action.payload;
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(updateMyProfile.fulfilled, (state, action) => {
        if (state.data) {
          state.data = { ...state.data, ...action.payload };
        }
      });
  },
});

export const { clearProfileError } = profileSlice.actions;
export default profileSlice.reducer;
