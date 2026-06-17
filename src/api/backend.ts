import { supabase } from '../lib/supabase';
import { Platform } from 'react-native';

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

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `API Error: ${response.status}`);
  }

  return response.json();
};

export const backendApi = {
  // Posts
  getFeed: () => fetchWithAuth('/posts/feed'),
  createPost: (data: { content: string; tags: string[] }) => fetchWithAuth('/posts', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  toggleLikePost: (postId: string) => fetchWithAuth(`/posts/${postId}/like`, { method: 'POST' }),
  getComments: (postId: string) => fetchWithAuth(`/posts/${postId}/comments`),
  addComment: (postId: string, content: string) => fetchWithAuth(`/posts/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  }),

  // Users
  getNearbyUsers: (lat: number, lng: number, radius = 50000) =>
    fetchWithAuth(`/users/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),

  // Connections
  sendConnectionRequest: (receiverId: string) => fetchWithAuth('/connections/request', {
    method: 'POST',
    body: JSON.stringify({ receiver_id: receiverId }),
  }),
  updateConnectionRequest: (connectionId: string, status: 'accepted' | 'rejected') =>
    fetchWithAuth(`/connections/${connectionId}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
};
