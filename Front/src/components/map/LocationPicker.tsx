import React, { useState } from 'react';
import { MapContainer, TileLayer, useMapEvents, ZoomControl } from 'react-leaflet';
import { X } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import DraggableMarker from './DraggableMarker';

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
  onClose: () => void;
}

const LocationPickerInner: React.FC<{ onLocationSelect: (lat: number, lng: number) => void }> = ({
  onLocationSelect,
}) => {
  useMapEvents({
    click: (e) => {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const LocationPicker: React.FC<LocationPickerProps> = ({ onLocationSelect, onClose }) => {
  const [selectedLat, setSelectedLat] = useState<number | null>(null);
  const [selectedLng, setSelectedLng] = useState<number | null>(null);

  const handleSelect = (lat: number, lng: number) => {
    setSelectedLat(lat);
    setSelectedLng(lng);
  };

  const handleConfirm = () => {
    if (selectedLat !== null && selectedLng !== null) {
      onLocationSelect(selectedLat, selectedLng);
      onClose();
    }
  };

  const center = [34.79, 10.78] as [number, number];

  return (
    <div className="fixed inset-0 z-[1000] bg-black/50 flex items-center justify-center p-4">
      <div className="relative w-full max-w-4xl h-[85vh] bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white shadow-md hover:bg-gray-100 z-10"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-gray-700" />
        </button>

        {/* Map */}
        <div className="flex-1 relative min-h-0">
          <MapContainer
            center={center}
            zoom={15}
            zoomControl={false}
            style={{ height: '100%', width: '100%' }}
            className="cursor-crosshair"
          >
            <ZoomControl position="bottomright" />
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <LocationPickerInner onLocationSelect={handleSelect} />
            {selectedLat !== null && selectedLng !== null && (
              <DraggableMarker position={[selectedLat, selectedLng]} onLocationChange={handleSelect} />
            )}
          </MapContainer>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 bg-gray-50 border-t p-4 flex flex-col gap-3">
          <div className="text-sm text-gray-600">
            {selectedLat !== null && selectedLng !== null ? (
              <span className="font-medium">
                Selected: {selectedLat.toFixed(6)}, {selectedLng.toFixed(6)}
              </span>
            ) : (
              <span>Click on the map to select a location</span>
            )}
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded bg-gray-200 text-gray-700 text-sm hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={selectedLat === null || selectedLng === null}
              className="px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm Location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;