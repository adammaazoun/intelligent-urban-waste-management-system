import { MapContainer, TileLayer, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import MapIconsGenerator from './MapIconsGenerator';

const Map = ({ children, selectedItemId, setItemIdToStorage, icons }) => {
  const center = [34.79, 10.78];

  console.log('Map component received selectedItemId:', selectedItemId);

  const data = [
    { type: 'truck', id: 'T0001', latitude: 34.79, longitude: 10.78, status: 'collecting', capacity: 75, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0002', latitude: 34.7912, longitude: 10.7815, status: 'available', capacity: 20, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0003', latitude: 34.7925, longitude: 10.785, status: 'collecting', capacity: 90, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0004', latitude: 34.7935, longitude: 10.7765, status: 'maintenance', capacity: 0, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0005', latitude: 34.7905, longitude: 10.777, status: 'available', capacity: 45, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0006', latitude: 34.7888, longitude: 10.7855, status: 'collecting', capacity: 60, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0007', latitude: 34.794, longitude: 10.776, status: 'offline', capacity: 30, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0008', latitude: 34.7895, longitude: 10.79025, status: 'available', capacity: 50, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0009', latitude: 34.7918, longitude: 10.77345, status: 'collecting', capacity: 85, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0010', latitude: 34.7875, longitude: 10.7835, status: 'available', capacity: 35, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0011', latitude: 34.7948, longitude: 10.7895, status: 'collecting', capacity: 70, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0012', latitude: 34.7892, longitude: 10.7765, status: 'available', capacity: 25, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0013', latitude: 34.7933, longitude: 10.7925, status: 'maintenance', capacity: 10, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0014', latitude: 34.7908, longitude: 10.7805, status: 'collecting', capacity: 95, lastUpdate: new Date().toISOString(), team: [] },
    { type: 'truck', id: 'T0015', latitude: 34.7865, longitude: 10.7915, status: 'available', capacity: 40, lastUpdate: new Date().toISOString(), team: [] },
    // Bins (15+)
    { type: 'bin', id: 'B0001', latitude: 34.791, longitude: 10.782, fillLevel: 75, status: 'full', type_: 'plastic', lastUpdated: new Date().toISOString(), location: { latitude: 34.791, longitude: 10.782 } },
    { type: 'bin', id: 'B0002', latitude: 34.7925, longitude: 10.777, fillLevel: 45, status: 'normal', type_: 'paper', lastUpdated: new Date().toISOString(), location: { latitude: 34.7925, longitude: 10.777 } },
    { type: 'bin', id: 'B0003', latitude: 34.7938, longitude: 10.7895, fillLevel: 100, status: 'full', type_: 'glass', lastUpdated: new Date().toISOString(), location: { latitude: 34.7938, longitude: 10.7895 } },
    { type: 'bin', id: 'B0004', latitude: 34.7872, longitude: 10.7745, fillLevel: 20, status: 'normal', type_: 'organic', lastUpdated: new Date().toISOString(), location: { latitude: 34.7872, longitude: 10.7745 } },
    { type: 'bin', id: 'B0005', latitude: 34.7915, longitude: 10.7925, fillLevel: 60, status: 'normal', type_: 'general', lastUpdated: new Date().toISOString(), location: { latitude: 34.7915, longitude: 10.7925 } },
    { type: 'bin', id: 'B0006', latitude: 34.789, longitude: 10.776, fillLevel: 85, status: 'full', type_: 'plastic', lastUpdated: new Date().toISOString(), location: { latitude: 34.789, longitude: 10.776 } },
    { type: 'bin', id: 'B0007', latitude: 34.7945, longitude: 10.7815, fillLevel: 30, status: 'normal', type_: 'paper', lastUpdated: new Date().toISOString(), location: { latitude: 34.7945, longitude: 10.7815 } },
    { type: 'bin', id: 'B0008', latitude: 34.7882, longitude: 10.7895, fillLevel: 0, status: 'offline', type_: 'glass', lastUpdated: new Date().toISOString(), location: { latitude: 34.7882, longitude: 10.7895 } },
    { type: 'bin', id: 'B0009', latitude: 34.7928, longitude: 10.7745, fillLevel: 65, status: 'normal', type_: 'organic', lastUpdated: new Date().toISOString(), location: { latitude: 34.7928, longitude: 10.7745 } },
    { type: 'bin', id: 'B0010', latitude: 34.7868, longitude: 10.7825, fillLevel: 90, status: 'full', type_: 'general', lastUpdated: new Date().toISOString(), location: { latitude: 34.7868, longitude: 10.7825 } },
    { type: 'bin', id: 'B0011', latitude: 34.7935, longitude: 10.7885, fillLevel: 40, status: 'normal', type_: 'plastic', lastUpdated: new Date().toISOString(), location: { latitude: 34.7935, longitude: 10.7885 } },
    { type: 'bin', id: 'B0012', latitude: 34.7898, longitude: 10.777, fillLevel: 55, status: 'normal', type_: 'paper', lastUpdated: new Date().toISOString(), location: { latitude: 34.7898, longitude: 10.777 } },
    { type: 'bin', id: 'B0013', latitude: 34.791, longitude: 10.7855, fillLevel: 80, status: 'full', type_: 'glass', lastUpdated: new Date().toISOString(), location: { latitude: 34.791, longitude: 10.7855 } },
    { type: 'bin', id: 'B0014', latitude: 34.786, longitude: 10.7765, fillLevel: 25, status: 'normal', type_: 'organic', lastUpdated: new Date().toISOString(), location: { latitude: 34.786, longitude: 10.7765 } },
    { type: 'bin', id: 'B0015', latitude: 34.7945, longitude: 10.7935, fillLevel: 70, status: 'normal', type_: 'general', lastUpdated: new Date().toISOString(), location: { latitude: 34.7945, longitude: 10.7935 } },
  ];

  return (
    <div className="w-[100vw] h-[100vh]">
      {children}

      <MapContainer
        center={center}
        zoom={5}
        zoomControl={false}
        style={{ height: '100%', width: '100%' }}
      >
        <ZoomControl position="bottomright" />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <MapIconsGenerator data={icons} selectedItemId={selectedItemId} setItemIdToStorage={setItemIdToStorage} />

      </MapContainer>
    </div>
  );
};

export default Map;