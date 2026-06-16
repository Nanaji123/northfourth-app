import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {NearbyUserType} from '../../navigation/types';
import {Colors} from '../../theme/colors';

const MOCK_NEARBY: NearbyUserType[] = [
  {
    id: 'n1', name: 'Arjun Sharma', role: 'Developer',
    skills: ['React Native', 'Node.js', 'TypeScript'],
    distance: '0.2 km', distanceKm: 0.2, angle: 45,
    initials: 'AS', color: Colors.primary,
    bio: 'Full-stack dev building consumer apps. Love open source & coffee.',
    githubUrl: 'github.com/arjun', posts: 12, connections: 48,
    connected: false, requestSent: false,
  },
  {
    id: 'n2', name: 'Priya Mehta', role: 'Founder',
    skills: ['Product Strategy', 'B2B SaaS', 'Fundraising'],
    distance: '0.5 km', distanceKm: 0.5, angle: 120,
    initials: 'PM', color: Colors.accent,
    bio: 'Building my 2nd startup in EdTech. YC W24 alum.',
    linkedinUrl: 'linkedin.com/priya', posts: 34, connections: 210,
    connected: false, requestSent: false,
  },
  {
    id: 'n3', name: 'Rahul Dev', role: 'Designer',
    skills: ['UI/UX', 'Figma', 'Design Systems'],
    distance: '0.8 km', distanceKm: 0.8, angle: 200,
    initials: 'RD', color: Colors.success,
    bio: 'Product designer passionate about accessibility & motion.',
    githubUrl: 'github.com/rahuldev', posts: 8, connections: 95,
    connected: true, requestSent: false,
  },
  {
    id: 'n4', name: 'Sneha Joshi', role: 'Product Manager',
    skills: ['Agile', 'Roadmapping', 'Analytics'],
    distance: '1.1 km', distanceKm: 1.1, angle: 280,
    initials: 'SJ', color: Colors.info,
    bio: 'PM at a Series B startup. Data-driven & user-obsessed.',
    linkedinUrl: 'linkedin.com/sneha', posts: 21, connections: 130,
    connected: false, requestSent: false,
  },
  {
    id: 'n5', name: 'Karan Singh', role: 'Engineer',
    skills: ['Python', 'Machine Learning', 'MLOps'],
    distance: '1.4 km', distanceKm: 1.4, angle: 330,
    initials: 'KS', color: Colors.warning,
    bio: 'ML engineer working on LLMs. Open to collabs.',
    githubUrl: 'github.com/karan', posts: 5, connections: 72,
    connected: false, requestSent: false,
  },
];

interface NearbyState {
  users: NearbyUserType[];
  isScanning: boolean;
  scanComplete: boolean;
}

const initialState: NearbyState = {
  users: MOCK_NEARBY,
  isScanning: false,
  scanComplete: false,
};

const nearbySlice = createSlice({
  name: 'nearby',
  initialState,
  reducers: {
    startScan(state) {
      state.isScanning = true;
      state.scanComplete = false;
    },
    scanComplete(state) {
      state.isScanning = false;
      state.scanComplete = true;
    },
    sendConnectRequest(state, action: PayloadAction<string>) {
      const user = state.users.find(u => u.id === action.payload);
      if (user) {user.requestSent = true;}
    },
    acceptConnection(state, action: PayloadAction<string>) {
      const user = state.users.find(u => u.id === action.payload);
      if (user) {user.connected = true; user.requestSent = false;}
    },
    cancelRequest(state, action: PayloadAction<string>) {
      const user = state.users.find(u => u.id === action.payload);
      if (user) {user.requestSent = false;}
    },
  },
});

export const {startScan, scanComplete, sendConnectRequest, acceptConnection, cancelRequest} = nearbySlice.actions;
export default nearbySlice.reducer;
