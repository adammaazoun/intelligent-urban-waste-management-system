import { FlagTriangleRight, Trash, Truck, Crosshair, ChevronLeft, ChevronRight, Warehouse, User } from 'lucide-react';

interface SidebarProps {
  isExpanded: boolean;
  onExpnad: () => void;
  width: string;
  smallDevice?: boolean;
  selectedItem?: string;
  setToStorage: (a: string, b: string) => void;
  setItemIdToStorage: (a: string, b: string) => void;
  role?: 'admin' | 'employee';
}

export default function Sidebar({ isExpanded = false, onExpnad, width, smallDevice, selectedItem, setToStorage, setItemIdToStorage, role = 'admin' }: SidebarProps) {
  const allLinks = [
    { id: 'All', icon: FlagTriangleRight, label: 'All' },
    { id: 'Bins', icon: Trash, label: 'Bins' },
    { id: 'Trucks', icon: Truck, label: 'Trucks' },
    { id: 'Depots', icon: Warehouse, label: 'Depots' },
    { id: 'Missions', icon: Crosshair, label: 'Missions' },
    { id: 'Employees', icon: User, label: 'Employees' },
  ];

  const links = role === 'employee'
    ? allLinks.filter(link => link.id === 'Missions')
    : allLinks;

  function clickLinkHandler(val: string) {
    setToStorage('activeLink', val);
    setItemIdToStorage('selectedItemId', '');
  }

  return (
    <nav className={`relative bg-[var(--main-bg)] shadow-[0_0_2px_black] z-5 ${width} flex rounded-xl flex-col pb-4 justify-between gap-8 h-full transition-[width] duration-300`}>
      {/* logo */}
      <a className='px-1 ' href="/">
        <img className='h-14 w-14' src="./logoSmartBins.png" alt="" />
      </a>
      {/* filters */}
      <div className='flex flex-col items-center w-full'>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = selectedItem === link.id;

          return (
            <button
              key={link.id}
              onClick={() => clickLinkHandler(link.id)}
              className={`
                  w-full cursor-pointer flex flex-1 ${!isExpanded ? "aspect-square" : "px-4 py-2"} items-center gap-3
                  text-xl transition-colors duration-200 hover:bg-[var(--hover-main)] whitespace-nowrap
                  ${isActive ? 'bg-[var(--hover-main)] border-l-2 border-[#ffaf6a]' : ''}
                  ${!isExpanded ? 'justify-center px-2' : 'border-l-0'}
                `}
              title={!isExpanded ? link.label : undefined}
            >
              <Icon size={19} color={"white"} />
              {isExpanded && <span className="font-medium">{link.label}</span>}
            </button>
          );
        })}
      </div>
      {/* footer */}
      <div
        className='flex justify-center items-end flex-1 expand-container cursor-e-resize w-full'
        onClick={onExpnad}
      >
        {!smallDevice &&
          (isExpanded ? <ChevronLeft color={"#fff"} size={20} /> : <ChevronRight size={20} color={"#eee"} />)
        }
      </div>
    </nav>
  );
}