import React from 'react'
import { X } from 'lucide-react'

interface AddItemProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children?: React.ReactNode;
}

const AddItem: React.FC<AddItemProps> = ({ visible, onClose, title = 'Add Item', children }) => {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      aria-modal="true"
      role="dialog"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

      <div
        className="relative z-10 w-[min(720px,90vw)] bg-white rounded-xl shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 p-1 rounded hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        <h3 className="text-lg text-black font-semibold mb-4">{title}</h3>

        <div className="relative overflow-hidden min-h-[200px]">
          {children}
        </div>
      </div>
    </div>
  )
}

export default AddItem