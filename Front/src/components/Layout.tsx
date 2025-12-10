import { useState, useEffect, useMemo } from 'react';
import Sidebar from './Sidebar';
import SidebarData from './SidebarData';
import Map from './map/Map';
import { ChevronRight } from 'lucide-react';
import useStorage from '../hooks/useStorage';
import useDataFetcher from '../hooks/useDataFetcher';
import { LogOut } from 'lucide-react';

interface LayoutProps {
    role: 'admin' | 'employee';
}

function Layout({ role }: LayoutProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [smallDevice, setSmallDevice] = useState(false);
    const [isSidebarDataVisible, onSetSidebarDataVisible] = useState(false);

    const { storageValue, setToStorage } = useStorage('activeLink', role === 'employee' ? 'Missions' : "All");
    const { storageValue: selectedItemId, setToStorage: setItemIdToStorage } = useStorage('selectedItemId', "");

    const [isPickingLocation, setIsPickingLocation] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);

    const { data: rawData, allLocationMissionRelatedData, loading, error } = useDataFetcher({ storageValue: role === 'employee' ? 'Missions' : storageValue });

    // todo: delete this
    const data = useMemo(() => {
        if (role === 'employee') {
            const STATIC_EMPLOYEE_ID = 'E004';
            return rawData.filter((item: any) => item.employeeId === STATIC_EMPLOYEE_ID);
        }
        return rawData;
    }, [rawData, role]);

    function sidebarHandler() {
        if (smallDevice) return;
        setIsExpanded(!isExpanded);
    }

    const width = useMemo(() => {
        if (smallDevice) return 'w-14';
        return isExpanded ? 'w-52' : 'w-16';
    }, [isExpanded, smallDevice]);

    useEffect(() => {
        const handleResize = () => setSmallDevice(window.innerWidth < 768);
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Filter Sidebar links based on role
    // We need to pass the role to Sidebar to filter links

    return (
        <>
            <Map
                selectedItemId={selectedItemId}
                selectedItem={role === 'employee' ? 'Missions' : storageValue}
                setItemIdToStorage={setItemIdToStorage}
                itemData={data}
                allLocationMissionRelatedData={allLocationMissionRelatedData}
                loading={loading}
                error={error}
                isPickingLocation={isPickingLocation}
                selectedLocation={selectedLocation}
                onLocationSelect={(lat: number, lng: number) => {
                    setSelectedLocation({ lat, lng });
                    setIsPickingLocation(false);
                }}
            >
                <div
                    style={{ height: `calc(100vh - 2rem)` }}
                    className={`bar flex w-fit mb-2 mr-8`}
                >
                    <Sidebar
                        isExpanded={isExpanded}
                        smallDevice={smallDevice}
                        onExpnad={sidebarHandler}
                        width={width}
                        selectedItem={role === 'employee' ? 'Missions' : storageValue}
                        setToStorage={setToStorage}
                        setItemIdToStorage={setItemIdToStorage}
                        role={role}
                    />

                    {(!isSidebarDataVisible && (role === 'employee' || (storageValue && storageValue.toLowerCase() !== "all"))) && (
                        <button
                            onClick={() => onSetSidebarDataVisible(true)}
                            className="cursor-pointer absolute left-full top-20 h-15 -translate-y-1/2 -translate-x-1 p-1 rounded-md bg-[var(--main-bg)] shadow-lg hover:bg-opacity-90 transition-all"
                            aria-label="Open data sidebar"
                            title="Open details"
                        >
                            <ChevronRight size={18} color="white" />
                        </button>
                    )}

                    <SidebarData
                        visible={isSidebarDataVisible}
                        onSetSidebarDataVisible={onSetSidebarDataVisible}
                        selectedItem={role === 'employee' ? 'Missions' : storageValue}
                        selectedItemId={selectedItemId}
                        setItemIdToStorage={setItemIdToStorage}
                        data={data}
                        isPickingLocation={isPickingLocation}
                        setIsPickingLocation={setIsPickingLocation}
                        selectedLocation={selectedLocation}
                        setSelectedLocation={setSelectedLocation}
                        role={role}
                    />
                </div>
            </Map>
            <div>
                <button
                    className="absolute cursor-pointer z-99999 top-4 right-3 p-2 bg-white rounded-full shadow-lg"
                    onClick={() => {
                        window.location.href = '/login';
                    }}
                    aria-label="Log out"
                    title="Log out"
                >
                    <LogOut size={22} color="gray" />
                </button>
            </div>
        </>
    );
}

export default Layout;
