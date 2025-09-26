# Weather Dashboard Setup Instructions

## Getting Your OpenWeatherMap API Key

To use the Weather Dashboard, you need to get a free API key from OpenWeatherMap:

1. **Visit OpenWeatherMap**: Go to [https://openweathermap.org/api](https://openweathermap.org/api)

2. **Sign Up**: Create a free account if you don't have one

3. **Get API Key**: 
   - Log in to your account
   - Go to "API Keys" section
   - Copy your API key

4. **Update the Code**: Replace the API key in `/src/screens/WeatherDashboardScreen.tsx`:
   ```typescript
   const OPENWEATHER_API_KEY = 'your_actual_api_key_here';
   ```

## API Key Features (Free Tier)
- 1,000 API calls per day
- Current weather data
- Weather forecasts
- Weather maps
- Weather alerts

## Example API Response
The app fetches data from: `https://api.openweathermap.org/data/2.5/weather`

Response includes:
- Temperature (Celsius)
- Weather condition & description
- Humidity percentage
- Wind speed
- Atmospheric pressure
- "Feels like" temperature

## Caching System
- Weather data is cached for 15 minutes
- Automatic revalidation after cache expires
- Pull-to-refresh for manual updates
- Offline support with cached data

## Permissions Required
- **Android**: `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`
- **iOS**: `NSLocationWhenInUseUsageDescription`

The app automatically requests these permissions when first accessing the Weather Dashboard.