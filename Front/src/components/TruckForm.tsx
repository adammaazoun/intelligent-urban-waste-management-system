import React, { useState, useEffect } from 'react';
import type { Truck } from '../types/Truck';
import { Loader } from 'lucide-react';
import { useFormSubmit } from '../hooks/handleSubmitItem';

interface TruckFormProps {
  isEdit: boolean;
  setIsEdit: React.Dispatch<React.SetStateAction<boolean>>;
  initItemData: Truck;
  setInitItemData: React.Dispatch<React.SetStateAction<Truck | null>>;
}

const TruckForm = ({ isEdit, setIsEdit, initItemData, setInitItemData }: TruckFormProps) => {
  // Page 1 fields (truck details)
  const [capacity, setCapacity] = useState(0);
  const [status, setStatus] = useState('Available');

  // Page 2 field (location selected from map)
  // const [selectedLat, setSelectedLat] = useState<number | undefined>();
  // const [selectedLng, setSelectedLng] = useState<number | undefined>();

  // Populate form fields if in edit mode
  useEffect(() => {
    if (isEdit) {
      setCapacity(initItemData.capacity);
      setStatus(initItemData.status);
      // if (initItemData.location) {
      //   setSelectedLat(initItemData.location.latitude);
      //   setSelectedLng(initItemData.location.longitude);
      // }
    }
  }, [isEdit]);

      
    const { isLoading, submit } = useFormSubmit({
      endpoint: 'trucks',
      isEdit,
      itemId: initItemData?.id,
      setIsEdit,
      setInitItemData
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // if (!selectedLat || !selectedLng) return;
    const truckData = {
      capacity: capacity,
      status,
      // TODO: replace this commented code with depot location when implemented
      // location: {
      //   latitude: selectedLat,
      //   longitude: selectedLng,
      // },
    };

    submit(truckData, () => {
    // reset fields
    setCapacity(0);
    setStatus('Available');
    // setSelectedLat(undefined);
    // setSelectedLng(undefined);
    });
  };


  return (
    <form onSubmit={handleSubmit} className="relative w-full overflow-hidden bg-white">
      
      {/* --- PAGE 1: Details --- */}
      <div
        className={`transition-all duration-300 ease-in-out space-y-4 p-1`}
      >
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Capacity (kg)</label>
            <input
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              placeholder="e.g., 5000"
              className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Status</label>
            <select
              value={initItemData ? initItemData.status : status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            >
              <option value="Available">Available</option>
              <option value="In Task">In Task</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>

          {/* Page 1 Footer */}
          <div className="flex justify-between gap-2 mt-6 pt-4 border-t border-gray-100">
            <span className="text-sm text-gray-500 font-medium">1 / 1</span>
            {/* TODO make disabled look like this !selectedLat || !selectedLng || isLoading     if u add a map selection for truck  */}
            <button
                type="submit"
                disabled={isLoading}
                className={`px-4 py-2 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2`}
            >
                {isLoading ? (
                    <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Saving...
                    </>
                ) : (
                    'Save Bin'
                )}
            </button>
          </div>
        </div>
    </form>
  );
};

export default TruckForm;
