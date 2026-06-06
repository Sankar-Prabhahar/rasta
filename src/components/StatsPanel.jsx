import React from 'react';
import { Share2, Printer, FileText, Navigation, BarChart3, Clock, Fuel, Leaf, DollarSign, CheckCircle, MapPin, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StatsPanel = ({ routeData, isNavigating, currentStopIndex, onStartNavigation, onMarkDone }) => {
  // Mock data if no route is calculated yet
  const stats = routeData?.stats || {
    distance: '0 km',
    time: '0 mins',
    fuel: '0 L',
    co2: '0 kg',
    savings: '₹0'
  };

  const stops = routeData?.stops || [];
  const currentStop = stops[currentStopIndex] || null;
  const completedStops = currentStopIndex;
  const remainingStops = stops.length - currentStopIndex;

  // Share route via Web Share API or clipboard
  const handleShare = async () => {
    const shareText = `🚚 SmartRoute DNH - Optimized Delivery Route
📍 ${stops.length} Stops
📏 ${stats.distance}
⏱️ ${stats.time}
⛽ ${stats.fuel}
🌿 ${stats.co2} CO₂ saved

Stops:
${stops.map((s, i) => `${i + 1}. ${s.address} (ETA: ${s.eta})`).join('\n')}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'SmartRoute DNH - Delivery Route',
          text: shareText,
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(shareText);
        alert('Route details copied to clipboard!');
      } catch (err) {
        console.error('Copy failed:', err);
      }
    }
  };

  // Print route details
  const handlePrint = () => {
    const printContent = `
      <html>
      <head>
        <title>SmartRoute DNH - Route Details</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #6366f1; }
          .stats { display: flex; gap: 20px; margin: 20px 0; }
          .stat { background: #f3f4f6; padding: 15px; border-radius: 8px; }
          .stat-label { font-size: 12px; color: #666; }
          .stat-value { font-size: 24px; font-weight: bold; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #6366f1; color: white; }
          tr:nth-child(even) { background: #f9f9f9; }
        </style>
      </head>
      <body>
        <h1>🚚 SmartRoute DNH - Optimized Route</h1>
        <p>Generated on: ${new Date().toLocaleString()}</p>
        
        <div class="stats">
          <div class="stat"><div class="stat-label">Distance</div><div class="stat-value">${stats.distance}</div></div>
          <div class="stat"><div class="stat-label">Time</div><div class="stat-value">${stats.time}</div></div>
          <div class="stat"><div class="stat-label">Fuel</div><div class="stat-value">${stats.fuel}</div></div>
          <div class="stat"><div class="stat-label">CO₂ Saved</div><div class="stat-value">${stats.co2}</div></div>
        </div>
        
        <h2>Delivery Sequence</h2>
        <table>
          <thead>
            <tr><th>#</th><th>Address</th><th>ETA</th><th>Coordinates</th></tr>
          </thead>
          <tbody>
            ${stops.map((s, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${s.address}</td>
                <td>${s.eta}</td>
                <td>${s.lat?.toFixed(4)}, ${s.lng?.toFixed(4)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <p style="margin-top: 30px; color: #666; font-size: 12px;">
          Powered by SmartRoute DNH • Region: Daman, Diu & Dadra Nagar Haveli
        </p>
      </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  // Export route as CSV
  const handleExport = () => {
    const csvHeader = 'Stop Number,Address,ETA,Latitude,Longitude\n';
    const csvRows = stops.map((s, i) => 
      `${i + 1},"${s.address}",${s.eta},${s.lat},${s.lng}`
    ).join('\n');
    
    const csvContent = csvHeader + csvRows + `\n\nRoute Summary\nDistance,${stats.distance}\nTime,${stats.time}\nFuel,${stats.fuel}\nCO2 Saved,${stats.co2}\nSavings,${stats.savings}`;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `smartroute_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div 
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="w-96 h-full bg-background-card border-l border-white/10 flex flex-col shadow-xl z-20"
    >
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <h2 className="text-lg font-bold font-sans flex items-center gap-2">
          {isNavigating ? (
            <>
              <Navigation size={20} className="text-success" />
              Navigation Active
            </>
          ) : (
            <>
              <BarChart3 size={20} className="text-primary" />
              Route Analytics
            </>
          )}
        </h2>
        {routeData && !isNavigating && <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">Optimized</span>}
        {isNavigating && <span className="text-xs bg-success/20 text-success px-2 py-1 rounded-full">{completedStops}/{stops.length} Done</span>}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Navigation Mode - Current Stop */}
        {isNavigating && currentStop && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gradient-to-br from-success/20 to-primary/10 p-4 rounded-xl border border-success/30"
          >
            <div className="flex items-center gap-2 text-success text-xs uppercase tracking-wider mb-2">
              <MapPin size={14} />
              Current Destination
            </div>
            <div className="text-xl font-bold text-white mb-1">{currentStop.address}</div>
            <div className="text-sm text-gray-400 mb-4">ETA: {currentStop.eta}</div>
            
            <button 
              onClick={onMarkDone}
              className="w-full bg-success hover:bg-success/90 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <CheckCircle size={20} />
              Mark as Delivered
            </button>

            {/* Google Maps Navigation Link */}
            <a 
              href={`https://www.google.com/maps/dir/?api=1&destination=${currentStop.lat},${currentStop.lng}&travelmode=driving`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full mt-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-all text-sm"
            >
              <Navigation size={16} />
              Open in Google Maps
            </a>
          </motion.div>
        )}

        {/* Key Metrics Grid - Show in overview mode */}
        {!isNavigating && (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 p-3 rounded-lg border border-white/5">
              <div className="flex items-center gap-2 text-gray-400 mb-1 text-xs uppercase tracking-wider">
                <Navigation size={12} /> Distance
              </div>
              <div className="text-xl font-mono font-bold">{stats.distance}</div>
            </div>
            <div className="bg-white/5 p-3 rounded-lg border border-white/5">
              <div className="flex items-center gap-2 text-gray-400 mb-1 text-xs uppercase tracking-wider">
                <Clock size={12} /> Time
              </div>
              <div className="text-xl font-mono font-bold">{stats.time}</div>
            </div>
            <div className="bg-white/5 p-3 rounded-lg border border-white/5">
              <div className="flex items-center gap-2 text-gray-400 mb-1 text-xs uppercase tracking-wider">
                <Fuel size={12} /> Fuel
              </div>
              <div className="text-xl font-mono font-bold">{stats.fuel}</div>
            </div>
            <div className="bg-white/5 p-3 rounded-lg border border-white/5">
              <div className="flex items-center gap-2 text-success/80 mb-1 text-xs uppercase tracking-wider">
                <Leaf size={12} /> CO₂ Saved
              </div>
              <div className="text-xl font-mono font-bold text-success">{stats.co2}</div>
            </div>
          </div>
        )}

        {/* Cost Savings - Show in overview mode */}
        {!isNavigating && (
          <div className="bg-gradient-to-r from-success/10 to-transparent p-4 rounded-lg border border-success/20">
            <div className="flex items-center gap-2 text-success mb-1 text-sm font-medium">
              <DollarSign size={16} /> Est. Cost Savings
            </div>
            <div className="text-2xl font-bold text-white font-mono">{stats.savings}</div>
          </div>
        )}

        {/* Progress Summary - Show in navigation mode */}
        {isNavigating && (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 p-3 rounded-lg border border-white/5 text-center">
              <div className="text-2xl font-bold text-success">{completedStops}</div>
              <div className="text-xs text-gray-400">Completed</div>
            </div>
            <div className="bg-white/5 p-3 rounded-lg border border-white/5 text-center">
              <div className="text-2xl font-bold text-primary">{remainingStops}</div>
              <div className="text-xs text-gray-400">Remaining</div>
            </div>
          </div>
        )}

        {/* Sequence List */}
        <div>
          <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wider">
            {isNavigating ? 'Upcoming Stops' : 'Delivery Sequence'}
          </h3>
          {stops.length === 0 ? (
            <div className="text-center py-8 text-gray-600 border-2 border-dashed border-white/5 rounded-lg">
              <p className="text-sm">No route optimized yet.</p>
              <p className="text-xs mt-1">Upload data or add stops to see details.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {stops.map((stop, index) => {
                const isCompleted = index < currentStopIndex;
                const isCurrent = index === currentStopIndex && isNavigating;
                const isUpcoming = index > currentStopIndex || !isNavigating;
                
                return (
                  <div 
                    key={index} 
                    className={`flex items-center gap-3 p-3 rounded border transition-all ${
                      isCompleted 
                        ? 'bg-success/10 border-success/20 opacity-60' 
                        : isCurrent 
                          ? 'bg-success/20 border-success/40 ring-2 ring-success/30' 
                          : 'bg-white/5 border-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono ${
                      isCompleted 
                        ? 'bg-success text-white' 
                        : isCurrent 
                          ? 'bg-success/20 text-success ring-2 ring-success' 
                          : 'bg-primary/20 text-primary'
                    }`}>
                      {isCompleted ? <CheckCircle size={14} /> : index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`truncate text-sm font-medium ${isCompleted ? 'text-gray-500 line-through' : 'text-gray-200'}`}>
                        {stop.address}
                      </div>
                      <div className="text-xs text-gray-500">ETA: {stop.eta}</div>
                    </div>
                    {isCurrent && <ChevronRight size={16} className="text-success" />}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Actions Footer */}
      <div className="p-4 border-t border-white/10 bg-background-card">
        {!isNavigating ? (
          // Overview Mode - Show Start Delivery button
          <>
            <button 
              onClick={onStartNavigation}
              disabled={!routeData || stops.length === 0}
              className="w-full bg-success hover:bg-success/90 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-[0.98] mb-2"
            >
              <Navigation size={20} />
              Start Delivering
            </button>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={handleShare} disabled={!routeData} className="flex items-center justify-center gap-1 p-2 rounded bg-white/5 hover:bg-white/10 text-xs disabled:opacity-50 transition-colors">
                <Share2 size={14} /> Share
              </button>
              <button onClick={handlePrint} disabled={!routeData} className="flex items-center justify-center gap-1 p-2 rounded bg-white/5 hover:bg-white/10 text-xs disabled:opacity-50 transition-colors">
                <Printer size={14} /> Print
              </button>
              <button onClick={handleExport} disabled={!routeData} className="flex items-center justify-center gap-1 p-2 rounded bg-white/5 hover:bg-white/10 text-xs disabled:opacity-50 transition-colors">
                <FileText size={14} /> Export
              </button>
            </div>
          </>
        ) : (
          // Navigation Mode - Show progress and end button
          currentStopIndex >= stops.length ? (
            <div className="text-center">
              <div className="text-2xl mb-2">🎉</div>
              <div className="text-lg font-bold text-success mb-2">All Deliveries Complete!</div>
              <button 
                onClick={onStartNavigation} // This will toggle off navigation
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-lg transition-all"
              >
                View Summary
              </button>
            </div>
          ) : (
            <div className="text-sm text-gray-400 text-center">
              Delivering stop {currentStopIndex + 1} of {stops.length}
            </div>
          )
        )}
      </div>
    </motion.div>
  );
};

export default StatsPanel;
