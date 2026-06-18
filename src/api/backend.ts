import { supabase } from '../lib/supabase';

// ADB reverse tunnel: `adb reverse tcp:3000 tcp:3000`
// This maps localhost:3000 on the device → localhost:3000 on your Mac over USB.
// Much more reliable than Wi-Fi IP — works regardless of network changes.
export const API_URL = 'http://localhost:3000/api';

const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // Temporarily log the token so you can copy it for Postman
  if (token) {
    console.log(`\n🔑 JWT Token for Postman:\n${token}\n`);
  }

  console.log(`[API Request] ${options.method || 'GET'} ${endpoint}`);

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error(`[API Error] ${endpoint}:`, errorData);
    throw new Error(errorData.error || `API Error: ${response.status}`);
  }

  const data = await response.json();
  console.log(`[API Response] ${endpoint}:`, JSON.stringify(data, null, 2));
  return data;
};

export const backendApi = {
  // ── Posts ──────────────────────────────────────────────────────────────────
  getFeed: () => fetchWithAuth('/posts/feed'),

  createPost: (data: { content: string; tags: string[] }) =>
    fetchWithAuth('/posts', { method: 'POST', body: JSON.stringify(data) }),

  toggleLikePost: (postId: string) =>
    fetchWithAuth(`/posts/${postId}/like`, { method: 'POST' }),

  getComments: (postId: string) =>
    fetchWithAuth(`/posts/${postId}/comments`),

  addComment: (postId: string, content: string) =>
    fetchWithAuth(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  getUserPosts: (userId: string) =>
    fetchWithAuth(`/posts/user/${userId}`),

  // ── Users ──────────────────────────────────────────────────────────────────
  getMyProfile: () => fetchWithAuth('/users/me/profile'),

  getProfile: (userId: string) => fetchWithAuth(`/users/${userId}`),

  updateProfile: (userId: string, data: Record<string, any>) =>
    fetchWithAuth(`/users/${userId}`, { method: 'PUT', body: JSON.stringify(data) }),

  updateFcmToken: (token: string) =>
    fetchWithAuth('/users/me/fcm-token', {
      method: 'PUT',
      body: JSON.stringify({ fcm_token: token }),
    }),

  updateLocation: (latitude: number, longitude: number) =>
    fetchWithAuth('/users/me/location', {
      method: 'PUT',
      body: JSON.stringify({ latitude, longitude }),
    }),

  getNearbyUsers: (lat: number, lng: number, radius = 50000) =>
    fetchWithAuth(`/users/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),

  searchUsers: (query: string) =>
    fetchWithAuth(`/users/search?q=${encodeURIComponent(query)}`),

  getSuggestedUsers: () => fetchWithAuth('/users/suggested'),

  // ── Connections ────────────────────────────────────────────────────────────
  sendConnectionRequest: (receiverId: string) =>
    fetchWithAuth('/connections/request', {
      method: 'POST',
      body: JSON.stringify({ receiver_id: receiverId }),
    }),

  getConnectionRequests: () => fetchWithAuth('/connections/requests'),

  getMyConnections: () => fetchWithAuth('/connections/my'),

  acceptConnectionRequest: (connectionId: string) =>
    fetchWithAuth(`/connections/${connectionId}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'accepted' }),
    }),

  declineConnectionRequest: (connectionId: string) =>
    fetchWithAuth(`/connections/${connectionId}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'rejected' }),
    }),

  withdrawConnectionRequest: (connectionId: string) =>
    fetchWithAuth(`/connections/${connectionId}`, { method: 'DELETE' }),

  // ── Notifications ──────────────────────────────────────────────────────────
  getNotifications: () => fetchWithAuth('/notifications'),

  getUnreadNotificationsCount: () => fetchWithAuth('/notifications/unread-count'),

  markAllNotificationsRead: () =>
    fetchWithAuth('/notifications/read-all', { method: 'PUT' }),

  // ── Conversations & Chat ───────────────────────────────────────────────────
  getConversations: () => fetchWithAuth('/conversations'),

  startConversation: (receiverId: string) =>
    fetchWithAuth('/conversations', {
      method: 'POST',
      body: JSON.stringify({ receiver_id: receiverId }),
    }),

  getMessages: (conversationId: string) =>
    fetchWithAuth(`/conversations/${conversationId}/messages`),

  sendMessage: (conversationId: string, content: string) =>
    fetchWithAuth(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
};
