/**
 * nothfouth — Root Navigator
 * Structure:
 *   Splash → Auth (Intro, Login) → Main (Tabs + stack screens)
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '../store';

import SplashScreen from '../screens/SplashScreen';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import CreatePostScreen from '../screens/CreatePostScreen';
import DevProfileViewScreen from '../screens/DevProfileViewScreen';
import ChatDetailScreen from '../screens/ChatDetailScreen';
import ConnectionRequestsScreen from '../screens/ConnectionRequestsScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import PostDetailScreen from '../screens/PostDetailScreen';
import ConnectionsScreen from '../screens/main/ConnectionsScreen';

import EditProfileScreen from '../screens/settings/EditProfileScreen';
import PrivacySecurityScreen from '../screens/settings/PrivacySecurityScreen';
import AppearanceScreen from '../screens/settings/AppearanceScreen';
import ConnectedAppsScreen from '../screens/settings/ConnectedAppsScreen';
import HelpSupportScreen from '../screens/settings/HelpSupportScreen';

import { RootStackParamList, MainStackParamList } from './types';

// ─── Root Stack (Splash / Auth / Main) ───────────────────────────────────────
const Root = createNativeStackNavigator<RootStackParamList>();

// ─── Main Stack (Tabs + push-able screens) ───────────────────────────────────
const Main = createNativeStackNavigator<MainStackParamList>();

const MainStack: React.FC = () => (
  <Main.Navigator screenOptions={{ headerShown: false }}>
    <Main.Screen name="Tabs" component={MainNavigator} />
    <Main.Screen
      name="CreatePost"
      component={CreatePostScreen}
      options={{ animation: 'slide_from_bottom' }}
    />
    <Main.Screen
      name="DevProfileView"
      component={DevProfileViewScreen}
      options={{ animation: 'slide_from_right' }}
    />
    <Main.Screen
      name="ChatDetail"
      component={ChatDetailScreen}
      options={{ animation: 'slide_from_right' }}
    />
    <Main.Screen
      name="ConnectionRequests"
      component={ConnectionRequestsScreen}
      options={{ animation: 'slide_from_right' }}
    />
    <Main.Screen
      name="Notifications"
      component={NotificationsScreen}
      options={{ animation: 'slide_from_bottom' }}
    />
    <Main.Screen
      name="PostDetail"
      component={PostDetailScreen}
      options={{ animation: 'slide_from_right' }}
    />
    <Main.Screen
      name="Connections"
      component={ConnectionsScreen}
      options={{ animation: 'slide_from_right' }}
    />
    <Main.Screen name="EditProfile" component={EditProfileScreen} options={{ animation: 'slide_from_right' }} />
    <Main.Screen name="PrivacySecurity" component={PrivacySecurityScreen} options={{ animation: 'slide_from_right' }} />
    <Main.Screen name="Appearance" component={AppearanceScreen} options={{ animation: 'slide_from_right' }} />
    <Main.Screen name="ConnectedApps" component={ConnectedAppsScreen} options={{ animation: 'slide_from_right' }} />
    <Main.Screen name="HelpSupport" component={HelpSupportScreen} options={{ animation: 'slide_from_right' }} />
  </Main.Navigator>
);

// ─── App Navigator ────────────────────────────────────────────────────────────
const AppNavigator: React.FC = () => {
  const { isHydrated, isAuthenticated } = useAppSelector(state => state.auth);

  return (
    <Root.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      {!isHydrated ? (
        <Root.Screen name="Splash" component={SplashScreen} />
      ) : isAuthenticated ? (
        <Root.Screen name="Main" component={MainStack} />
      ) : (
        <Root.Screen name="Auth" component={AuthNavigator} />
      )}
    </Root.Navigator>
  );
};

export default AppNavigator;
