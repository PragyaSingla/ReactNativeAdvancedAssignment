import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from 'react-native-geolocation-service';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import WeatherSkeleton from '../components/WeatherSkeleton';

type WeatherDashboardNavigationProp = NativeStackNavigationProp<RootStackParamList, 'WeatherDashboard'>;

interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  feelsLike: number;
  icon: string;
  timestamp: number;
}

const OPENWEATHER_API_KEY = 'get_your_free_api_key_from_openweathermap.org'; // Replace with your actual API key
const WEATHER_CACHE_KEY = '@weather_cache';
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

const WeatherDashboardScreen: React.FC = () => {
  const navigation = useNavigation<WeatherDashboardNavigationProp>();
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);

  // Request location permission
  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'Weather app needs access to your location to show local weather.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        return new Promise((resolve) => {
          Geolocation.requestAuthorization('whenInUse').then((result) => {
            resolve(result === 'granted');
          });
        });
      }
    } catch (error) {
      console.error('Permission error:', error);
      return false;
    }
  };

  // Get current position
  const getCurrentPosition = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => resolve(position),
        (error) => reject(error),
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    });
  };

  // Fetch weather data from API
  const fetchWeatherData = async (latitude: number, longitude: number): Promise<WeatherData> => {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Weather data fetch failed');
    }
    
    const data = await response.json();
    
    return {
      location: `${data.name}, ${data.sys.country}`,
      temperature: Math.round(data.main.temp),
      condition: data.weather[0].main,
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
      pressure: data.main.pressure,
      feelsLike: Math.round(data.main.feels_like),
      icon: data.weather[0].icon,
      timestamp: Date.now(),
    };
  };

  // Load cached weather data
  const loadCachedWeatherData = async (): Promise<WeatherData | null> => {
    try {
      const cachedData = await AsyncStorage.getItem(WEATHER_CACHE_KEY);
      if (cachedData) {
        const parsedData: WeatherData = JSON.parse(cachedData);
        const isExpired = Date.now() - parsedData.timestamp > CACHE_DURATION;
        
        if (!isExpired) {
          console.log('Using cached weather data');
          return parsedData;
        } else {
          console.log('Cached weather data expired');
          await AsyncStorage.removeItem(WEATHER_CACHE_KEY);
        }
      }
    } catch (error) {
      console.error('Error loading cached weather data:', error);
    }
    return null;
  };

  // Save weather data to cache
  const saveCachedWeatherData = async (data: WeatherData): Promise<void> => {
    try {
      await AsyncStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(data));
      console.log('Weather data cached successfully');
    } catch (error) {
      console.error('Error saving weather data to cache:', error);
    }
  };

  // Get weather data with location
  const getWeatherData = async (useCache = true): Promise<void> => {
    try {
      setError(null);

      // Try to load cached data first
      if (useCache) {
        const cachedData = await loadCachedWeatherData();
        if (cachedData) {
          setWeatherData(cachedData);
          setLoading(false);
          return;
        }
      }

      // Request location permission
      const hasPermission = await requestLocationPermission();
      setLocationPermission(hasPermission);

      if (!hasPermission) {
        throw new Error('Location permission denied');
      }

      // Get current position
      const position = await getCurrentPosition();
      const { latitude, longitude } = position.coords;

      // Fetch weather data
      const weather = await fetchWeatherData(latitude, longitude);
      
      // Save to cache and update state
      await saveCachedWeatherData(weather);
      setWeatherData(weather);
      
    } catch (error: any) {
      console.error('Error getting weather data:', error);
      
      let errorMessage = 'Unable to get weather data';
      if (error.message.includes('permission')) {
        errorMessage = 'Location permission is required to show weather';
      } else if (error.message.includes('network') || error.message.includes('fetch')) {
        errorMessage = 'Network error. Please check your internet connection';
      } else if (error.code === 2) {
        errorMessage = 'Unable to get your location. Please check location services';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Refresh handler
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    getWeatherData(false);
  }, []);

  // Retry handler
  const handleRetry = () => {
    setLoading(true);
    getWeatherData(false);
  };

  // Go back handler
  const handleGoBack = () => {
    navigation.goBack();
  };

  // Initialize weather data on component mount
  useEffect(() => {
    getWeatherData();
  }, []);

  // Get weather condition emoji
  const getWeatherEmoji = (condition: string, icon: string): string => {
    const iconMap: Record<string, string> = {
      '01d': '☀️', '01n': '🌙',
      '02d': '⛅', '02n': '⛅',
      '03d': '☁️', '03n': '☁️',
      '04d': '☁️', '04n': '☁️',
      '09d': '🌧️', '09n': '🌧️',
      '10d': '🌦️', '10n': '🌦️',
      '11d': '⛈️', '11n': '⛈️',
      '13d': '🌨️', '13n': '🌨️',
      '50d': '🌫️', '50n': '🌫️',
    };
    return iconMap[icon] || '🌤️';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Weather Dashboard</Text>
        </View>
        <WeatherSkeleton />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Weather Dashboard</Text>
        </View>
        
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>🌩️</Text>
          <Text style={styles.errorTitle}>Oops!</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          
          {locationPermission === false && (
            <Text style={styles.errorHint}>
              Please enable location permission in your device settings and try again.
            </Text>
          )}
          
          <TouchableOpacity onPress={handleRetry} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!weatherData) {
    return null;
  }

  const cacheAge = Math.floor((Date.now() - weatherData.timestamp) / (1000 * 60));
  const cacheStatus = cacheAge < 1 ? 'Just now' : `${cacheAge} min${cacheAge !== 1 ? 's' : ''} ago`;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Weather Dashboard</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.weatherContainer}>
          {/* Main Weather Card */}
          <View style={styles.mainWeatherCard}>
            <View style={styles.locationContainer}>
              <Text style={styles.location}>📍 {weatherData.location}</Text>
              <Text style={styles.lastUpdated}>Updated {cacheStatus}</Text>
            </View>
            
            <View style={styles.temperatureContainer}>
              <Text style={styles.weatherEmoji}>
                {getWeatherEmoji(weatherData.condition, weatherData.icon)}
              </Text>
              <Text style={styles.temperature}>{weatherData.temperature}°C</Text>
            </View>
            
            <Text style={styles.condition}>{weatherData.condition}</Text>
            <Text style={styles.description}>{weatherData.description}</Text>
            <Text style={styles.feelsLike}>Feels like {weatherData.feelsLike}°C</Text>
          </View>

          {/* Weather Details */}
          <View style={styles.detailsContainer}>
            <Text style={styles.sectionTitle}>Weather Details</Text>
            
            <View style={styles.detailsGrid}>
              <View style={styles.detailCard}>
                <Text style={styles.detailIcon}>💧</Text>
                <Text style={styles.detailLabel}>Humidity</Text>
                <Text style={styles.detailValue}>{weatherData.humidity}%</Text>
              </View>
              
              <View style={styles.detailCard}>
                <Text style={styles.detailIcon}>💨</Text>
                <Text style={styles.detailLabel}>Wind Speed</Text>
                <Text style={styles.detailValue}>{weatherData.windSpeed} km/h</Text>
              </View>
              
              <View style={styles.detailCard}>
                <Text style={styles.detailIcon}>📊</Text>
                <Text style={styles.detailLabel}>Pressure</Text>
                <Text style={styles.detailValue}>{weatherData.pressure} hPa</Text>
              </View>
            </View>
          </View>

          {/* Cache Info */}
          <View style={styles.cacheInfo}>
            <Text style={styles.cacheText}>
              🔄 Auto-refresh every 15 minutes • Pull down to refresh
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e8ed',
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 15,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  scrollView: {
    flex: 1,
  },
  weatherContainer: {
    padding: 20,
  },
  mainWeatherCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  locationContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  location: {
    fontSize: 16,
    color: '#4a5568',
    fontWeight: '600',
    marginBottom: 4,
  },
  lastUpdated: {
    fontSize: 12,
    color: '#718096',
  },
  temperatureContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  weatherEmoji: {
    fontSize: 48,
    marginRight: 12,
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  condition: {
    fontSize: 20,
    fontWeight: '600',
    color: '#4a5568',
    marginBottom: 4,
  },
  description: {
    fontSize: 16,
    color: '#718096',
    textTransform: 'capitalize',
    marginBottom: 8,
  },
  feelsLike: {
    fontSize: 14,
    color: '#a0aec0',
  },
  detailsContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2d3748',
    marginBottom: 16,
  },
  detailsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f7fafc',
    borderRadius: 12,
    marginHorizontal: 4,
  },
  detailIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 4,
    textAlign: 'center',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2d3748',
    textAlign: 'center',
  },
  cacheInfo: {
    backgroundColor: '#e6fffa',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  cacheText: {
    fontSize: 12,
    color: '#38a169',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e53e3e',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    color: '#4a5568',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 24,
  },
  errorHint: {
    fontSize: 14,
    color: '#718096',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default WeatherDashboardScreen;