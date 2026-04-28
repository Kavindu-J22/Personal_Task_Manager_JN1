import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';
import { LayoutDashboard, Settings } from 'lucide-react-native';

// Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import TaskFormScreen from '../screens/TaskFormScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// ─── App Tabs Navigator ──────────────────────────────────────────────────────
const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.textLight,
      tabBarStyle: {
        height: 60,
        paddingBottom: 10,
        paddingTop: 8,
      },
    }}
  >
    <Tab.Screen
      name="Dashboard"
      component={DashboardScreen}
      options={{
        tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
      }}
    />
    <Tab.Screen
      name="Settings"
      component={DashboardScreen} // Placeholder for settings
      options={{
        tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
      }}
    />
  </Tab.Navigator>
);

// ─── Main Navigator ─────────────────────────────────────────────────────────
const AppNavigator = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null; // Or a splash screen

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen 
            name="TaskForm" 
            component={TaskFormScreen} 
            options={{ presentation: 'modal' }} 
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
