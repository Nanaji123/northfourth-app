import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import {Post} from '../../navigation/types';
import {backendApi} from '../../api/backend';

export const fetchFeed = createAsyncThunk('feed/fetchFeed', async (_, {rejectWithValue}) => {
  try {
    const data = await backendApi.getFeed();
    return data;
  } catch (error: any) {
    return rejectWithValue(error.message);
  }
});

export const createPost = createAsyncThunk('feed/createPost', async (postData: {content: string, tags: string[]}, {rejectWithValue}) => {
  try {
    const data = await backendApi.createPost(postData);
    return data;
  } catch (error: any) {
    return rejectWithValue(error.message);
  }
});

export const toggleLikePost = createAsyncThunk('feed/toggleLikePost', async (postId: string, {rejectWithValue}) => {
  try {
    const data = await backendApi.toggleLikePost(postId);
    return { postId, liked: data.liked };
  } catch (error: any) {
    return rejectWithValue(error.message);
  }
});

interface FeedState {
  posts: Post[];
  isLoading: boolean;
  error: string | null;
}

const initialState: FeedState = {
  posts: [],
  isLoading: false,
  error: null,
};

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    incrementCommentCount(state, action: PayloadAction<string>) {
      const post = state.posts.find(p => p.id === action.payload);
      if (post) { post.comments += 1; }
    },
    decrementCommentCount(state, action: PayloadAction<string>) {
      const post = state.posts.find(p => p.id === action.payload);
      if (post && post.comments > 0) { post.comments -= 1; }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchFeed.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts = action.payload;
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.posts.unshift(action.payload);
      })
      .addCase(toggleLikePost.fulfilled, (state, action) => {
        const post = state.posts.find(p => p.id === action.payload.postId);
        if (post) {
          // Calculate delta based on old state
          const wasLiked = post.liked;
          post.liked = action.payload.liked;
          if (wasLiked && !post.liked) post.likes -= 1;
          else if (!wasLiked && post.liked) post.likes += 1;
        }
      });
  },
});

export const { incrementCommentCount, decrementCommentCount } = feedSlice.actions;
export default feedSlice.reducer;
