import React, { useState, useEffect } from 'react';
import { ChevronLeft, MapPin, Loader } from 'lucide-react';
import LocationPicker from './map/LocationPicker';
import useFormNavigation from '../hooks/useFormNavigation';
import type { Depot } from '../types/Depot';
import { useFormSubmit } from '../hooks/handleSubmitItem';

interface TruckFormProps {
  isEdit: boolean;
  setIsEdit: React.Dispatch<React.SetStateAction<boolean>>;
  initItemData: Depot;
  setInitItemData: React.Dispatch<React.SetStateAction<Depot | null>>;
}

const DepotForm = ({ isEdit, setIsEdit, initItemData, setInitItemData }: TruckFormProps) => {
  const { page, isTransitioning, handleNext, handleBack } = useFormNavigation(1);

  // Page 1 fields (bin details)
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState(0);
  const [status, setStatus] = useState('Available');

  // Page 2 field (location selected from map)
  const [selectedLat, setSelectedLat] = useState<number | undefined>();
  const [selectedLng, setSelectedLng] = useState<number | undefined>();
  const [showLocationPicker, setShowLocationPicker] = useState(false);

    // Populate form fields if in edit mode
    useEffect(() => {
      if (isEdit) {
        setCapacity(initItemData.capacity);
        setName(initItemData.name);
        setStatus(initItemData.status);
        if (initItemData.location) {
          setSelectedLat(initItemData.location.latitude);
          setSelectedLng(initItemData.location.longitude);
        }
      }
    }, [isEdit]);

  const { isLoading, submit } = useFormSubmit({
    endpoint: 'depots',
    isEdit,
    itemId: initItemData?.id,
    setIsEdit,
    setInitItemData
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLat || !selectedLng) return;

    const depotData = {
      name,
      capacity,
      status,
      location: {
        latitude: selectedLat,
        longitude: selectedLng,
      },
    };

    submit(depotData, () => {
      setName('');
      setCapacity(0);
      setStatus('Available');
      setSelectedLat(undefined);
      setSelectedLng(undefined);
    });      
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
            <label className="block text-sm font-medium text-gray-900 mb-2">Capacity</label>
            <input
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              placeholder="e.g., 5000"
              className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name ..."
              className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Status</label>
            <select
              value={initItemData ? initItemData.status : status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-pink-500 "
            >
                <option value="Available">Available</option>
                <option value="Full">Full</option>
                <option value="Maintenance">Maintenance</option>
            </select>
          </div>

          {/* Page 1 Footer */}
          <div className="flex justify-between gap-2 mt-6 pt-4 border-t border-gray-100">
            <div className="text-sm text-gray-500 font-medium">1 / 2</div>
            <button
              type="button"
              onClick={() => handleNext(2)}
              className="px-4 py-2 rounded bg-pink-600 text-white text-sm hover:bg-pink-700 transition-colors"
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
              className="w-full px-4 py-3 rounded bg-pink-50 border-2 border-pink-300 text-pink-700 text-sm font-medium hover:bg-pink-100 transition-colors flex items-center justify-center gap-2"
            >
              <MapPin size={18} />
              Click to select location on map
            </button>

            {/* Selected Coordinates Display */}
            {selectedLat && selectedLng && (
                <div className="p-3 rounded bg-green-50 border border-pink-200">
                <p className="text-xs text-pink-700 font-mono">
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
                    className={`px-4 py-2 rounded bg-pink-600 text-white text-sm hover:bg-pink-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2`}
                >
                    {isLoading ? (
                        <>
                            <Loader className="w-4 h-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        'Save Depot'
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

export default DepotForm;