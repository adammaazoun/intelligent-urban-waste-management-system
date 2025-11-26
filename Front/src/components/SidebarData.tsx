import React, { useState } from 'react';
import { Search, MapPin, Truck, X } from 'lucide-react';

const getStatusDotColor = (status: 'active' | 'enroute' | 'offline' | 'maintenance') => {
  switch (status) {
    case 'active':
      return 'bg-green-500';
    case 'enroute':
      return 'bg-blue-500';
    case 'offline':
    case 'maintenance':
      return 'bg-red-500'; 
    default:
      return 'bg-yellow-500';
  }
};

interface TruckData {
  id: string;
  location: string;
  status: 'active' | 'enroute' | 'offline' | 'maintenance';
}

const trucks: TruckData[] = [
  { id: 'T0001', location: 'Maintenance Bay 3', status: 'maintenance' },
  { id: 'T0002', location: '456 Oak Ave, Illinois', status: 'active' },
  { id: 'T0003', location: 'I-95 Southbound, Mile 45', status: 'enroute' },
  { id: 'T0004', location: 'I-95 Southbound, Mile 45', status: 'enroute' },
  { id: 'T0005', location: '123 Main St, Delaware', status: 'active' },
  { id: 'T0006', location: 'Parking Lot A, Depot', status: 'offline' },
  { id: 'T0006', location: 'Parking Lot A, Depot', status: 'offline' },
  { id: 'T0006', location: 'Parking Lot A, Depot', status: 'offline' },
];

interface SidebarDataProps {
  visible?: boolean;
  onSetSidebarDataVisible?: React.Dispatch<React.SetStateAction<boolean>>;
}

const SidebarData: React.FC<SidebarDataProps> = ({ visible, onSetSidebarDataVisible }) => {
  const [searchValue, setSearchValue] = useState('');

  const filteredTrucks = trucks.filter((truck) =>
    truck.id.toLowerCase().includes(searchValue.toLowerCase()) ||
    truck.location.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div 
      className={`
        shrink-0 w-80 bg-white rounded-xl shadow-lg border p-4 border-gray-100 overflow-y-auto
        transition-all duration-300 ease-in-out
        ${visible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0 pointer-events-none absolute'}
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-4">
        <h2 className="text-xl font-bold text-gray-800">Trucks</h2>
        {/* Functional X Icon */}
        <X
          className="w-5 h-5 text-gray-500 cursor-pointer hover:text-red-600 transition-colors"
          onClick={() => onSetSidebarDataVisible?.(false)}
          aria-label="Close Sidebar"
        />
      </div>

      {/* Search Input */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search Trucks or Location..."
          className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-200"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
        />
      </div>

      {/* Truck List */}
      <div className="space-y-3 max-h-[calc(100vh-10rem)]! overflow-y-auto pr-1">
        {filteredTrucks.map((truck, index) => (
          <div
            key={`${truck.id}-${index}`}
            className="flex items-center justify-between border border-gray-200 rounded-lg p-3 cursor-pointer hover:bg-blue-50 transition-colors"
          >
            <div className="flex items-start gap-3">
              {/* Icon and Status Dot Container */}
              <div className="relative p-2 bg-gray-100 rounded-full shrink-0">
                <Truck className="w-4 h-4 text-gray-600" />
                {/* Status Dot */}
                <span className={`absolute top-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${getStatusDotColor(truck.status)}`} />
              </div>
              
              {/* Truck Details */}
              <div>
                <span className="font-bold text-gray-800 uppercase text-sm">{truck.id}</span>
                <p className={`text-xs font-medium capitalize mt-0.5 ${truck.status === 'maintenance' ? 'text-red-600' : 'text-gray-500'}`}>
                  Status: {truck.status}
                </p>
                <div className='flex items-center gap-1 mt-1'>
                  <MapPin className='w-3 h-3 text-blue-500 shrink-0' />
                  <p className="text-xs text-gray-600 truncate" title={truck.location}>
                    {truck.location}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredTrucks.length === 0 && (
          <div className="text-center py-4 text-gray-500 text-sm">No trucks found matching "{searchValue}"</div>
        )}
      </div>
    </div>
  );
};

export default SidebarData;