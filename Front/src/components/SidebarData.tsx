import React, { useEffect, useState, useMemo } from 'react';
import { Search, X, Plus } from 'lucide-react';
import AddItem from './AddItem';
import TruckForm from './TruckForm';
import BinForm from './BinForm';
import DepotForm from './DepotForm';
import EmployeeForm from './EmployeeForm';
import DeleteDialog from './DeleteDialog';
import type { Bin } from '../types/Bin';
import type { Truck } from '../types/Truck';
import type { Depot } from '../types/Depot';
import type { Employee } from '../types/Employee';
import ItemsList from './ItemsList';

interface SidebarDataProps {
  visible: boolean;
  onSetSidebarDataVisible: React.Dispatch<React.SetStateAction<boolean>>;
  selectedItem: string;
  selectedItemId: string;
  setItemIdToStorage: (key: string, value: string) => void;
  data: any;
  isPickingLocation: boolean;
  setIsPickingLocation: React.Dispatch<React.SetStateAction<boolean>>;
  selectedLocation: { lat: number; lng: number } | null;
  setSelectedLocation: React.Dispatch<React.SetStateAction<{ lat: number; lng: number } | null>>;
  role?: 'admin' | 'employee';
  onRefresh?: () => void;
}

const SidebarData = ({ visible, onSetSidebarDataVisible, selectedItem, selectedItemId, setItemIdToStorage, data, role, onRefresh }: SidebarDataProps) => {

  if (selectedItem.toLowerCase() === "all") {
    return null;
  }

  const [searchValue, setSearchValue] = useState('');
  const [addItemPopupState, setAddItemPopupState] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [initItemData, setInitItemData] = useState<Bin | Truck | Depot | Employee | null>(null);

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
      const addr = (ele.location?.address || ele.location?.name || ele.address || '').toString().toLowerCase();
      const name = (ele.fullName || '').toString().toLowerCase();
      const email = (ele.email || '').toString().toLowerCase();
      return id.includes(q) || status.includes(q) || loc.includes(q) || addr.includes(q) || name.includes(q) || email.includes(q);
    });
  }, [data, searchValue]);

  const FormComponent = selectedItem === "Trucks" ? TruckForm
    : selectedItem === "Bins" ? BinForm
      : selectedItem === "Depots" ? DepotForm
        : EmployeeForm;

  return (
    <>
      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <DeleteDialog
          deleteConfirmId={deleteConfirmId}
          selectedItem={selectedItem}
          setDeleteConfirmId={setDeleteConfirmId}
          onRefresh={onRefresh}
        />
      )}

      { /* TODO !! */}
      <AddItem
        visible={addItemPopupState}
        onClose={() => {
          setAddItemPopupState(false);
          // reset edit state
          setIsEdit(false);
          setInitItemData(null);
        }}
        title={
          selectedItem?.toLowerCase() === 'trucks' ? 'Add Truck'
            : selectedItem?.toLowerCase() === 'bins' ? 'Add Bin'
              : selectedItem?.toLowerCase() === 'depots' ? 'Add Depot'
                : 'Add Employee'
        }z
      >
        <FormComponent
          isEdit={isEdit}
          setIsEdit={setIsEdit}
          initItemData={initItemData as any}
          setInitItemData={setInitItemData as any}
          onRefresh={onRefresh}
        />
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
        {(selectedItem?.toLowerCase() !== 'missions' && role !== 'employee') && (
          <button
            className="w-full flex items-center gap-2 justify-center cursor-pointer mb-4 py-2.5 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            onClick={() => setAddItemPopupState(!addItemPopupState)}
          >
            Add New {selectedItem}
            <Plus />
          </button>
        )}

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
        <ItemsList
          selectedItem={selectedItem}
          selectedItemId={selectedItemId}
          setItemIdToStorage={setItemIdToStorage}
          filteredData={filteredData}
          setAddItemPopupState={setAddItemPopupState}
          setIsEdit={setIsEdit}
          setInitItemData={setInitItemData}
          setDeleteConfirmId={setDeleteConfirmId}
          role={role}
          onRefresh={onRefresh}
        />
      </div>
    </>
  );
};

export default SidebarData;