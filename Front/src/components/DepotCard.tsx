import { House } from 'lucide-react';
import type { Depot } from '../types/Depot';
import { getTruckStatusColor } from '../utils/styleValues';

interface depotCardProps {
  depot: Depot;
}

const DepotCard = ({ depot }: depotCardProps) => {
  return (
    <>
      {/* Header  */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-green-400 to-green-600 p-3 rounded-xl shadow-md">
            {/* Depot Icon */}
            <House className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-xl">{depot.id}</h3>
            <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${getTruckStatusColor(depot.status)}`}>
              {depot.status}
            </span>
          </div>
        </div>
      </div>

      {/* capacity and name */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <House className="w-5 h-5 text-purple-500" />
            <span className="text-sm font-medium text-gray-700">Name</span>
          </div>
          <span className="font-bold text-lg text-gray-800">
            {depot.name}
          </span>
        </div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <House className="w-5 h-5 text-purple-500" />
            <span className="text-sm font-medium text-gray-700">Capacity</span>
          </div>
          <span className="font-bold text-lg text-gray-800">
            {depot.capacity} trucks
          </span>
        </div>
      </div>

    </>
  )
}

export default DepotCard