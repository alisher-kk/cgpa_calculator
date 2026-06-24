import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import RestaurantCard from './src/components/RestaurantCard';
import { fetchNearbyRestaurants } from './src/services/overpassApi';
import { SEARCH_RADIUS_KM } from './src/constants';

export default function App() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [locationLabel, setLocationLabel] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const loadNearbyRestaurants = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission is required to find nearby restaurants.');
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = position.coords;
      setLocationLabel(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);

      const results = await fetchNearbyRestaurants(latitude, longitude);
      setRestaurants(results);
      setHasSearched(true);
    } catch (err) {
      setRestaurants([]);
      setError(err.message || 'Something went wrong while searching for restaurants.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const renderEmptyState = () => {
    if (loading) {
      return null;
    }

    if (error) {
      return (
        <View style={styles.centerBox}>
          <Text style={styles.errorTitle}>Unable to load restaurants</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => loadNearbyRestaurants(false)}>
            <Text style={styles.primaryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (hasSearched) {
      return (
        <View style={styles.centerBox}>
          <Text style={styles.emptyTitle}>No restaurants found</Text>
          <Text style={styles.emptyText}>
            No restaurants were found within {SEARCH_RADIUS_KM} km of your location.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.centerBox}>
        <Text style={styles.emptyTitle}>Find restaurants near you</Text>
        <Text style={styles.emptyText}>
          Tap the button below to search for restaurants, cafes, and fast food within a{' '}
          {SEARCH_RADIUS_KM} km radius using free OpenStreetMap data.
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.title}>Restaurant Locator</Text>
        <Text style={styles.subtitle}>Nearby places within {SEARCH_RADIUS_KM} km</Text>
        {locationLabel ? (
          <Text style={styles.location}>Your location: {locationLabel}</Text>
        ) : null}
      </View>

      <FlatList
        data={restaurants}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RestaurantCard restaurant={item} />}
        contentContainerStyle={[
          styles.listContent,
          restaurants.length === 0 && styles.listContentEmpty,
        ]}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadNearbyRestaurants(true)}
            enabled={hasSearched && !loading}
          />
        }
      />

      {loading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#e85d04" />
          <Text style={styles.loadingText}>Searching nearby restaurants...</Text>
        </View>
      ) : null}

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => loadNearbyRestaurants(false)}
          disabled={loading}
        >
          <Text style={styles.primaryButtonText}>
            {hasSearched ? 'Refresh Search' : 'Find Nearby Restaurants'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.apiNote}>Powered by OpenStreetMap (free, no API key)</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#ececec',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1a1a1a',
  },
  subtitle: {
    marginTop: 4,
    fontSize: 15,
    color: '#666666',
  },
  location: {
    marginTop: 8,
    fontSize: 12,
    color: '#888888',
  },
  listContent: {
    padding: 16,
    paddingBottom: 120,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  centerBox: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  emptyText: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
    color: '#666666',
    textAlign: 'center',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#b42318',
    textAlign: 'center',
  },
  errorText: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
    color: '#666666',
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#ececec',
  },
  primaryButton: {
    backgroundColor: '#e85d04',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  apiNote: {
    marginTop: 8,
    fontSize: 11,
    color: '#888888',
    textAlign: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#444444',
    textAlign: 'center',
  },
});
