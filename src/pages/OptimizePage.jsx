import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import MapComponent from '../components/MapComponent';
import StatsPanel from '../components/StatsPanel';
import StreetViewModal from '../components/StreetViewModal';
import HistoryPanel from '../components/HistoryPanel';
import { getOptimizedTrip } from '../utils/routingService';
import { saveRouteHistory } from '../utils/supabaseService';
import { dijkstra } from '../utils/dijkstra';
import { dnhGraph, getPathCoordinates } from '../data/mockData';
import { BarChart3, Truck } from 'lucide-react';

function OptimizePage() {
  const [routeData, setRouteData] = useState(null);
  const [optimizationMode, setOptimizationMode] = useState('time');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const handleStartNavigation = () => {
    if (isNavigating) {
      setIsNavigating(false);
    } else {
      setIsNavigating(true);
      setCurrentStopIndex(0);
    }
  };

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
      
      if (newIndex >= stops.length) {
        try {
          console.log('=== SAVING TO SUPABASE ===');
          
          let stats = routeData?.stats;
          if (!stats || !stats.distance) {
            let totalDistance = 0;
            const hubLat = 20.2762, hubLng = 73.0083;
            let prevLat = hubLat, prevLng = hubLng;
            
            for (const stop of stops) {
              if (stop.lat && stop.lng) {
                const dLat = stop.lat - prevLat;
                const dLng = stop.lng - prevLng;
                const dist = Math.sqrt(dLat * dLat + dLng * dLng) * 111;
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
          }
          
          const saveData = {
            stats: stats,
            stops: routeData?.stops || [],
            coordinates: routeData?.coordinates || [],
            optimizationMode
          };
          
          await saveRouteHistory(saveData);
          alert('✅ Route saved to history successfully!');
        } catch (err) {
          console.error('Failed to save route:', err);
          alert('❌ Failed to save route: ' + (err.message || JSON.stringify(err)));
        }
      }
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
      if (routeData?.stops?.length > 0) {
        const startLoc = { lat: 20.2762, lng: 73.0083 };
        
        const waypoints = [
          startLoc,
          ...routeData.stops.map(s => ({ lat: s.lat, lng: s.lng, address: s.address }))
        ];
        
        const routeResult = await getOptimizedTrip(waypoints);
        
        if (routeResult) {
          let speedFactor = 1.0;
          let fuelMultiplier = 0.08;
          
          if (optimizationMode === 'time') {
            speedFactor = 0.9;
            fuelMultiplier = 0.10;
          } else if (optimizationMode === 'eco') {
            speedFactor = 1.2;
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
          alert("Could not calculate street route.");
        }
        
      } else {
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
      alert("Error during optimization.");
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-background overflow-hidden text-white">
      {/* Top Navbar */}
      <nav className="bg-background-card border-b border-white/10 px-4 py-3 flex items-center justify-between z-50">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-lg">
            <Truck className="text-white" size={20} />
          </div>
          <h1 className="text-lg font-bold">Rasta AI <span className="text-primary">DNH</span></h1>
        </div>
        
        <div className="flex items-center gap-3">
          <Link 
            to="/" 
            className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-all"
          >
            <BarChart3 size={16} />
            Dashboard
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          setRouteData={setRouteData} 
          setOptimizationMode={setOptimizationMode} 
          optimizationMode={optimizationMode}
          onOptimize={handleOptimize}
          isOptimizing={isOptimizing}
          onOpenHistory={() => setIsHistoryOpen(true)}
        />

        <div className="flex-1 relative z-0">
          <MapComponent 
            routeData={routeData} 
            onMarkerClick={setSelectedLocation}
            isNavigating={isNavigating}
            currentStopIndex={currentStopIndex}
          />
        </div>

        <StatsPanel 
          routeData={routeData} 
          isNavigating={isNavigating}
          currentStopIndex={currentStopIndex}
          onStartNavigation={handleStartNavigation}
          onMarkDone={handleMarkDone}
        />
      </div>

      {selectedLocation && (
        <StreetViewModal 
          location={selectedLocation} 
          onClose={() => setSelectedLocation(null)} 
        />
      )}

      <HistoryPanel 
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onLoadRoute={handleLoadRoute}
      />
    </div>
  );
}

export default OptimizePage;
