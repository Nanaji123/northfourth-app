// ─── Root Stack ───────────────────────────────────────────────────────────────
export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
};

// ─── Auth Stack ───────────────────────────────────────────────────────────────
export type AuthStackParamList = {
  Intro: undefined;
  Login: undefined;
  SignUp: undefined;
};

// ─── Main Stack (wraps Tabs + pushable screens) ───────────────────────────────
export type MainStackParamList = {
  Tabs: undefined;
  CreatePost: undefined;
  DevProfileView: {user: NearbyUserType};
  ChatDetail: {
    chatId: string;
    userName: string;
    userRole: string;
    initials: string;
    color: string;
  };
  ConnectionRequests: undefined;
  Notifications: undefined;
  PostDetail: {postId: string};
  Connections: undefined;
  EditProfile: undefined;
  PrivacySecurity: undefined;
  Appearance: undefined;
  ConnectedApps: undefined;
  HelpSupport: undefined;
};

// ─── Tab Navigator ────────────────────────────────────────────────────────────
export type MainTabParamList = {
  Home: undefined;
  Nearby: undefined;
  ChatList: undefined;
  Profile: undefined;
};

// ─── Domain Types ─────────────────────────────────────────────────────────────
export type UserRole =
  | 'Developer'
  | 'Founder'
  | 'Designer'
  | 'Product Manager'
  | 'Engineer'
  | 'Investor'
  | 'Marketer';

export interface NearbyUserType {
  latitude: any;
  longitude: any;
  id: string;
  name: string;
  role: UserRole;
  skills: string[];
  distance: string;
  distanceKm: number;
  angle: number; // 0–360 degrees on radar
  initials: string;
  color: string;
  bio: string;
  githubUrl?: string;
  linkedinUrl?: string;
  posts: number;
  connections: number;
  connected: boolean;
  requestSent: boolean;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  initials: string;
  color: string;
  content: string;
  tags: string[];
  likes: number;
  comments: number;
  timestamp: string;
  liked: boolean;
}

export interface ChatConversation {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  initials: string;
  color: string;
  lastMessage: string;
  lastMessageTime: string;
  unread: number;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string; // 'me' or userId
  text: string;
  timestamp: string;
}
