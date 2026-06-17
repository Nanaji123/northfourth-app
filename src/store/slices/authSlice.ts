import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {storage} from '../../utils/storage';
import {supabase} from '../../lib/supabase';

// ─── Types ───────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  hasSeenIntro: boolean;
  isLoading: boolean;
  isHydrated: boolean; // true once AsyncStorage has been read
  error: string | null;
}

// ─── Initial State ───────────────────────────────────────────────────────────
const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  hasSeenIntro: false,
  isLoading: false,
  isHydrated: false,
  error: null,
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/** Called from SplashScreen to restore session from AsyncStorage */
export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  const [hasSeenIntro, { data: { session } }] = await Promise.all([
    storage.getHasSeenIntro(),
    supabase.auth.getSession(),
  ]);

  if (session && session.user) {
    const user: User = {
      id: session.user.id,
      name: session.user.user_metadata?.full_name || 'User',
      email: session.user.email || '',
      avatar: session.user.user_metadata?.avatar_url,
    };
    return { token: session.access_token, user, hasSeenIntro };
  }
  return { token: null, user: null, hasSeenIntro };
});

/** Called from LoginScreen */
export const loginUser = createAsyncThunk(
  'auth/login',
  async (
    credentials: {email: string; password: string},
    {rejectWithValue},
  ) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) return rejectWithValue(error.message);
      if (!data.session) return rejectWithValue('Session could not be established');

      const user: User = {
        id: data.user.id,
        name: data.user.user_metadata?.full_name || 'User',
        email: data.user.email || '',
        avatar: data.user.user_metadata?.avatar_url,
      };

      return {token: data.session.access_token, user};
    } catch (error: any) {
      return rejectWithValue(error.message || 'Login failed');
    }
  },
);

/** Called from SignUpScreen */
export const registerUser = createAsyncThunk(
  'auth/register',
  async (
    data: {
      email: string;
      password: string;
      name: string;
      role?: string;
      bio?: string;
      goals?: string;
      githubUrl?: string;
      linkedinUrl?: string;
      avatarUrl?: string;
      skills?: string[];
      companyName?: string;
      yearsOfExperience?: string;
      availabilityStatus?: string;
      timezone?: string;
      portfolioUrl?: string;
    },
    {rejectWithValue},
  ) => {
    try {
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.name,
            role: data.role,
            bio: data.bio,
            goals: data.goals,
            github_url: data.githubUrl,
            linkedin_url: data.linkedinUrl,
            avatar_url: data.avatarUrl,
            skills: data.skills,
            company_name: data.companyName,
            years_of_experience: data.yearsOfExperience ? parseInt(data.yearsOfExperience) : null,
            availability_status: data.availabilityStatus,
            timezone: data.timezone,
            portfolio_url: data.portfolioUrl,
          }
        }
      });

      if (error) return rejectWithValue(error.message);
      if (!authData.session) return rejectWithValue('Signup successful, but please confirm your email.');

      const user: User = {
        id: authData.user!.id,
        name: authData.user!.user_metadata?.full_name || data.name,
        email: authData.user!.email || data.email,
      };

      return {token: authData.session.access_token, user};
    } catch (error: any) {
      return rejectWithValue(error.message || 'Registration failed');
    }
  },
);

/** Called from ProfileScreen logout button */
export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await supabase.auth.signOut();
  await storage.clearAll();
});

// ─── Slice ────────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setHasSeenIntro(state) {
      state.hasSeenIntro = true;
      storage.setHasSeenIntro(); // fire-and-forget
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    // Hydrate
    builder
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        const {token, user, hasSeenIntro} = action.payload;
        state.token = token;
        state.user = user as User | null;
        state.isAuthenticated = !!token;
        state.hasSeenIntro = hasSeenIntro;
        state.isHydrated = true;
      })
      .addCase(hydrateAuth.rejected, state => {
        state.isHydrated = true; // even on failure, mark hydrated
      });

    // Login
    builder
      .addCase(loginUser.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(
        loginUser.fulfilled,
        (state, action: PayloadAction<{token: string; user: User}>) => {
          state.isLoading = false;
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.isAuthenticated = true;
        },
      )
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Register
    builder
      .addCase(registerUser.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(
        registerUser.fulfilled,
        (state, action: PayloadAction<{token: string; user: User}>) => {
          state.isLoading = false;
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.isAuthenticated = true;
        },
      )
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Logout
    builder.addCase(logoutUser.fulfilled, () => initialState);
  },
});

export const {setHasSeenIntro, clearError} = authSlice.actions;
export default authSlice.reducer;
