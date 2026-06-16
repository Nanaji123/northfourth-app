import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Platform, StyleSheet, View} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import HomeScreen from '../screens/main/HomeScreen';
import NearbyScreen from '../screens/main/NearbyScreen';
import ChatListScreen from '../screens/main/ChatListScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import {useAppSelector} from '../store';
import {Colors} from '../theme/colors';
import {FontWeight} from '../theme/typography';
import {Spacing} from '../theme/spacing';
import {MainTabParamList} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TABS = [
  {name: 'Home' as const, icon: 'home', iconOutline: 'home-outline', label: 'Home', component: HomeScreen},
  {name: 'Nearby' as const, icon: 'radio', iconOutline: 'radio-outline', label: 'Nearby', component: NearbyScreen},
  {name: 'ChatList' as const, icon: 'chatbubbles', iconOutline: 'chatbubbles-outline', label: 'Chat', component: ChatListScreen},
  {name: 'Profile' as const, icon: 'person', iconOutline: 'person-outline', label: 'Profile', component: ProfileScreen},
];

const MainNavigator: React.FC = () => {
  const unreadCount = useAppSelector(s =>
    s.chat.conversations.reduce((acc, c) => acc + c.unread, 0),
  );

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.tabActive,
        tabBarInactiveTintColor: Colors.tabInactive,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}>
      {TABS.map(tab => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            tabBarLabel: tab.label,
            tabBarBadge: tab.name === 'ChatList' && unreadCount > 0 ? unreadCount : undefined,
            tabBarBadgeStyle: styles.badge,
            tabBarIcon: ({focused, color}) => (
              <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
                <Ionicons
                  name={focused ? tab.icon : tab.iconOutline}
                  size={22}
                  color={color}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceBorder,
    height: Platform.OS === 'ios' ? 88 : 68,
    paddingBottom: Platform.OS === 'ios' ? Spacing.lg : Spacing.sm,
    paddingTop: Spacing.sm,
    elevation: 0,
    shadowColor: 'transparent',
  },
  tabItem: {paddingTop: 0},
  iconWrap: {
    width: 46, height: 32,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: 12,
  },
  iconWrapActive: {backgroundColor: Colors.primaryLight},
  tabLabel: {
    fontSize: 11,
    fontWeight: FontWeight.semibold as any,
    marginTop: 4,
  },
  badge: {
    backgroundColor: Colors.error,
    fontSize: 10,
    marginTop: 2,
  },
});

export default MainNavigator;
