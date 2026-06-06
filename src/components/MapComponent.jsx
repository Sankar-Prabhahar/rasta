import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { getRoute } from '../utils/routingService';

// Fix for default Leaflet marker icons not showing in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom icons for different states
const createCustomIcon = (color, size = 30) => L.divIcon({
    className: 'custom-marker',
    html: `<div style="
        background: ${color};
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        color: white;
        font-size: 12px;
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size/2, size/2]
});

// Initial Bounds for DNH
const DNH_CENTER = [20.2762, 73.0083];
const ZOOM_LEVEL = 12;

// Component to handle map view updates
const AutoFitBounds = ({ bounds }) => {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [bounds, map]);
  return null;
};

// Zoom to current segment during navigation
const FocusCurrentSegment = ({ fromCoords, toCoords, isNavigating }) => {
  const map = useMap();
  useEffect(() => {
    if (isNavigating && fromCoords && toCoords) {
      const bounds = [fromCoords, toCoords];
      map.fitBounds(bounds, { padding: [80, 80], maxZoom: 15 });
    }
  }, [fromCoords, toCoords, isNavigating, map]);
  return null;
};

const MapComponent = ({ routeData, onMarkerClick, isNavigating, currentStopIndex }) => {
  const routeCoordinates = routeData?.coordinates || [];
  const stops = routeData?.stops || [];
  const [currentSegmentRoute, setCurrentSegmentRoute] = useState([]);

  // Get previous and current location for navigation segment
  const hubLocation = { lat: DNH_CENTER[0], lng: DNH_CENTER[1] };
  const previousLocation = currentStopIndex === 0 
    ? hubLocation 
    : stops[currentStopIndex - 1] || hubLocation;
  const currentLocation = stops[currentStopIndex] || null;

  // Fetch route for current segment when navigating
  useEffect(() => {
    const fetchSegmentRoute = async () => {
      if (isNavigating && currentLocation && previousLocation) {
        const result = await getRoute(
          previousLocation.lat, previousLocation.lng,
          currentLocation.lat, currentLocation.lng
        );
        if (result) {
          setCurrentSegmentRoute(result.coordinates);
        }
      } else {
        setCurrentSegmentRoute([]);
      }
    };
    fetchSegmentRoute();
  }, [isNavigating, currentStopIndex, currentLocation?.lat, currentLocation?.lng]);

  // Calculate bounds for overview
  const overviewBounds = routeCoordinates.length > 0 
    ? routeCoordinates 
    : stops.filter(s => s.lat && s.lng).map(s => [s.lat, s.lng]);

  return (
    <div className="w-full h-full relative">
      <MapContainer 
        center={DNH_CENTER} 
        zoom={ZOOM_LEVEL} 
        scrollWheelZoom={true} 
        className="w-full h-full z-0"
        zoomControl={false}
      >
        <LayersControl position="topright">
          {/* Standard Map */}
          <LayersControl.BaseLayer name="Street Map">
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          
          {/* Satellite Map - Default when navigating */}
          <LayersControl.BaseLayer checked={isNavigating} name="Satellite">
            <TileLayer
              attribution='&copy; Esri'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>

          {/* Hybrid (Satellite + Labels) */}
          <LayersControl.BaseLayer checked={!isNavigating} name="Hybrid">
            <TileLayer
              attribution='&copy; Esri'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>
        </LayersControl>

        {/* Labels overlay for satellite view */}
        {isNavigating && (
          <TileLayer
            url="https://stamen-tiles.a.ssl.fastly.net/toner-labels/{z}/{x}/{y}.png"
            opacity={0.7}
          />
        )}

        {/* Starting Hub Marker */}
        <Marker 
          position={DNH_CENTER}
          icon={createCustomIcon('#6366f1', 35)}
          eventHandlers={{
            click: () => onMarkerClick && onMarkerClick({ lat: DNH_CENTER[0], lng: DNH_CENTER[1], address: 'Silvassa Central Hub' })
          }}
        >
          <Popup>
            <div className="text-gray-900 font-bold">🏢 Silvassa Hub</div>
            <div className="text-gray-600 text-xs">Starting Point</div>
          </Popup>
        </Marker>

        {/* Full Route Path - Show in overview mode */}
        {!isNavigating && routeCoordinates.length > 0 && (
          <>
            <Polyline 
              positions={routeCoordinates} 
              color="#00ff88" 
              weight={14} 
              opacity={0.25}
              lineCap="round"
              lineJoin="round"
            />
            <Polyline 
              positions={routeCoordinates} 
              color="#00cc66" 
              weight={5} 
              opacity={1}
              lineCap="round"
              lineJoin="round"
            />
          </>
        )}

        {/* Current Segment Route - Show in navigation mode */}
        {isNavigating && currentSegmentRoute.length > 0 && (
          <>
            {/* Glow effect */}
            <Polyline 
              positions={currentSegmentRoute} 
              color="#ff6b35" 
              weight={16} 
              opacity={0.3}
              lineCap="round"
              lineJoin="round"
            />
            {/* Main route line */}
            <Polyline 
              positions={currentSegmentRoute} 
              color="#ff6b35" 
              weight={6} 
              opacity={1}
              lineCap="round"
              lineJoin="round"
            />
          </>
        )}

        {/* Destination Markers */}
        {stops.map((stop, index) => {
          if (!stop.lat || !stop.lng) return null;
          
          const isCompleted = isNavigating && index < currentStopIndex;
          const isCurrent = isNavigating && index === currentStopIndex;
          const isPending = !isNavigating || index > currentStopIndex;
          
          let markerColor = '#ef4444'; // Red for pending
          if (isCompleted) markerColor = '#22c55e'; // Green for done
          if (isCurrent) markerColor = '#ff6b35'; // Orange for current
          
          return (
            <Marker 
              key={index} 
              position={[stop.lat, stop.lng]}
              icon={createCustomIcon(markerColor, isCurrent ? 40 : 30)}
              eventHandlers={{
                click: () => onMarkerClick && onMarkerClick(stop)
              }}
            >
              <Popup>
                <div className="text-gray-900 font-bold">
                  {isCompleted ? '✅' : isCurrent ? '📍' : '📦'} Stop {index + 1}
                </div>
                <div className="text-gray-600 text-xs">{stop.address}</div>
                <div className="text-gray-500 text-xs mt-1">ETA: {stop.eta}</div>
              </Popup>
            </Marker>
          );
        })}

        {/* Auto fit bounds */}
        {!isNavigating && overviewBounds.length > 0 && <AutoFitBounds bounds={overviewBounds} />}
        
        {/* Focus on current segment during navigation */}
        {isNavigating && currentLocation && (
          <FocusCurrentSegment 
            fromCoords={[previousLocation.lat, previousLocation.lng]}
            toCoords={[currentLocation.lat, currentLocation.lng]}
            isNavigating={isNavigating}
          />
        )}

      </MapContainer>
      
      {/* Map Info Badge */}
      <div className="absolute top-4 left-4 z-[1000] bg-black/70 backdrop-blur-md text-white px-3 py-2 rounded-lg text-xs border border-white/10">
        {isNavigating ? (
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
            <span>Navigating to Stop {currentStopIndex + 1}</span>
          </div>
        ) : (
          <span>Region: DNH • {stops.length} Stops</span>
        )}
      </div>
    </div>
  );
};

export default MapComponent;
