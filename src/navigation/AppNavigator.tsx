import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { DashboardScreen }    from '../screens/Dashboard';
import { ActivityScreen }     from '../screens/Activity';
import { CoachScreen }        from '../screens/Coach';
import { MapTrackerScreen }   from '../screens/MapTracker';
import { AchievementsScreen } from '../screens/Achievements';
import { ProfileScreen }      from '../screens/Profile';

const Tab = createBottomTabNavigator();

const TABS = [
  { name: 'Home',         icon: '🏠', component: DashboardScreen },
  { name: 'Activity',     icon: '🏃', component: ActivityScreen },
  { name: 'Coach',        icon: '🤖', component: CoachScreen },
  { name: 'Map',          icon: '🗺️', component: MapTrackerScreen },
  { name: 'Achievements', icon: '🏆', component: AchievementsScreen },
  { name: 'Profile',      icon: '👤', component: ProfileScreen },
];

export function AppNavigator() {
  const { theme: t } = useTheme();
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: t.tabBar,
            borderTopColor: t.tabBorder,
            height: 64,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarActiveTintColor: t.accent,
          tabBarInactiveTintColor: t.textMuted,
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
          tabBarIcon: ({ focused }) => {
            const tab = TABS.find((tb) => tb.name === route.name);
            return (
              <View style={{
                width: 36, height: 28, alignItems: 'center', justifyContent: 'center',
                backgroundColor: focused ? t.accent + '22' : 'transparent',
                borderRadius: 10,
              }}>
                <Text style={{ fontSize: 17 }}>{tab?.icon}</Text>
              </View>
            );
          },
        })}
      >
        {TABS.map((tab) => (
          <Tab.Screen key={tab.name} name={tab.name} component={tab.component} />
        ))}
      </Tab.Navigator>
    </NavigationContainer>
  );
}
