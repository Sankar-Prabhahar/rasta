import React from 'react';
import { X, Navigation } from 'lucide-react';

const StreetViewModal = ({ location, onClose }) => {
  if (!location) return null;

  // In a real app, this would use the Google Maps Embed API Key
  // For prototype, we can construct a link or try an embed without key (might be limited)
  // or just show a static placeholder/link to external map
  const googleMapsLink = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${location.lat},${location.lng}`;
  const embedUrl = `https://www.google.com/maps/embed?pb=!4v1615367839352!6m8!1m7!1sCAoSLEFGMVFpcE5v...`; // Mock, requires key

  return (
    <div className="fixed inset-0 z-[2000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-background-card w-full max-w-4xl h-[80vh] rounded-2xl border border-white/10 shadow-2xl flex flex-col relative overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div>
             <h3 className="text-lg font-bold flex items-center gap-2">
               <Navigation size={18} className="text-primary"/> Street View
             </h3>
             <p className="text-xs text-gray-400">{location.address}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 bg-black relative flex items-center justify-center">
            {/* 
              Since we don't have a valid API Key for the user in this context, 
              we will show a simulation UI and a link to open real Street View 
            */}
            <div className="text-center p-8">
                <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <Navigation size={40} className="text-primary" />
                </div>
                <h4 className="text-xl font-bold mb-2">Street View Preview</h4>
                <p className="text-gray-400 mb-6 max-w-md mx-auto">
                    Street view navigation helps drivers verify delivery locations visually.
                </p>
                <div className="flex flex-col gap-3">
                    <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors inline-flex items-center justify-center gap-2"
                    >
                        Open in Google Maps <Navigation size={16} />
                    </a>
                    <button onClick={onClose} className="text-sm text-gray-500 hover:text-white transition-colors">
                        Close Preview
                    </button>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default StreetViewModal;
