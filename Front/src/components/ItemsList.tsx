import React from 'react'
import { MapPin, Truck as TruckIcon, Trash, Trash2, SquarePen, Warehouse, User, Mail, Phone, MapPinHouse } from 'lucide-react';


interface ItemsListProps {
  selectedItem: string;
  selectedItemId: string;
  setItemIdToStorage: (key: string, value: string) => void;
  filteredData?: any[];
  setAddItemPopupState: React.Dispatch<React.SetStateAction<boolean>>;
  setIsEdit: React.Dispatch<React.SetStateAction<boolean>>;
  setInitItemData: React.Dispatch<React.SetStateAction<any>>;
  setDeleteConfirmId: React.Dispatch<React.SetStateAction<string | null>>;
}

const ItemsList = ({ selectedItem, selectedItemId, setItemIdToStorage, filteredData = [], setAddItemPopupState, setIsEdit, setInitItemData, setDeleteConfirmId }: ItemsListProps) => {

  const getStatusDotColor = (status: string) => {
    switch (status?.toLowerCase()) {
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
    switch (status?.toLowerCase()) {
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

  const isEmployee = selectedItem.toLowerCase() === 'employees';

  return (
    <div className="space-y-3 max-h-[calc(100vh-15rem)]! overflow-y-auto pr-1">
      {filteredData.map((ele: any, index: number) => (
        console.log(ele),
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
              onClick={() => {
                // show add item popup in edit mode
                setAddItemPopupState(true);
                // set edit state
                setIsEdit(true);
                setInitItemData(ele);
              }}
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
                ) : selectedItem.toLowerCase() === 'depots' ? (
                  <Warehouse className="w-5 h-5 text-gray-600" />
                ) : isEmployee ? (
                  <User className="w-5 h-5 text-gray-600" />
                ) : (
                  <Trash2 className="w-5 h-5 text-gray-600" />
                )
              }
              {/* Status Dot (Not for employees) */}
              {!isEmployee && (
                <span className={`absolute top-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${getStatusDotColor(ele.status)}`} />
              )}
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              {isEmployee ? (
                <>
                  <h3 className="font-bold text-gray-800 text-sm truncate">{ele.fullName}</h3>
                  <div className='flex items-center gap-1.5 mt-1 text-xs text-gray-600'>
                    <Mail className='w-3 h-3 shrink-0' />
                    <span className="truncate">{ele.email}</span>
                  </div>
                  <div className='flex items-center gap-1.5 mt-0.5 text-xs text-gray-600'>
                    <Phone className='w-3 h-3 shrink-0' />
                    <span className="truncate">{ele.phone}</span>
                  </div>
                  <div className='flex items-center gap-1.5 mt-0.5 text-xs text-gray-600'>
                    <MapPinHouse className='w-3 h-3 shrink-0' />
                    <span className="truncate">{ele.address}</span>
                  </div>
                </>
              ) : (
                <>
                  <span className="font-bold text-gray-800 uppercase text-sm">{ele.id}</span>
                  <p className={`text-xs font-medium capitalize mt-0.5 ${getStatusTextColor(ele.status)}`}>
                    Status: {ele.status}
                  </p>
                  <div className='flex items-center gap-1 mt-1'>
                    <MapPin className='w-3 h-3 text-blue-500 shrink-0' />
                    <p className="text-xs text-gray-600 truncate">
                      {ele.location?.latitude?.toFixed(5)}, {ele.location?.longitude?.toFixed(5)}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default ItemsList