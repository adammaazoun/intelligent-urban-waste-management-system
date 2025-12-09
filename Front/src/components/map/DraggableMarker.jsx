import { useRef, useEffect } from 'react';
import { Marker, Popup } from 'react-leaflet';

// TODO: make this global and we will use it on the normal map to set the center to the current location when opening the location picker instead of the center varaible
const DraggableMarker = ({ position, onLocationChange }) => {
  const markerRef = useRef(null);

  useEffect(() => {
    if (!markerRef.current) return;

    const marker = markerRef.current;
    marker.dragging.enable();

    const handleDragEnd = () => {
      const newPos = marker.getLatLng();
      onLocationChange(newPos.lat, newPos.lng);
    };

    marker.on('dragend', handleDragEnd);

    return () => {
      marker.off('dragend', handleDragEnd);
    };
  }, [onLocationChange]);

  return (
    <Marker ref={markerRef} position={position} draggable={true}>
      <Popup>Drag to adjust | Lat: {position[0].toFixed(6)}, Lng: {position[1].toFixed(6)}</Popup>
    </Marker>
  );
};

export default DraggableMarker;