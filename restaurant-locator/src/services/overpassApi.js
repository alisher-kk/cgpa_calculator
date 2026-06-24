import {
  OVERPASS_API_URL,
  REQUEST_TIMEOUT_MS,
  SEARCH_RADIUS_KM,
  SEARCH_RADIUS_METERS,
} from '../constants';
import { getDistanceKm } from '../utils/distance';

const RESTAURANT_AMENITIES = ['restaurant', 'fast_food', 'cafe'];

function buildOverpassQuery(latitude, longitude, radiusMeters) {
  const amenityFilters = RESTAURANT_AMENITIES.map(
    (amenity) => `
      node["amenity"="${amenity}"](around:${radiusMeters},${latitude},${longitude});
      way["amenity"="${amenity}"](around:${radiusMeters},${latitude},${longitude});
    `
  ).join('');

  return `
    [out:json][timeout:25];
    (
      ${amenityFilters}
    );
    out center tags;
  `;
}

function getElementCoordinates(element) {
  if (typeof element.lat === 'number' && typeof element.lon === 'number') {
    return { lat: element.lat, lon: element.lon };
  }

  if (element.center?.lat != null && element.center?.lon != null) {
    return { lat: element.center.lat, lon: element.center.lon };
  }

  return null;
}

function formatAddress(tags = {}) {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'],
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(', ') : 'Address not available';
}

function normalizeRestaurant(element, userLat, userLon) {
  const coordinates = getElementCoordinates(element);
  if (!coordinates) {
    return null;
  }

  const name = element.tags?.name?.trim();
  if (!name) {
    return null;
  }

  const distanceKm = getDistanceKm(
    userLat,
    userLon,
    coordinates.lat,
    coordinates.lon
  );

  if (distanceKm > SEARCH_RADIUS_KM) {
    return null;
  }

  return {
    id: `${element.type}-${element.id}`,
    name,
    amenity: element.tags?.amenity || 'restaurant',
    address: formatAddress(element.tags),
    cuisine: element.tags?.cuisine || null,
    phone: element.tags?.phone || element.tags?.['contact:phone'] || null,
    distanceKm,
    latitude: coordinates.lat,
    longitude: coordinates.lon,
  };
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchNearbyRestaurants(latitude, longitude) {
  if (
    typeof latitude !== 'number' ||
    typeof longitude !== 'number' ||
    Number.isNaN(latitude) ||
    Number.isNaN(longitude)
  ) {
    throw new Error('Invalid location coordinates.');
  }

  const query = buildOverpassQuery(
    latitude,
    longitude,
    SEARCH_RADIUS_METERS
  );

  let response;
  try {
    response = await fetchWithTimeout(
      OVERPASS_API_URL,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: `data=${encodeURIComponent(query)}`,
      },
      REQUEST_TIMEOUT_MS
    );
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Restaurant search timed out. Please try again.');
    }
    throw new Error('Unable to connect. Check your internet connection.');
  }

  if (!response.ok) {
    throw new Error(`Restaurant search failed (${response.status}). Try again later.`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Received an invalid response from the restaurant service.');
  }

  const elements = Array.isArray(payload.elements) ? payload.elements : [];
  const restaurantsById = new Map();

  for (const element of elements) {
    const restaurant = normalizeRestaurant(element, latitude, longitude);
    if (restaurant && !restaurantsById.has(restaurant.id)) {
      restaurantsById.set(restaurant.id, restaurant);
    }
  }

  return Array.from(restaurantsById.values()).sort(
    (a, b) => a.distanceKm - b.distanceKm
  );
}
