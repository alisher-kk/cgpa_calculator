import { StyleSheet, Text, View } from 'react-native';
import { formatDistance } from '../utils/distance';

function formatAmenity(amenity) {
  return amenity.replace('_', ' ');
}

export default function RestaurantCard({ restaurant }) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.name}>{restaurant.name}</Text>
        <Text style={styles.distance}>{formatDistance(restaurant.distanceKm)}</Text>
      </View>

      <Text style={styles.meta}>
        {formatAmenity(restaurant.amenity)}
        {restaurant.cuisine ? ` · ${restaurant.cuisine}` : ''}
      </Text>

      <Text style={styles.address}>{restaurant.address}</Text>

      {restaurant.phone ? (
        <Text style={styles.phone}>{restaurant.phone}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  name: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  distance: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e85d04',
  },
  meta: {
    marginTop: 6,
    fontSize: 13,
    color: '#666666',
    textTransform: 'capitalize',
  },
  address: {
    marginTop: 8,
    fontSize: 14,
    color: '#444444',
    lineHeight: 20,
  },
  phone: {
    marginTop: 6,
    fontSize: 13,
    color: '#2563eb',
  },
});
