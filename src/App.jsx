import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import MapComponent from './components/MapComponent';
import StatsPanel from './components/StatsPanel';
import StreetViewModal from './components/StreetViewModal';
import HistoryPanel from './components/HistoryPanel';
import { getOptimizedTrip } from './utils/routingService';
import { saveRouteHistory } from './utils/supabaseService';
import { dijkstra } from './utils/dijkstra';
import { dnhGraph, getPathCoordinates } from './data/mockData';

function App() {
  const [routeData, setRouteData] = useState(null);
  const [optimizationMode, setOptimizationMode] = useState('time');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const handleStartNavigation = () => {
    if (isNavigating) {
      // Toggle off - return to overview (don't reset index to preserve completed state)
      setIsNavigating(false);
      // Don't reset currentStopIndex here - keep it so we know delivery is complete
    } else {
      // Start navigation from first stop
      setIsNavigating(true);
      setCurrentStopIndex(0);
    }
  };

  // Reset everything for a new route
  const handleResetRoute = () => {
    setRouteData(null);
    setIsNavigating(false);
    setCurrentStopIndex(0);
  };

  const handleMarkDone = async () => {
    const stops = routeData?.stops || [];
    const newIndex = currentStopIndex + 1;
    
    if (currentStopIndex < stops.length) {
      setCurrentStopIndex(newIndex);
      
      // If all stops completed, save to history
      if (newIndex >= stops.length) {
        try {
          console.log('=== SAVING TO SUPABASE ===');
          
          // If stats don't exist, calculate them based on stops
          let stats = routeData?.stats;
          if (!stats || !stats.distance) {
            // Calculate approximate distance from stops
            let totalDistance = 0;
            const hubLat = 20.2762, hubLng = 73.0083;
            let prevLat = hubLat, prevLng = hubLng;
            
            for (const stop of stops) {
              if (stop.lat && stop.lng) {
                const dLat = stop.lat - prevLat;
                const dLng = stop.lng - prevLng;
                const dist = Math.sqrt(dLat * dLat + dLng * dLng) * 111; // km approx
                totalDistance += dist;
                prevLat = stop.lat;
                prevLng = stop.lng;
              }
            }
            
            const timeMultiplier = optimizationMode === 'time' ? 2.5 : optimizationMode === 'eco' ? 4 : 3;
            const fuelMultiplier = optimizationMode === 'eco' ? 0.06 : 0.08;
            
            stats = {
              distance: `${totalDistance.toFixed(2)} km`,
              time: `${Math.round(totalDistance * timeMultiplier)} mins`,
              fuel: `${(totalDistance * fuelMultiplier).toFixed(1)} L`,
              co2: `${(totalDistance * fuelMultiplier * 2.3).toFixed(1)} kg`,
              savings: `₹${Math.round(totalDistance * 10)}`
            };
            
            console.log('Calculated stats from stops:', stats);
          }
          
          const saveData = {
            stats: stats,
            stops: routeData?.stops || [],
            coordinates: routeData?.coordinates || [],
            optimizationMode
          };
          
          console.log('Save data being sent:', saveData);
          
          await saveRouteHistory(saveData);
          alert('✅ Route saved to history successfully!');
        } catch (err) {
          console.error('Failed to save route:', err);
          alert('❌ Failed to save route: ' + (err.message || JSON.stringify(err)));
        }
      }
    }
  };

  // Manual save function for testing
  const handleManualSave = async () => {
    if (!routeData || !routeData.stops?.length) {
      alert('No route data to save. Please optimize a route first.');
      return;
    }
    
    try {
      console.log('Manually saving route...', routeData);
      await saveRouteHistory({
        ...routeData,
        optimizationMode
      });
      alert('✅ Route saved to history!');
    } catch (err) {
      console.error('Save error:', err);
      alert('❌ Error: ' + JSON.stringify(err, null, 2));
    }
  };

  const handleLoadRoute = (loadedRouteData) => {
    setRouteData(loadedRouteData);
    setIsNavigating(false);
    setCurrentStopIndex(0);
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    
    try {
      // Check if we have uploaded stops
      if (routeData?.stops?.length > 0) {
        console.log("Optimizing for uploaded stops using OSRM:", routeData.stops);
        
        const startLoc = { lat: 20.2762, lng: 73.0083 }; // Silvassa Hub
        
        // Build waypoints array starting from hub
        const waypoints = [
          startLoc,
          ...routeData.stops.map(s => ({ lat: s.lat, lng: s.lng, address: s.address }))
        ];
        
        // Get optimized route via OSRM (real street routing)
        const routeResult = await getOptimizedTrip(waypoints);
        
        if (routeResult) {
          // Stats multipliers based on mode
          let speedFactor = 1.0; // Affects time
          let fuelMultiplier = 0.08; // L/km
          
          if (optimizationMode === 'time') {
            speedFactor = 0.9; // Faster driving
            fuelMultiplier = 0.10;
          } else if (optimizationMode === 'eco') {
            speedFactor = 1.2; // Slower, eco driving
            fuelMultiplier = 0.06;
          }

          const adjustedTime = routeResult.duration * speedFactor;
          const fuel = routeResult.distance * fuelMultiplier;

          const newStats = {
            distance: `${routeResult.distance.toFixed(2)} km`,
            time: `${Math.round(adjustedTime)} mins`,
            fuel: `${fuel.toFixed(1)} L`,
            co2: `${(fuel * 2.3).toFixed(1)} kg`,
            savings: `₹${Math.round(routeResult.distance * 10)}`
          };

          // Update stops with ETAs based on optimized order
          const now = new Date();
          let cumulativeTime = 0;
          const avgTimePerStop = adjustedTime / (routeResult.orderedWaypoints?.length || 1);
          
          const updatedStops = (routeResult.orderedWaypoints || routeData.stops).slice(1).map((wp, i) => {
            cumulativeTime += avgTimePerStop;
            const eta = new Date(now.getTime() + cumulativeTime * 60000);
            return {
              ...wp,
              address: wp.address || routeData.stops[i]?.address || `Stop ${i + 1}`,
              eta: eta.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
            };
          });

          setRouteData({
            coordinates: routeResult.coordinates,
            stats: newStats,
            stops: updatedStops
          });
        } else {
          alert("Could not calculate street route. Check your internet connection.");
        }
        
      } else {
        // Fallback to Mock Data Graph if no file uploaded
        console.log("Using mock graph data");
        const startNode = 'silvassa_hub';
        const endNode = 'khanvel_resort'; 

        const result = dijkstra(dnhGraph, startNode, endNode);

        if (result) {
          const coordinates = getPathCoordinates(result.path);
          
          let timeMultiplier = 2; 
          let fuelMultiplier = 0.1; 
          
          if (optimizationMode === 'time') {
            timeMultiplier = 1.8; 
            fuelMultiplier = 0.12; 
          } else if (optimizationMode === 'eco') {
            timeMultiplier = 2.4; 
            fuelMultiplier = 0.07; 
          } 

          const mockStats = {
            distance: `${result.distance} km`,
            time: `${Math.round(result.distance * timeMultiplier)} mins`, 
            fuel: `${(result.distance * fuelMultiplier).toFixed(1)} L`,
            co2: `${(result.distance * fuelMultiplier * 2.3).toFixed(1)} kg`,
            savings: `₹${Math.round(result.distance * 8)}`
          };

          const mockStops = [
            { address: 'Silvassa Hub (Start)', eta: '10:00 AM', lat: 20.2762, lng: 73.0083 },
            ...result.path.slice(1).map(id => ({
              address: dnhGraph.nodes[id].label,
              eta: '10:30 AM', 
              lat: dnhGraph.nodes[id].lat,
              lng: dnhGraph.nodes[id].lng
            }))
          ];

          setRouteData({
            coordinates,
            stats: mockStats,
            stops: mockStops
          });
        } else {
          alert("No path found!");
        }
      }
    } catch (error) {
      console.error("Optimization error:", error);
      alert("Error during optimization. Please try again.");
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-background overflow-hidden text-white">
      {/* Left Sidebar */}
      <Sidebar 
        setRouteData={setRouteData} 
        setOptimizationMode={setOptimizationMode} 
        optimizationMode={optimizationMode}
        onOptimize={handleOptimize}
        isOptimizing={isOptimizing}
        onOpenHistory={() => setIsHistoryOpen(true)}
      />

      {/* Main Map Area */}
      <div className="flex-1 relative z-0">
        <MapComponent 
          routeData={routeData} 
          onMarkerClick={setSelectedLocation}
          isNavigating={isNavigating}
          currentStopIndex={currentStopIndex}
        />
      </div>

      {/* Right Stats Panel */}
      <StatsPanel 
        routeData={routeData} 
        isNavigating={isNavigating}
        currentStopIndex={currentStopIndex}
        onStartNavigation={handleStartNavigation}
        onMarkDone={handleMarkDone}
      />

      {/* Street View Modal */}
      {selectedLocation && (
        <StreetViewModal 
          location={selectedLocation} 
          onClose={() => setSelectedLocation(null)} 
        />
      )}

      {/* History Panel */}
      <HistoryPanel 
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onLoadRoute={handleLoadRoute}
      />
    </div>
  );
}

export default App;
