// Navigation types for the entire app
export type RootStackParamList = {
  Entry: undefined;
  NewsReader: undefined;
  LoginFlow: undefined;
  WeatherDashboard: undefined;
  ExpenseTracker: undefined;
  
  // Auth-related screens (used within LoginFlow)
  Login: undefined;
  Home: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
};

export type AppStackParamList = {
  Home: undefined;
  Profile?: undefined;
  Settings?: undefined;
};

// Navigation prop types for screens
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type LoginScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'Login'
>;

export type HomeScreenNavigationProp = NativeStackNavigationProp<
  AppStackParamList,
  'Home'
>;

// Route prop types for screens
import { RouteProp } from '@react-navigation/native';

export type LoginScreenRouteProp = RouteProp<AuthStackParamList, 'Login'>;
export type HomeScreenRouteProp = RouteProp<AppStackParamList, 'Home'>;

// Combined navigation and route props for easier use
export type LoginScreenProps = {
  navigation: LoginScreenNavigationProp;
  route: LoginScreenRouteProp;
};

export type HomeScreenProps = {
  navigation: HomeScreenNavigationProp;
  route: HomeScreenRouteProp;
};