import { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Map from './components/Map';

function App() {
  const navBarHeight = "48px";
  const [isExpanded, setIsExpanded] = useState(false);
  const [smallDevice, setSmallDevice] = useState(false);

  function sidebarHandler() {
    setIsExpanded(!isExpanded);
  } 

  const width = useMemo(() => {
    if (isExpanded) return smallDevice ? 'w-[calc(100%-1rem)]' : 'w-48';
    return 'w-14';
  }, [isExpanded, smallDevice]);


  // TODO: delete this and replace the false init value useState of smallDevice with (window.innerWidth < 768)
  useEffect(() => {
    const handleResize = () => setSmallDevice(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <Map>
      <Navbar navBarHeight={navBarHeight} />
      <Sidebar isExpanded={isExpanded} onExpnad={sidebarHandler} navBarHeight={navBarHeight} width={width} />
    </Map> 
  );
}

export default App;