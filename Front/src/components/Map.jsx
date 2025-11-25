import { MapContainer, TileLayer, Marker, Popup, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import { Truck, Trash2 } from 'lucide-react';
import TruckCard from './TruckCard';
import BinCard from './BinCard';

// Render a Lucide icon to an SVG string and force a solid fill color.
function svgForIcon(IconComponent, size = 16, fill = '#6b7280') {
  const raw = renderToStaticMarkup(<IconComponent size={size} />);
  // Insert fill and remove stroke to give a filled appearance.
  return raw.replace('<svg', `<svg fill="${fill}" stroke="none"`);
}

function createCircleDivIcon(svgString, borderColor = '#3b82f6') {
  const diameter = 36;
  const html = `
      <div style="width:${diameter}px;height:${diameter}px;border-radius:50%;background:#ffffff;border:2px solid ${borderColor};display:flex;align-items:center;justify-content:center;">
        ${svgString}
      </div>
  `;

  // create a div icon using Leaflet's divIcon
  return L.divIcon({
    html,
    className: '',
    iconSize: [diameter, diameter],
    iconAnchor: [Math.round(diameter / 2), diameter],
  });
}

const Map = ({ children }) => {
  const center = [34.79, 10.78];

  // Prepare icons will be pinned in the map
  const truckSvg = svgForIcon(Truck, 20, '#6b7280');    // icon, size, fill icon color
  const trashSvg = svgForIcon(Trash2, 20, '#6b7280');

  const truckIcon = createCircleDivIcon(truckSvg, '#3b82f6');     // TODO: the color must be changed here based in the bin status
  const trashIcon = createCircleDivIcon(trashSvg, '#3b82f6');

  return (
    <div className="w-[100vw] h-[100vh]">
      <div>
        {children}
      </div>
      <MapContainer
        center={center}
        zoom={13}
        zoomControl={false}
        style={{ height: '100%', width: '100%' }}
      >
        <ZoomControl position="bottomright" />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <Marker
          position={center}
          icon={truckIcon}
        >
          <Popup
            closeButton={false}
            offset={[0, -22]}
          >
            <TruckCard />
          </Popup>
        </Marker>

        <Marker
          position={[34.79, 10.785]}
          icon={trashIcon}
        >
          <Popup
            closeButton={false}
            offset={[0, -22]}
          >
            <BinCard />
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default Map;