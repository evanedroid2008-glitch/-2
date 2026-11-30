import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SessionsListScreen } from '@/screens/sessions/SessionsListScreen';
import { SessionDetailScreen } from '@/screens/sessions/SessionDetailScreen';
import { MyBookingsScreen } from '@/screens/bookings/MyBookingsScreen';
import { WorkoutsListScreen } from '@/screens/workouts/WorkoutsListScreen';
import { AddWorkoutScreen } from '@/screens/workouts/AddWorkoutScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { colors } from '@/constants/theme';

export type SessionsStackParamList = {
  SessionsList: undefined;
  SessionDetail: { sessionId: string };
};

export type WorkoutsStackParamList = {
  WorkoutsList: undefined;
  AddWorkout: undefined;
};

export type AppTabParamList = {
  SessionsTab: undefined;
  BookingsTab: undefined;
  WorkoutsTab: undefined;
  ProfileTab: undefined;
};

const Tab = createBottomTabNavigator<AppTabParamList>();
const SessionsStackNav = createNativeStackNavigator<SessionsStackParamList>();
const WorkoutsStackNav = createNativeStackNavigator<WorkoutsStackParamList>();

function SessionsStackScreen() {
  return (
    <SessionsStackNav.Navigator screenOptions={{ headerShown: false }}>
      <SessionsStackNav.Screen name="SessionsList" component={SessionsListScreen} />
      <SessionsStackNav.Screen
        name="SessionDetail"
        component={SessionDetailScreen}
        options={{ headerShown: true, title: 'Деталі сесії', headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.textPrimary }}
      />
    </SessionsStackNav.Navigator>
  );
}

function WorkoutsStackScreen() {
  return (
    <WorkoutsStackNav.Navigator screenOptions={{ headerShown: false }}>
      <WorkoutsStackNav.Screen name="WorkoutsList" component={WorkoutsListScreen} />
      <WorkoutsStackNav.Screen
        name="AddWorkout"
        component={AddWorkoutScreen}
        options={{ headerShown: true, title: 'Новий результат', headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.textPrimary }}
      />
    </WorkoutsStackNav.Navigator>
  );
}

const TAB_ICONS: Record<keyof AppTabParamList, string> = {
  SessionsTab: '📅',
  BookingsTab: '🗓️',
  WorkoutsTab: '💪',
  ProfileTab: '👤',
};

export function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarIcon: () => (
          <Text style={{ fontSize: 18 }}>{TAB_ICONS[route.name as keyof AppTabParamList]}</Text>
        ),
      })}
    >
      <Tab.Screen name="SessionsTab" component={SessionsStackScreen} options={{ title: 'Розклад' }} />
      <Tab.Screen name="BookingsTab" component={MyBookingsScreen} options={{ title: 'Бронювання' }} />
      <Tab.Screen name="WorkoutsTab" component={WorkoutsStackScreen} options={{ title: 'Результати' }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Профіль' }} />
    </Tab.Navigator>
  );
}
