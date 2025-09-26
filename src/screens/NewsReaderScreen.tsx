import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

// NewsAPI.org free API - replace with your own API key
const NEWS_API_KEY = 'c759b8c279534fb3bc82a7d1aac444d5'; // Get free API key from https://newsapi.org/
const NEWS_API_URL = 'https://newsapi.org/v2/top-headlines';

// Alternative free API (no key required): https://jsonplaceholder.typicode.com/posts
const FALLBACK_API_URL = 'https://jsonplaceholder.typicode.com/posts';

// Cache configuration
const CACHE_KEY = 'news_cache';
const CACHE_EXPIRY_TIME = 10 * 60 * 1000; // 10 minutes in milliseconds

interface NewsArticle {
  id: string;
  title: string;
  description?: string;
  url?: string;
  urlToImage?: string;
  publishedAt?: string;
  source?: {
    name: string;
  };
}

interface CacheData {
  data: NewsArticle[];
  timestamp: number;
}

const NewsReaderScreen: React.FC = () => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);
  const navigation = useNavigation();

  // Check if cache is valid
  const isCacheValid = (timestamp: number): boolean => {
    return Date.now() - timestamp < CACHE_EXPIRY_TIME;
  };

  // Load cached data
  const loadCachedData = async (): Promise<NewsArticle[] | null> => {
    try {
      const cachedData = await AsyncStorage.getItem(CACHE_KEY);
      if (cachedData) {
        const parsed: CacheData = JSON.parse(cachedData);
        if (isCacheValid(parsed.timestamp)) {
          console.log('Loading data from cache');
          setLastFetchTime(parsed.timestamp);
          return parsed.data;
        } else {
          console.log('Cache expired');
          // Remove expired cache
          await AsyncStorage.removeItem(CACHE_KEY);
        }
      }
    } catch (error) {
      console.error('Error loading cached data:', error);
    }
    return null;
  };

  // Save data to cache
  const saveCacheData = async (data: NewsArticle[]): Promise<void> => {
    try {
      const cacheData: CacheData = {
        data,
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
      setLastFetchTime(cacheData.timestamp);
      console.log('Data saved to cache');
    } catch (error) {
      console.error('Error saving to cache:', error);
    }
  };

  // Fetch news from API
  const fetchNews = async (isRefresh = false, forceRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Check cache first if not forcing refresh
      if (!forceRefresh && !isRefresh) {
        const cachedData = await loadCachedData();
        if (cachedData) {
          setNews(cachedData);
          setLoading(false);
          return;
        }
      }

      // Try NewsAPI first (requires API key)
      let response;
      try {
        response = await fetch(`${NEWS_API_URL}?country=us&apiKey=${NEWS_API_KEY}`);
        
        if (!response.ok) {
          throw new Error('NewsAPI request failed');
        }
      } catch (apiError) {
        console.log('NewsAPI failed, using fallback API');
        // Fallback to JSONPlaceholder (free, no key required)
        response = await fetch(FALLBACK_API_URL);
      }

      const data = await response.json();
      
      let articles: NewsArticle[] = [];
      
      if (data.articles) {
        // NewsAPI format
        articles = data.articles.map((article: any, index: number) => ({
          id: article.url || `news-${index}`,
          title: article.title,
          description: article.description,
          url: article.url,
          urlToImage: article.urlToImage,
          publishedAt: article.publishedAt,
          source: article.source,
        }));
      } else if (Array.isArray(data)) {
        // JSONPlaceholder format (fallback)
        articles = data.slice(0, 20).map((post: any) => ({
          id: post.id.toString(),
          title: post.title,
          description: post.body,
          source: { name: 'Sample News' },
        }));
      }

      setNews(articles);
      await saveCacheData(articles);
    } catch (error) {
      console.error('Error fetching news:', error);
      Alert.alert(
        'Error',
        'Failed to fetch news. Please check your internet connection.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch news on component mount
  useEffect(() => {
    fetchNews();
  }, []);

  // Handle pull to refresh
  const handleRefresh = () => {
    fetchNews(true, true);
  };

  // Render individual news item
  const renderNewsItem = ({ item }: { item: NewsArticle }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      {item.description && (
        <Text style={styles.cardText} numberOfLines={3}>
          {item.description}
        </Text>
      )}
      {item.source && (
        <Text style={styles.sourceText}>Source: {item.source.name}</Text>
      )}
      {item.publishedAt && (
        <Text style={styles.dateText}>
          {new Date(item.publishedAt).toLocaleDateString()}
        </Text>
      )}
    </View>
  );

  // Loading state
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading news...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <View style={styles.content}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Latest News</Text>
          <View style={styles.placeholder} />
        </View>

        <Text style={styles.subtitle}>Stay updated with breaking news</Text>
        
        {/* Cache status indicator */}
        {lastFetchTime > 0 && (
          <View style={styles.cacheInfo}>
            <Text style={styles.cacheText}>
              Last updated: {new Date(lastFetchTime).toLocaleTimeString()}
              {isCacheValid(lastFetchTime) ? ' (Cached)' : ' (Refreshing...)'}
            </Text>
          </View>
        )}
        
        <FlatList
          data={news}
          renderItem={renderNewsItem}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#007AFF']}
              tintColor="#007AFF"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No news available</Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  backButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  backButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  placeholder: {
    width: 60, // Same as back button to center title
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    flex: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 10,
  },
  cardText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 8,
  },
  sourceText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#999999',
    fontStyle: 'italic',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  cacheInfo: {
    backgroundColor: '#e8f4fd',
    padding: 8,
    borderRadius: 5,
    marginBottom: 15,
    alignItems: 'center',
  },
  cacheText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
});

export default NewsReaderScreen;