import React, { useState } from 'react';
import { ChevronLeft, MapPin, Loader } from 'lucide-react';
import LocationPicker from './map/LocationPicker';
import useFormNavigation from '../hooks/useFormNavigation';

const BinForm = () => {
  const { page, isTransitioning, handleNext, handleBack } = useFormNavigation(1);

  // Page 1 fields (bin details)
  const [type, setType] = useState('general');

  // Page 2 field (location selected from map)
  const [selectedLat, setSelectedLat] = useState<number | undefined>();
  const [selectedLng, setSelectedLng] = useState<number | undefined>();
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLat || !selectedLng) return;

    setIsLoading(true);
    try {
      const binData = {
        type,
        location: {
          latitude: selectedLat,
          longitude: selectedLng,
        },
      };

      const response = await fetch('http://localhost:9090/api/bins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(binData),
      });

      if (response.ok) {
        const savedBin = await response.json();
        console.log('Bin saved successfully:', savedBin);
        alert('Bin saved successfully!');
        // Reset form
        setType('general');
        setSelectedLat(undefined);
        setSelectedLng(undefined);
      } else {
        console.error('Error saving bin:', response.statusText);
        alert('Error saving bin. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error saving bin. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full overflow-hidden bg-white">
      
      {/* --- PAGE 1: Details --- */}
      <div
        className={`transition-all duration-300 ease-in-out ${
          page === 1 && !isTransitioning 
            ? 'opacity-100 translate-x-0 relative' 
            : 'opacity-0 -translate-x-full absolute top-0 left-0 w-full'
        }`}
      >
        <div className="space-y-4 p-1">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-green-500 "
            >
              <option value="general">General</option>
              <option value="organic">Organic</option>
              <option value="plastic">Plastic</option>
              <option value="glass">Glass</option>
            </select>
          </div>

          {/* Page 1 Footer */}
          <div className="flex justify-between gap-2 mt-6 pt-4 border-t border-gray-100">
            <div className="text-sm text-gray-500 font-medium">1 / 2</div>
            <button
              type="button"
              onClick={() => handleNext(2)}
              className="px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* --- PAGE 2: Location --- */}
      <div
        className={`flex flex-col h-full transition-all duration-300 ease-in-out ${
          page === 2 && !isTransitioning 
            ? 'opacity-100 translate-x-0 relative' 
            : 'opacity-0 translate-x-full absolute top-0 left-0 w-full'
        }`}
      >
        <div className="space-y-4 p-1">
            
            {/* Map Trigger Button */}
            <button
              type="button"
              onClick={() => setShowLocationPicker(true)}
              className="w-full px-4 py-3 rounded bg-green-50 border-2 border-green-300 text-green-700 text-sm font-medium hover:bg-green-100 transition-colors flex items-center justify-center gap-2"
            >
              <MapPin size={18} />
              Click to select location on map
            </button>

            {/* Selected Coordinates Display */}
            {selectedLat && selectedLng && (
                <div className="p-3 rounded bg-green-50 border border-green-200">
                <p className="text-xs text-green-700 font-mono">
                    Selected: {selectedLat.toFixed(4)}, {selectedLng.toFixed(4)}
                </p>
                </div>
            )}
        </div>

        {/* PAGE 2 FOOTER */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between gap-2 relative z-50 bg-white">
            <button
                type="button"
                onClick={() => handleBack(1)}
                className="flex items-center gap-1 px-4 py-2 rounded bg-gray-100 text-gray-700 text-sm hover:bg-gray-200 transition-colors"
            >
                <ChevronLeft size={16} />
                Back
            </button>

            <div className="flex items-center gap-3">
                <div className="text-sm text-gray-500 font-medium">2 / 2</div>
                <button
                    type="submit"
                    disabled={!selectedLat || !selectedLng || isLoading}
                    className={`px-4 py-2 rounded bg-green-600 text-white text-sm hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2`}
                >
                    {isLoading ? (
                        <>
                            <Loader className="w-4 h-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        'Save Bin'
                    )}
                </button>
            </div>
        </div>
      </div>

      {/* Location Picker Modal - rendered outside form pages */}
      {showLocationPicker && (
        <LocationPicker
          onLocationSelect={(lat, lng) => {
            setSelectedLat(lat);
            setSelectedLng(lng);
            setShowLocationPicker(false);
          }}
          onClose={() => setShowLocationPicker(false)}
        />
      )}
    </form>
  );
};

export default BinForm;