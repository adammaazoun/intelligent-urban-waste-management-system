import { Trash2, Waypoints, Droplets, AlertCircle } from 'lucide-react';
import { getBinTypeColor, getLevelColor, getStatusColor } from '../utils/styleValues';
import type { Bin } from '../types/Bin';

interface BinCardProps {
    bin: Bin;
}

const BinCard = ({ bin }: BinCardProps) => {
    // TODO: delete this obj and make API call to get bin data by ID stored in localstorage with selectedItemId
    // const bin = {
    //     id: 'B0006',
    //     type: 'glass',
    //     fillLevel: 20,
    //     status: 'normal',
    //     location: '123 Main St, Downtown'
    // };

    return (
        <>
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                    <div className="bg-linear-to-br from-emerald-400 to-emerald-600 p-3 rounded-xl shadow-md">
                        <Trash2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800 text-xl">{bin.id}</h3>
                        <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${getBinTypeColor(bin.type)}`}>
                            {bin.type}
                        </span>
                    </div>
                </div>
            </div>

            {/* Fill Level Progress */}
            <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <Droplets className="w-5 h-5 text-blue-500" /> 
                        <span className="text-sm font-medium text-gray-700">Fill Level</span>
                    </div>
                    <span className={`font-bold text-lg ${getLevelColor(bin.fillLevel)}`}>
                        {bin.fillLevel}%
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                    <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                            bin.fillLevel <= 33 ? 'bg-green-500' : 
                            bin.fillLevel <= 66 ? 'bg-orange-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${bin.fillLevel}%` }}
                    ></div>
                </div>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between gap-2 py-3 px-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2">
                    <Waypoints className="w-5 h-5 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Status</span>
                </div>
                <span className={`${getStatusColor(bin.status)} font-semibold text-sm capitalize`}>
                    {bin.status}
                </span>
            </div>

            {/* Alert */}
            {bin.fillLevel >= 80 && (
                <div className="mt-4 flex items-center gap-2 bg-linear-to-r from-red-50 to-orange-50 p-3 rounded-xl border border-red-200">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                    <span className="text-sm text-red-700 font-medium">Needs collection soon</span>
                </div>
            )}
        </>
    );
};

export default BinCard;