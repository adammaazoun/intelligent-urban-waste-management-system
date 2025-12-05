import { MapContainer, TileLayer, ZoomControl, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import MapIconsGenerator from './MapIconsGenerator';
import DraggableMarker from './DraggableMarker';

// Custom hook for map clicks during location picking
const LocationPickerEvents = ({ onLocationSelect, isPickingLocation }) => {
  useMapEvents({
    click: (e) => {
      if (isPickingLocation) {
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
};

const Map = ({ children, selectedItemId, setItemIdToStorage, icons, isPickingLocation, onLocationSelect, selectedLocation }) => {
  const center = [34.79, 10.78];

  return (
    <div className="w-[100vw] h-[100vh]">
      {children}    {/* contains sidebar and sidebar data */}

      <MapContainer 
        center={center}
        zoom={5}
        zoomControl={false}
        style={{ height: '100%', width: '100%', cursor: isPickingLocation ? 'crosshair' : 'grab' }}
      >
        <ZoomControl position="bottomright" />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <MapIconsGenerator data={icons} selectedItemId={selectedItemId} setItemIdToStorage={setItemIdToStorage} />

        <LocationPickerEvents onLocationSelect={onLocationSelect} isPickingLocation={isPickingLocation} />

        {selectedLocation && (
          <DraggableMarker position={[selectedLocation.lat, selectedLocation.lng]} onLocationChange={onLocationSelect} />
        )}

      </MapContainer>
    </div>
  );
};

export default Map;