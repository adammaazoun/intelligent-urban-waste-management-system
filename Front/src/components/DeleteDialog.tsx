import React, { useState } from 'react'
import handleDeleteItem from '../service/handleDeleteItem.ts';

interface DeleteDialogProps {
    selectedItem: string;
    deleteConfirmId: string;
    setDeleteConfirmId: React.Dispatch<React.SetStateAction<string | null>>;
    onRefresh?: () => void;
}

const DeleteDialog = ({ deleteConfirmId, selectedItem, setDeleteConfirmId, onRefresh }: DeleteDialogProps) => {
    const [isDeleting, setIsDeleting] = useState(false);

    return (
        <div className="fixed inset-0 z-[1001] bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Delete</h3>
                <p className="text-gray-600 mb-6">
                    Are you sure you want to delete this {selectedItem.slice(0, -1).toLowerCase()}? This action cannot be undone.
                </p>
                <div className="flex gap-3 justify-end">
                    <button
                        onClick={() => setDeleteConfirmId(null)}
                        disabled={isDeleting}
                        className="px-4 py-2 rounded bg-gray-200 text-gray-700 text-sm hover:bg-gray-300 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => handleDeleteItem(deleteConfirmId, selectedItem, setIsDeleting, setDeleteConfirmId, onRefresh)}
                        disabled={isDeleting}
                        className="px-4 py-2 rounded bg-red-600 text-white text-sm hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default DeleteDialog