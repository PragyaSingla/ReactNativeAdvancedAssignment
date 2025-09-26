import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const WeatherSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      <SkeletonPlaceholder
        backgroundColor="#f0f0f0"
        highlightColor="#ffffff"
        speed={1200}
      >
        {/* Main Weather Card Skeleton */}
        <View style={styles.mainWeatherCard}>
          {/* Location */}
          <View style={styles.locationSkeleton} />
          <View style={styles.lastUpdatedSkeleton} />
          
          {/* Temperature and Icon */}
          <View style={styles.temperatureContainer}>
            <View style={styles.weatherIconSkeleton} />
            <View style={styles.temperatureSkeleton} />
          </View>
          
          {/* Condition and Description */}
          <View style={styles.conditionSkeleton} />
          <View style={styles.descriptionSkeleton} />
          <View style={styles.feelsLikeSkeleton} />
        </View>
        
        {/* Details Container Skeleton */}
        <View style={styles.detailsContainer}>
          {/* Section Title */}
          <View style={styles.sectionTitleSkeleton} />
          
          {/* Details Grid */}
          <View style={styles.detailsGrid}>
            <View style={styles.detailCard}>
              <View style={styles.detailIconSkeleton} />
              <View style={styles.detailLabelSkeleton} />
              <View style={styles.detailValueSkeleton} />
            </View>
            
            <View style={styles.detailCard}>
              <View style={styles.detailIconSkeleton} />
              <View style={styles.detailLabelSkeleton} />
              <View style={styles.detailValueSkeleton} />
            </View>
            
            <View style={styles.detailCard}>
              <View style={styles.detailIconSkeleton} />
              <View style={styles.detailLabelSkeleton} />
              <View style={styles.detailValueSkeleton} />
            </View>
          </View>
        </View>
        
        {/* Cache Info Skeleton */}
        <View style={styles.cacheInfoSkeleton} />
      </SkeletonPlaceholder>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
  },
  mainWeatherCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    alignItems: 'center',
  },
  locationSkeleton: {
    width: 180,
    height: 20,
    borderRadius: 4,
    marginBottom: 4,
  },
  lastUpdatedSkeleton: {
    width: 100,
    height: 14,
    borderRadius: 4,
    marginBottom: 16,
  },
  temperatureContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  weatherIconSkeleton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  temperatureSkeleton: {
    width: 120,
    height: 48,
    borderRadius: 4,
  },
  conditionSkeleton: {
    width: 140,
    height: 24,
    borderRadius: 4,
    marginBottom: 4,
  },
  descriptionSkeleton: {
    width: 160,
    height: 20,
    borderRadius: 4,
    marginBottom: 8,
  },
  feelsLikeSkeleton: {
    width: 120,
    height: 16,
    borderRadius: 4,
  },
  detailsContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitleSkeleton: {
    width: 140,
    height: 22,
    borderRadius: 4,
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
  detailIconSkeleton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginBottom: 8,
  },
  detailLabelSkeleton: {
    width: 60,
    height: 12,
    borderRadius: 4,
    marginBottom: 4,
  },
  detailValueSkeleton: {
    width: 50,
    height: 16,
    borderRadius: 4,
  },
  cacheInfoSkeleton: {
    width: '100%',
    height: 36,
    borderRadius: 8,
  },
});

export default WeatherSkeleton;