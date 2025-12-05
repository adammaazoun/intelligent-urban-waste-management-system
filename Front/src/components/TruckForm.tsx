import React, { useState } from 'react';

const TruckForm = () => {
  // Page 1 fields (truck details)
  const [capacity, setCapacity] = useState('');
  const [status, setStatus] = useState('Available');

  // Page 2 field (location selected from map)
  const [selectedLat, setSelectedLat] = useState<number | undefined>();
  const [selectedLng, setSelectedLng] = useState<number | undefined>();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLat || !selectedLng) return;

    setIsLoading(true);
    try {
      const truckData = {
        capacity: parseFloat(capacity),
        status,
        // TODO: replace this commented code with depot location when implemented
        // location: {
        //   latitude: selectedLat,
        //   longitude: selectedLng,
        // },
      };

      const response = await fetch('http://localhost:9090/api/trucks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(truckData),
      });

      if (response.ok) {
        const savedTruck = await response.json();
        console.log('Truck saved successfully:', savedTruck);
        alert('Truck saved successfully!');
        // Reset form
        setCapacity('');
        setStatus('active');
        setSelectedLat(undefined);
        setSelectedLng(undefined);
      } else {
        console.error('Error saving truck:', response.statusText);
        alert('Error saving truck. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error saving truck. Please try again.');
    } finally {
      setIsLoading(false);
    }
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
              onChange={(e) => setCapacity(e.target.value)}
              placeholder="e.g., 5000"
              className="w-full bg-white text-gray-900 border-2 border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              required
            />
          </div>

          {/* Page 1 Footer */}
          <div className="flex justify-between gap-2 mt-6 pt-4 border-t border-gray-100">
            <span className="text-sm text-gray-500 font-medium">1 / 1</span>
          </div>
        </div>
    </form>
  );
};

export default TruckForm;
