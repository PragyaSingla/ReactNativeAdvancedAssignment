import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type EntryScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Entry'>;

const EntryScreen: React.FC = () => {
  const navigation = useNavigation<EntryScreenNavigationProp>();

  const handleNewsReaderPress = () => {
    navigation.navigate('NewsReader');
  };

  const handleLoginFlowPress = () => {
    navigation.navigate('LoginFlow');
  };

  const handleWeatherDashboardPress = () => {
    navigation.navigate('WeatherDashboard');
  };

  const handleExpenseTrackerPress = () => {
    navigation.navigate('ExpenseTracker');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>React Native Demo</Text>
          <Text style={styles.subtitle}>Choose a mini project to explore</Text>
        </View>

        {/* Project Cards */}
        <View style={styles.projectsContainer}>
          
          {/* News Reader Project */}
          <TouchableOpacity
            style={[styles.projectCard, styles.newsCard]}
            onPress={handleNewsReaderPress}
            activeOpacity={0.8}
          >
            <View style={styles.cardContent}>
              <View style={styles.iconContainer}>
                <Text style={styles.icon}>📰</Text>
              </View>
              <Text style={styles.cardTitle}>News Reader</Text>
              <Text style={styles.cardDescription}>
                Browse latest news with API integration, caching, and pull-to-refresh functionality
              </Text>
              <View style={styles.featuresList}>
                <Text style={styles.feature}>• News API Integration</Text>
                <Text style={styles.feature}>• Local Caching</Text>
                <Text style={styles.feature}>• Pull to Refresh</Text>
                <Text style={styles.feature}>• Modern UI Design</Text>
              </View>
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.cardButton}>Explore News →</Text>
            </View>
          </TouchableOpacity>

          {/* Login Flow Project */}
          <TouchableOpacity
            style={[styles.projectCard, styles.loginCard]}
            onPress={handleLoginFlowPress}
            activeOpacity={0.8}
          >
            <View style={styles.cardContent}>
              <View style={styles.iconContainer}>
                <Text style={styles.icon}>🔐</Text>
              </View>
              <Text style={styles.cardTitle}>JWT Authentication</Text>
              <Text style={styles.cardDescription}>
                Secure login system with JWT tokens, encrypted storage, and auto-login
              </Text>
              <View style={styles.featuresList}>
                <Text style={styles.feature}>• JWT Token Authentication</Text>
                <Text style={styles.feature}>• Encrypted Storage</Text>
                <Text style={styles.feature}>• Auto-login</Text>
                <Text style={styles.feature}>• Protected Routes</Text>
              </View>
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.cardButton}>Try Login →</Text>
            </View>
          </TouchableOpacity>

          {/* Weather Dashboard Project */}
          <TouchableOpacity
            style={[styles.projectCard, styles.weatherCard]}
            onPress={handleWeatherDashboardPress}
            activeOpacity={0.8}
          >
            <View style={styles.cardContent}>
              <View style={styles.iconContainer}>
                <Text style={styles.icon}>🌤️</Text>
              </View>
              <Text style={styles.cardTitle}>Weather Dashboard</Text>
              <Text style={styles.cardDescription}>
                Location-based weather app with geolocation and skeleton loading
              </Text>
              <View style={styles.featuresList}>
                <Text style={styles.feature}>• Geolocation & Permissions</Text>
                <Text style={styles.feature}>• OpenWeatherMap API</Text>
                <Text style={styles.feature}>• Skeleton Loading</Text>
                <Text style={styles.feature}>• 15-minute Caching</Text>
              </View>
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.cardButton}>Check Weather →</Text>
            </View>
          </TouchableOpacity>

          {/* Expense Tracker Project */}
          <TouchableOpacity
            style={[styles.projectCard, styles.expenseCard]}
            onPress={handleExpenseTrackerPress}
            activeOpacity={0.8}
          >
            <View style={styles.cardContent}>
              <View style={styles.iconContainer}>
                <Text style={styles.icon}>💰</Text>
              </View>
              <Text style={styles.cardTitle}>Expense Tracker</Text>
              <Text style={styles.cardDescription}>
                Track expenses with SQLite database, charts, and backup functionality
              </Text>
              <View style={styles.featuresList}>
                <Text style={styles.feature}>• SQLite Local Database</Text>
                <Text style={styles.feature}>• Pie Chart Analytics</Text>
                <Text style={styles.feature}>• Backup & Restore</Text>
                <Text style={styles.feature}>• Category Management</Text>
              </View>
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.cardButton}>Track Expenses →</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Built with React Native & TypeScript</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
  },
  projectsContainer: {
    flex: 1,
    gap: 20,
  },
  projectCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  newsCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  loginCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#34C759',
  },
  weatherCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
  },
  expenseCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#AF52DE',
  },
  cardContent: {
    flex: 1,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 48,
    textAlign: 'center',
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 12,
  },
  cardDescription: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  featuresList: {
    marginBottom: 20,
  },
  feature: {
    fontSize: 14,
    color: '#555555',
    marginBottom: 6,
    paddingLeft: 8,
  },
  cardFooter: {
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  cardButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  footerText: {
    fontSize: 14,
    color: '#999999',
    fontStyle: 'italic',
  },
});

export default EntryScreen;