import React from 'react';
import { Upload, Map, Truck, Clock, Leaf, Activity, History } from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = ({ setRouteData, setOptimizationMode, optimizationMode, onOptimize, isOptimizing, onOpenHistory }) => {
  const modes = [
    { id: 'time', label: 'Fastest Time', icon: <Clock size={16} /> },
    { id: 'distance', label: 'Shortest Distance', icon: <Map size={16} /> },
    { id: 'eco', label: 'Lowest Fuel', icon: <Leaf size={16} /> },
    { id: 'balanced', label: 'Balanced', icon: <Activity size={16} /> },
  ];

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const { parseFile } = await import('../utils/fileParser');
      const data = await parseFile(file);
      console.log("Parsed File:", data);
      
      // Pass data up to App component
      if (data && data.length > 0) {
         const potentialStops = data.map(row => ({
             address: row.Address || 'Unknown Location',
             lat: row.Lat ? parseFloat(row.Lat) : null,
             lng: row.Lng ? parseFloat(row.Lng) : null,
             eta: 'TBD'
         })).filter(stop => stop.lat && stop.lng);

         setRouteData(prev => ({
             ...prev,
             stops: potentialStops,
             coordinates: [] 
         }));
         
         if (potentialStops.length === 0) {
             alert(`Found ${data.length} rows but 0 valid stops. Check if 'Latitude' and 'Longitude' columns exist and have numbers.`);
             console.warn("Parsing skipped rows:", data);
         } else {
            console.log("Updated RouteData with stops:", potentialStops);
         }
      }

    } catch (error) {
      console.error("File Parse Error:", error);
      alert("Error parsing file. Please ensure it adheres to the format (Address, Lat, Lng).");
    }
  };

  return (
    <motion.div 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="w-80 h-full bg-background-card border-r border-white/10 flex flex-col p-4 shadow-xl z-10"
    >
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-2 rounded-lg">
            <Truck className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold font-sans tracking-tight">SmartRoute <span className="text-primary">DNH</span></h1>
        </div>
        <button 
          onClick={onOpenHistory}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-primary"
          title="View History"
        >
          <History size={20} />
        </button>
      </div>

      <div className="space-y-6 flex-1 overflow-y-auto">
        {/* Warehouse Selection */}
        <div>
          <label className="block text-sm text-gray-400 mb-2 font-medium">Starting Warehouse</label>
          <select className="w-full bg-background border border-white/10 rounded-lg p-3 text-sm focus:border-primary focus:outline-none transition-colors">
            <option>Daman Central Hub</option>
            <option>Silvassa Distribution Center</option>
            <option>Diu Logistics Point</option>
          </select>
        </div>

        {/* Upload Section */}
        <div>
          <label className="block text-sm text-gray-400 mb-2 font-medium">Delivery Data (Excel/CSV)</label>
          <div className="border-2 border-dashed border-white/10 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors group relative">
            <Upload className="text-gray-500 group-hover:text-primary mb-2 transition-colors" size={24} />
            <span className="text-xs text-center text-gray-500">Drag & drop or click to upload</span>
            <input 
                type="file" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                accept=".csv,.xlsx,.xls" 
                onChange={handleFileUpload} 
            />
          </div>
          <p className="text-[10px] text-gray-500 mt-1 pl-1">Required cols: Address, Lat, Lng</p>
        </div>

        {/* Optimization Mode */}
        <div>
          <label className="block text-sm text-gray-400 mb-3 font-medium">Optimization Priority</label>
          <div className="grid grid-cols-1 gap-2">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setOptimizationMode(mode.id)}
                className={`flex items-center gap-3 p-3 rounded-lg text-sm font-medium transition-all ${
                  optimizationMode === mode.id 
                    ? 'bg-primary text-white shadow-lg shadow-primary/25' 
                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                }`}
              >
                {mode.icon}
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-auto pt-4 border-t border-white/10">
        <button 
          onClick={onOptimize}
          disabled={isOptimizing}
          className={`w-full font-bold py-3 rounded-lg shadow-lg transition-all transform ${
            isOptimizing 
              ? 'bg-gray-600 cursor-not-allowed' 
              : 'bg-success hover:bg-success/90 shadow-success/20 hover:scale-[1.02] active:scale-[0.98]'
          } text-white`}
        >
          {isOptimizing ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Calculating...
            </span>
          ) : (
            'Optimize Route'
          )}
        </button>
      </div>
    </motion.div>
  );
};

export default Sidebar;
