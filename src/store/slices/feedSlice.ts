import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Post} from '../../navigation/types';
import {Colors} from '../../theme/colors';

const MOCK_POSTS: Post[] = [
  {
    id: 'p1', userId: 'n2', userName: 'Priya Mehta', userRole: 'Founder',
    initials: 'PM', color: Colors.accent,
    content: 'Just closed our seed round! 🎉 18 months of grinding, 200+ investor rejections, and now we have the runway to build. If you\'re a founder still going through the grind — don\'t stop.',
    tags: ['#startup', '#fundraising', '#founder'],
    likes: 142, comments: 38, timestamp: '2m ago', liked: false,
  },
  {
    id: 'p2', userId: 'n1', userName: 'Arjun Sharma', userRole: 'Developer',
    initials: 'AS', color: Colors.primary,
    content: 'Hot take: React Native in 2025 is genuinely production-ready. We just shipped an app that serves 50k DAU with zero performance issues. The new architecture + Reanimated 3 is 🔥',
    tags: ['#reactnative', '#mobile', '#dev'],
    likes: 89, comments: 24, timestamp: '15m ago', liked: true,
  },
  {
    id: 'p3', userId: 'n3', userName: 'Rahul Dev', userRole: 'Designer',
    initials: 'RD', color: Colors.success,
    content: 'Unpopular opinion: most design systems are over-engineered. Start with 3 font sizes, 2 font weights, a primary color and a neutral scale. Ship something. Refine later.',
    tags: ['#design', '#ux', '#designsystems'],
    likes: 211, comments: 57, timestamp: '1h ago', liked: false,
  },
  {
    id: 'p4', userId: 'n5', userName: 'Karan Singh', userRole: 'Engineer',
    initials: 'KS', color: Colors.warning,
    content: 'Fine-tuned a Llama 3 model on domain-specific data today. The results are surprisingly good — 94% accuracy vs GPT-4\'s 91% on our eval set. Local models are catching up fast.',
    tags: ['#ml', '#llm', '#ai', '#python'],
    likes: 178, comments: 43, timestamp: '3h ago', liked: false,
  },
  {
    id: 'p5', userId: 'n4', userName: 'Sneha Joshi', userRole: 'Product Manager',
    initials: 'SJ', color: Colors.info,
    content: 'The best product decisions I\'ve made came from spending time with actual users, not staring at dashboards. Talk to 5 users a week. Every week. Non-negotiable.',
    tags: ['#product', '#ux', '#startup'],
    likes: 95, comments: 19, timestamp: '5h ago', liked: false,
  },
];

interface FeedState {
  posts: Post[];
  isLoading: boolean;
}

const initialState: FeedState = {
  posts: MOCK_POSTS,
  isLoading: false,
};

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    addPost(state, action: PayloadAction<Omit<Post, 'id' | 'likes' | 'comments' | 'timestamp' | 'liked'>>) {
      const newPost: Post = {
        ...action.payload,
        id: `p${Date.now()}`,
        likes: 0,
        comments: 0,
        timestamp: 'Just now',
        liked: false,
      };
      state.posts.unshift(newPost);
    },
    toggleLike(state, action: PayloadAction<string>) {
      const post = state.posts.find(p => p.id === action.payload);
      if (post) {
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
      }
    },
  },
});

export const {addPost, toggleLike} = feedSlice.actions;
export default feedSlice.reducer;
