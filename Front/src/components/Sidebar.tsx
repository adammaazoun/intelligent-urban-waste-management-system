import React from 'react';
import { FlagTriangleRight, Trash, Truck, Crosshair, ChevronLeft, ChevronRight } from 'lucide-react';
import useStorage from '../hooks/useStorage';

interface SidebarProps {
  isExpanded: boolean;
  onExpnad: React.Dispatch<React.SetStateAction<boolean>>;
  width: string;
  navBarHeight: string;
}

export default function Sidebar({ isExpanded = false, onExpnad, width = 'w-20', navBarHeight }: SidebarProps) {
  const { storageValue, setToStorage } = useStorage('activeLink', "");
  const links = [
    { id: 'All', icon: FlagTriangleRight, label: 'All' },
    { id: 'Bins', icon: Trash, label: 'Bins' },
    { id: 'Trucks', icon: Truck, label: 'Trucks' },
    { id: 'Missions', icon: Crosshair, label: 'Missions' },
  ];

  function clickLinkHandler(val: string) {
    setToStorage('activeLink', val);
  }

  return (
    <div
      style={{ top: `calc(${navBarHeight} + 2em)`, height: `calc(100vh - ${navBarHeight} - 2em - 1em)` }}
      className={`bar transition-[width] duration-300 pb-4 ease-in-out overflow-hidden shadow-md mb-2 ${width}`}
    >
      {/* Navigation Links */}
      <nav className="flex flex-col items-center justify-between h-full">
        <div className='flex flex-col items-center w-full'>
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = storageValue === link.id;

            return (
              <button
                key={link.id}
                onClick={() => clickLinkHandler(link.id)}
                className={`
                  w-full h-8 cursor-pointer flex flex-1 ${!isExpanded ? "aspect-square" : "px-4 py-2"} items-center gap-3
                  text-xl transition-colors duration-200 hover:bg-[var(--hover-main)] transition-200 whitespace-nowrap
                  ${isActive ? 'bg-[var(--hover-main)] border-l-2 border-[#ffaf6a]' : ''}
                  ${!isExpanded ? 'justify-center px-2' : ' border-l-0'}
                `}
                title={!isExpanded ? link.label : undefined}
              >
                <Icon size={20} color={"white"} />
                {isExpanded && <span className="font-medium">{link.label}</span>}
              </button>
            );
          })}
        </div>
        <div 
          className='flex justify-center items-end flex-1 expand-container cursor-e-resize w-full'
          onClick={onExpnad}
        >
          {isExpanded ? <ChevronLeft color={"#fff"} size={20} /> : <ChevronRight size={20} color={"#eee"} />}
        </div>
      </nav>
    </div>
  );
}