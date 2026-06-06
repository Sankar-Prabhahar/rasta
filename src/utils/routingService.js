/**
 * OSRM (Open Source Routing Machine) API Service
 * Uses the free public OSRM demo server for street-based routing
 * Note: For production, consider self-hosting or using a paid service
 */

const OSRM_BASE_URL = "https://router.project-osrm.org";

/**
 * Get route between two points following actual streets
 * @param {number} startLat
 * @param {number} startLng
 * @param {number} endLat
 * @param {number} endLng
 * @returns {Promise<{coordinates: Array, distance: number, duration: number}>}
 */
export const getRoute = async (startLat, startLng, endLat, endLng) => {
  const url = `${OSRM_BASE_URL}/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
      console.error("OSRM Error:", data);
      return null;
    }

    const route = data.routes[0];
    // OSRM returns coordinates as [lng, lat], we need [lat, lng] for Leaflet
    const coordinates = route.geometry.coordinates.map((coord) => [
      coord[1],
      coord[0],
    ]);

    return {
      coordinates,
      distance: route.distance / 1000, // Convert meters to km
      duration: route.duration / 60, // Convert seconds to minutes
    };
  } catch (error) {
    console.error("Routing API error:", error);
    return null;
  }
};

/**
 * Get optimized route through multiple waypoints (Trip API)
 * Uses OSRM's trip service which solves TSP
 * @param {Array<{lat: number, lng: number}>} waypoints
 * @returns {Promise<{coordinates: Array, distance: number, duration: number, orderedWaypoints: Array}>}
 */
export const getOptimizedTrip = async (waypoints) => {
  if (!waypoints || waypoints.length < 2) {
    return null;
  }

  // Format: lng,lat;lng,lat;...
  const coordsString = waypoints.map((wp) => `${wp.lng},${wp.lat}`).join(";");
  const url = `${OSRM_BASE_URL}/trip/v1/driving/${coordsString}?overview=full&geometries=geojson&roundtrip=false&source=first`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.code !== "Ok" || !data.trips || data.trips.length === 0) {
      console.error("OSRM Trip Error:", data);
      // Fallback to simple route if trip fails
      return await getMultiStopRoute(waypoints);
    }

    const trip = data.trips[0];
    const coordinates = trip.geometry.coordinates.map((coord) => [
      coord[1],
      coord[0],
    ]);

    // Get the optimized order from waypoints
    const orderedIndices = data.waypoints.map((wp) => wp.waypoint_index);
    const orderedWaypoints = orderedIndices.map((idx) => waypoints[idx]);

    return {
      coordinates,
      distance: trip.distance / 1000,
      duration: trip.duration / 60,
      orderedWaypoints,
    };
  } catch (error) {
    console.error("Trip API error:", error);
    return await getMultiStopRoute(waypoints);
  }
};

/**
 * Fallback: Get route through multiple stops in order
 * @param {Array<{lat: number, lng: number}>} waypoints
 */
export const getMultiStopRoute = async (waypoints) => {
  if (!waypoints || waypoints.length < 2) return null;

  const coordsString = waypoints.map((wp) => `${wp.lng},${wp.lat}`).join(";");
  const url = `${OSRM_BASE_URL}/route/v1/driving/${coordsString}?overview=full&geometries=geojson`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.code !== "Ok") {
      console.error("OSRM Multi-stop Error:", data);
      return null;
    }

    const route = data.routes[0];
    const coordinates = route.geometry.coordinates.map((coord) => [
      coord[1],
      coord[0],
    ]);

    return {
      coordinates,
      distance: route.distance / 1000,
      duration: route.duration / 60,
      orderedWaypoints: waypoints,
    };
  } catch (error) {
    console.error("Multi-stop API error:", error);
    return null;
  }
};
