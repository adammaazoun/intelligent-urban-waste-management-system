import React, { useEffect, useMemo } from 'react';
import { Polyline, useMap } from 'react-leaflet';
import L from 'leaflet'; // L is required for LatLngBounds

// Component that handles panning/zooming the map
const RouteFitter = ({ positions }) => {
    const map = useMap();
    
    // Check if the Fitter runs
    useEffect(() => {
        if (positions && positions.length > 0) {
            console.log("📍 RouteFitter: Attempting to fit bounds. Route has points.");
            const bounds = L.latLngBounds(positions);
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
        }
    }, [map, positions]);

    return null;
};


const MissionRouteLayer = ({ data, selectedItemId }) => {
    
  const activeMission = useMemo(() => {
    if (!data || !selectedItemId) return null;
    // Find the mission using its unique ID
    const mission = data.find(item => item.id === selectedItemId || item._id === selectedItemId);
    return mission;
  }, [data, selectedItemId]);

  const routeData = useMemo(() => {
    if (!activeMission || !activeMission.routeJson) {
        return null;
    }

    try {
      const parsed = JSON.parse(activeMission.routeJson);
      
      if (!parsed.routes || parsed.routes.length === 0) {
        return null;
      }

      const geometry = parsed.routes[0].geometry;
      // Flip coordinates: OSRM/GeoJSON [Lng, Lat] -> Leaflet [Lat, Lng]
      const positions = geometry.coordinates.map(coord => [coord[1], coord[0]]);
      
      console.log("✅ MissionRouteLayer: Route positions calculated:", positions);
      
      return {
        positions,
        distance: parsed.routes[0].distance,
        duration: parsed.routes[0].duration
      };
    } catch (e) {
      console.error("❌ MissionRouteLayer: FAILED to parse route JSON", e);
      return null;
    }
  }, [activeMission]);

  if (!routeData) {
      console.log("❌ MissionRouteLayer: Returning null (no route data to render).");
      return null;
  }

  return (
    <>
      <Polyline 
        positions={routeData.positions} 
        pathOptions={{ color: '#3b82f6', weight: 6, opacity: 0.8 }} 
      />
      <RouteFitter positions={routeData.positions} />
    </>
  );
};

export default MissionRouteLayer;