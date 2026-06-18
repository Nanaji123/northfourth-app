/**
 * nothfouth — Root Navigator
 * Structure:
 *   Splash → Auth (Intro, Login) → Main (Tabs + stack screens)
 */

import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { useAppSelector } from '../store';
import { backendApi } from '../api/backend';
import { PermissionsAndroid, Platform } from 'react-native';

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

  useEffect(() => {
    if (isAuthenticated) {
      const setupPushNotifications = async () => {
        try {
          if (Platform.OS === 'android' && Platform.Version >= 33) {
            const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
            if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
              console.warn('POST_NOTIFICATIONS permission denied');
              return;
            }
          }

          // Request permission (iOS)
          const authStatus = await messaging().requestPermission();
          const enabled =
            authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
            authStatus === messaging.AuthorizationStatus.PROVISIONAL;

          if (enabled || Platform.OS === 'android') {
            // Get FCM token
            const token = await messaging().getToken();
            if (token) {
              await backendApi.updateFcmToken(token);
            }
          }
        } catch (error) {
          console.warn('Push notification setup failed:', error);
        }
      };

      setupPushNotifications();

      // Listen to token refreshes
      const unsubscribeTokenRefresh = messaging().onTokenRefresh(async (token) => {
        try {
          await backendApi.updateFcmToken(token);
        } catch (error) {
          console.warn('Failed to update refreshed token:', error);
        }
      });

      // Handle foreground messages
      const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
        const title = remoteMessage.notification?.title || 'New Notification';
        const body = remoteMessage.notification?.body || '';

        // Create a channel (required for Android)
        const channelId = await notifee.createChannel({
          id: 'default_channel_id',
          name: 'Default Channel',
          importance: AndroidImportance.HIGH,
        });

        // Display a real notification banner
        await notifee.displayNotification({
          title,
          body,
          android: {
            channelId,
            importance: AndroidImportance.HIGH,
            pressAction: {
              id: 'default',
            },
          },
        });
      });

      return () => {
        unsubscribeTokenRefresh();
        unsubscribeForeground();
      };
    }
  }, [isAuthenticated]);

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
