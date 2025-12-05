import React, { useEffect, useState, useMemo } from 'react';
import { Search, MapPin, Truck as TruckIcon, Trash, Trash2, X, Plus, SquarePen } from 'lucide-react';
import AddItem from './AddItem';
import TruckForm from './TruckForm';
import BinForm from './BinForm';
import DeleteDialog from './DeleteDialog';

const getStatusDotColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
    case 'available':
      return 'bg-green-500';
    case 'glass':
    case 'collecting':
      return 'bg-blue-500';
    case 'offline':
    case 'maintenance':
    case 'inactive': 
    case 'damaged':
      return 'bg-red-500'; 
    case 'busy':
      return 'bg-yellow-500'; 
    default:
      return 'bg-gray-500';
  }
};

const getStatusTextColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
    case 'available':
    case 'organic':
      return 'text-green-500';
    case 'glass':
    case 'collecting':
      return 'text-blue-500';
    case 'offline':
    case 'maintenance':
    case 'inactive':  
    case 'damaged':
      return 'text-red-500'; 
    case 'plastic':
      return 'text-gray-500'; 
    default:
      return 'text-yellow-500';
  }
};

interface SidebarDataProps {
  visible: boolean;
  onSetSidebarDataVisible: React.Dispatch<React.SetStateAction<boolean>>;
  selectedItem: string;
  selectedItemId: string;
  setItemIdToStorage: (key: string, value: string) => void;
  data: any;
  loading: boolean;
  error: string;
  isPickingLocation: boolean;
  setIsPickingLocation: React.Dispatch<React.SetStateAction<boolean>>;
  selectedLocation: { lat: number; lng: number } | null;
  setSelectedLocation: React.Dispatch<React.SetStateAction<{ lat: number; lng: number } | null>>;
}

const SidebarData: React.FC<SidebarDataProps> = ({ visible, onSetSidebarDataVisible, selectedItem, selectedItemId, setItemIdToStorage, data, loading, error, isPickingLocation, setIsPickingLocation, selectedLocation, setSelectedLocation }) => {
  const [searchValue, setSearchValue] = useState('');
  const [addItemPopupState, setAddItemPopupState] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    setSearchValue('');
  }, [selectedItem]);

  const filteredData = useMemo(() => {
    const items = Array.isArray(data) ? data : [];
    const q = searchValue.trim().toLowerCase();
    if (!q) return items;
    return items.filter((ele: any) => {
      const id = (ele.id || '').toString().toLowerCase();
      const status = (ele.status || '').toString().toLowerCase();
      const loc = ele.location
        ? `${ele.location.latitude ?? ''} ${ele.location.longitude ?? ''}`
        : '';
      const addr = (ele.location?.address || ele.location?.name || '').toString().toLowerCase();
      return id.includes(q) || status.includes(q) || loc.includes(q) || addr.includes(q);
    });
  }, [data, searchValue]);

  
  const FormComponent = selectedItem === "Trucks" ? TruckForm : BinForm;
  return (
    <>
      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <DeleteDialog deleteConfirmId={deleteConfirmId} selectedItem={selectedItem} setDeleteConfirmId={setDeleteConfirmId} />
      )}

      <AddItem 
        visible={addItemPopupState} 
        onClose={() => setAddItemPopupState(false)}
        title={selectedItem === 'Trucks' ? 'Add Truck' : 'Add Bin'}
      >
        <FormComponent isPickingLocation={isPickingLocation} setIsPickingLocation={setIsPickingLocation} selectedLocation={selectedLocation} setSelectedLocation={setSelectedLocation} />
      </AddItem>
      <div 
        className={`
          shrink-0 w-max bg-white rounded-xl shadow-lg border p-4 border-gray-100 transition-all duration-300 ease-in-out
          ${visible ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0 pointer-events-none absolute'}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-xl font-bold text-gray-800">{selectedItem}</h2>
          <button
            onClick={() => onSetSidebarDataVisible?.(false)}
            aria-label="Close Sidebar"
            className="cursor pointer p-1 rounded hover:bg-gray-100 transition-colors"
            >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Add New Item */}
        <button
          className="w-full flex items-center gap-2 justify-center cursor-pointer mb-4 py-2.5 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          onClick={() => setAddItemPopupState(!addItemPopupState)}
        >
          Add New {selectedItem}
          <Plus />
        </button>

        {/* Search Input */}
        <div className="relative mb-5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={`Search ${selectedItem} by id, status, location ...`}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-200"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
        </div>

        {/* Items List */}
        <div className="space-y-3 max-h-[calc(100vh-15rem)]! overflow-y-auto pr-1">
          {filteredData.map((ele: any, index: number) => (
            <div
              key={`${ele.id}-${index}`}
              onClick={() => setItemIdToStorage?.('selectedItemId', ele.id)}
              className={`
                cursor-pointer p-3 border border-gray-200 rounded-lg transition-colors relative group
                ${ele.id === selectedItemId ? 'bg-gray-200' : 'hover:bg-gray-100 bg-white'}
              `}
              aria-selected={ele.id === selectedItemId}
            >
              {/* Delete & Modify Icons - Appears on Hover */}
              <div className='space-x-1 absolute top-1 right-1 opacity-0 group-hover:opacity-100'>
                <button
                  // onClick={(e) => {
                  //   e.stopPropagation();
                  //   setDeleteConfirmId(ele.id);
                  // }}
                  className="p-2 rounded-lg bg-blue-50 text-blue-600 transition-opacity hover:bg-blue-100"
                  aria-label="Delete item"
                >
                  <SquarePen className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteConfirmId(ele.id);
                  }}
                  className="p-2 rounded-lg bg-red-50 text-red-600 transition-opacity hover:bg-red-100"
                  aria-label="Delete item"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-start gap-3">
                {/* Icon and Status Dot Container */}
                <div className="relative p-2 bg-gray-100 rounded-full shrink-0">
                  {
                    selectedItem.toLowerCase() === 'trucks' ? (
                      <TruckIcon className="w-5 h-5 text-gray-600" /> 
                    ) : (
                      <Trash2 className="w-5 h-5 text-gray-600" />
                    )
                  }
                  {/* Status Dot */}
                  <span className={`absolute top-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${getStatusDotColor(ele.status)}`} />
                </div>
                
                {/* Truck Details */}
                <div>
                  <span className="font-bold text-gray-800 uppercase text-sm">{ele.id}</span>
                  <p className={`text-xs font-medium capitalize mt-0.5 ${getStatusTextColor(ele.status)}`}>
                    Status: {ele.status}
                  </p>
                  <div className='flex items-center gap-1 mt-1'>
                    <MapPin className='w-3 h-3 text-blue-500 shrink-0' />
                    <p className="text-xs text-gray-600 truncate">
                      {ele.location.latitude.toFixed(5)}, {ele.location.longitude.toFixed(5)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>      
  );
};

export default SidebarData;