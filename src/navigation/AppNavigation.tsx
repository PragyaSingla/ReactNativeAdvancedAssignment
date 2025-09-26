import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import EntryScreen from '../screens/EntryScreen';
import NewsReaderScreen from '../screens/NewsReaderScreen';
import LoginFlowScreen from '../screens/LoginFlowScreen';
import WeatherDashboardScreen from '../screens/WeatherDashboardScreen';
import ExpenseTrackerScreen from '../screens/ExpenseTrackerScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigation: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Entry"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen 
          name="Entry" 
          component={EntryScreen}
          options={{
            title: 'React Native Demo',
          }}
        />
        <Stack.Screen 
          name="NewsReader" 
          component={NewsReaderScreen}
          options={{
            title: 'News Reader',
          }}
        />
        <Stack.Screen 
          name="LoginFlow" 
          component={LoginFlowScreen}
          options={{
            title: 'JWT Authentication',
          }}
        />
        <Stack.Screen 
          name="WeatherDashboard" 
          component={WeatherDashboardScreen}
          options={{
            title: 'Weather Dashboard',
          }}
        />
        <Stack.Screen 
          name="ExpenseTracker" 
          component={ExpenseTrackerScreen}
          options={{
            title: 'Expense Tracker',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigation;