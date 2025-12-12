import { MapContainer, TileLayer, ZoomControl, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import MapIconsGenerator from './MapIconsGenerator';
import DraggableMarker from './DraggableMarker';
import MissionRouteLayer from './MissionRouteLayer.jsx';
import React, { useMemo } from 'react';
import useLiveTruck from './useLiveTruck';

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

const Map = ({ children, selectedItem, selectedItemId, setItemIdToStorage, itemData, allLocationMissionRelatedData, isPickingLocation, onLocationSelect, selectedLocation }) => {
  const center = [34.79, 10.78];

  // 1. Identify the active mission
  const activeMission = useMemo(() => {
    if (selectedItem !== 'Missions' || !itemData || !selectedItemId) return null;
    
    // Find the mission in the list (icons array is the mission list here)
    return itemData.find(m => m._id === selectedItemId || m.id === selectedItemId);
  }, [selectedItem, itemData, selectedItemId]);

  const liveTruck = useLiveTruck(activeMission?.truckId);

  // 2. Filter the location data to get only the relevant markers (Truck and Destination)
  const missionMarkers = useMemo(() => {
    if (!activeMission || !allLocationMissionRelatedData) return [];
    
    const truckId = activeMission.truckId;
    const destinationId = activeMission.destinationId;
    
    // Filter the complete list of locations (Trucks, Bins, Depots)
    const filtered = allLocationMissionRelatedData.filter(item => 
        // We assume items in allLocationData have a unique ID field (id or _id)
        item.id === truckId || item._id === truckId ||
        item.id === destinationId || item._id === destinationId
    );

    // If we have a live truck update, apply it to the filtered marker list
    if (liveTruck && (liveTruck.id === truckId || liveTruck._id === truckId)) {
      return filtered.map((item) => {
        if (item.id === truckId || item._id === truckId) {
          return { ...item, ...liveTruck, location: liveTruck.location || item.location };
        }
        return item;
      });
    }

    return filtered;
  }, [activeMission, allLocationMissionRelatedData, liveTruck]);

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

        {selectedItem === 'Missions' ? (
            /* If Missions is selected, render only the specific Truck and Destination markers */
            <MapIconsGenerator 
                data={missionMarkers} // Pass the small, filtered list
                selectedItemId={selectedItemId} 
                setItemIdToStorage={setItemIdToStorage} 
            />
        ) : (
            /* Otherwise, render the standard icons for the selected category (Trucks, Bins, Depots) */
            <MapIconsGenerator 
                data={itemData} // icons holds the current category's data
                selectedItemId={selectedItemId} 
                setItemIdToStorage={setItemIdToStorage} 
            />
        )}

        {/* --- Route Rendering Layer --- */}
        {selectedItem === 'Missions' && (
            <MissionRouteLayer 
                data={itemData} // icons holds the mission data array here
                selectedItemId={selectedItemId} 
            />
        )}

        <LocationPickerEvents onLocationSelect={onLocationSelect} isPickingLocation={isPickingLocation} />

        {selectedLocation && (
          <DraggableMarker position={[selectedLocation.lat, selectedLocation.lng]} onLocationChange={onLocationSelect} />
        )}

      </MapContainer>
    </div>
  );
};

export default Map;