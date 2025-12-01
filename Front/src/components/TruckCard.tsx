import { AlertCircle, Truck as TruckIcon, Users, Gauge } from 'lucide-react';
import { getTruckStatusColor, getLevelColor } from '../utils/styleValues';
import type { Truck } from '../types/Truck';

interface BinCardProps {
    truck: Truck;
}

const TruckCard = ({ truck }: BinCardProps) => {

    // // TODO: delete this obj and make API call to get truck data by ID stored in localstorage with selectedItemId
    // const truck = {
    //     id: 'T0001',
    //     status: 'maintenance',
    //     capacity: 75,
    //     team: 'Team Alpha'
    // };

    console.log("Truck data in TruckCard:", truck);

    return (
        <>
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-br from-blue-400 to-blue-600 p-3 rounded-xl shadow-md">
                        <TruckIcon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800 text-xl">{truck.id}</h3>
                        <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${getTruckStatusColor(truck.status)}`}>
                            {truck.status}
                        </span>
                    </div>
                </div>
            </div>

            {/* Capacity Progress */}
            <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <Gauge className="w-5 h-5 text-purple-500" />
                        <span className="text-sm font-medium text-gray-700">Capacity</span>
                    </div>
                    <span className={`font-bold text-lg ${getLevelColor(truck.capacity)}`}>
                        {truck.capacity}%
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                    <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                            truck.capacity <= 33 ? 'bg-green-500' : 
                            truck.capacity <= 66 ? 'bg-orange-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${truck.capacity}%` }}
                    ></div>
                </div>
            </div>

            {/* Team */}
            <div className="flex items-center justify-between gap-2 py-3 px-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Team</span>
                </div>
                <span className="font-semibold text-sm text-gray-800">{truck.team}</span>
            </div>

            {/* Alert */}
            {truck.capacity <= 33 && (
                <div className="mt-4 flex items-center gap-2 bg-gradient-to-r from-red-50 to-orange-50 p-3 rounded-xl border border-red-200">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                    <span className="text-sm text-red-700 font-medium">Low capacity alert</span>
                </div>
            )}
        </>
    );
};

export default TruckCard;