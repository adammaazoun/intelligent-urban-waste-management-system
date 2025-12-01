import { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import SidebarData from './components/SidebarData';
import Map from './components/Map';
import { ChevronRight } from 'lucide-react';
import useStorage from './hooks/useStorage';
import useDataFetcher from './hooks/useDataFetcher';

function App() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [smallDevice, setSmallDevice] = useState(false);
  const [isSidebarDataVisible, onSetSidebarDataVisible] = useState(false);
  const { storageValue, setToStorage } = useStorage('activeLink', "All");
  const { storageValue: selectedItemId, setToStorage: setItemIdToStorage } = useStorage('selectedItemId', "");

  const { data, loading, error } = useDataFetcher({ storageValue });

  function sidebarHandler() {
    // for mobile devices, prevent expanding of sidebar
    if (smallDevice) return;
    setIsExpanded(!isExpanded);
  } 

  const width = useMemo(() => {
    if (smallDevice) return 'w-14';
    return isExpanded ? 'w-52' : 'w-16';
  }, [isExpanded, smallDevice]);


  // TODO: delete this and replace the false init value useState of smallDevice with (window.innerWidth < 768)
  useEffect(() => {
    const handleResize = () => setSmallDevice(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <Map selectedItemId={selectedItemId} setItemIdToStorage={setItemIdToStorage} icons={data} loading={loading} error={error}>
      <div
        style={{  height: `calc(100vh - 2rem)` }}
        className={`bar flex w-fit mb-2 mr-8`}
      >
        <Sidebar isExpanded={isExpanded} smallDevice={smallDevice} onExpnad={sidebarHandler} width={width} selectedItem={storageValue} setToStorage={setToStorage} setItemIdToStorage={setItemIdToStorage} />
        {(!isSidebarDataVisible && storageValue && storageValue.toLowerCase() !== "all") && (
          <button
            onClick={() => onSetSidebarDataVisible(true)}
            className="cursor-pointer absolute left-full top-20 h-15 -translate-y-1/2 -translate-x-1 p-1 rounded-md bg-[var(--main-bg)] shadow-lg z-10 hover:bg-opacity-90 transition-all"
            aria-label="Open data sidebar"
            title="Open details"
          >
            <ChevronRight size={18} color="white" />
          </button>
        )}
        <SidebarData visible={isSidebarDataVisible} onSetSidebarDataVisible={onSetSidebarDataVisible} selectedItem={storageValue} selectedItemId={selectedItemId} setItemIdToStorage={setItemIdToStorage} data={data} error={error} />
      </div>
    </Map> 
  );
}

export default App;