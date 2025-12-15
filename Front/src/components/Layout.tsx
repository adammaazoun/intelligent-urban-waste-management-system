import { useState, useEffect, useMemo } from 'react';
import Notifications from './Notifications';
import Sidebar from './Sidebar';
import SidebarData from './SidebarData';
import Map from './map/Map';
import { ChevronRight, LogOut, Bell } from 'lucide-react';
import useStorage from '../hooks/useStorage';
import useDataFetcher from '../hooks/useDataFetcher';

interface LayoutProps {
    role: 'admin' | 'employee';
}

function Layout({ role }: LayoutProps) {
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [smallDevice, setSmallDevice] = useState(false);
    const [isSidebarDataVisible, onSetSidebarDataVisible] = useState(false);

    const { storageValue, setToStorage } = useStorage('activeLink', role === 'employee' ? 'Missions' : "All");
    const { storageValue: selectedItemId, setToStorage: setItemIdToStorage } = useStorage('selectedItemId', "");

    const [isPickingLocation, setIsPickingLocation] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);

    const [refreshKey, setRefreshKey] = useState(0);

    const { data: rawData, allLocationMissionRelatedData, loading, error } = useDataFetcher({
        storageValue: role === 'employee' ? 'Missions' : storageValue,
        refreshTrigger: refreshKey
    });

    const triggerRefresh = () => setRefreshKey(old => old + 1);

    const employeeId = useMemo(() => {
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        return user?.employeeId || user?.id || '';
    }, []);

    const data = useMemo(() => {
        if (role === 'employee') {
            return rawData.filter((item: any) => item.employeeId === employeeId);
        }
        return rawData;
    }, [rawData, role, employeeId]);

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

    // 🔥 Listen for mission updates via notifications and refresh data
    useEffect(() => {
        // Create a custom event listener for mission updates
        const handleMissionUpdate = () => {
            console.log("🔄 Mission updated, refreshing data...");
            triggerRefresh();
        };

        window.addEventListener('mission-updated', handleMissionUpdate);

        return () => {
            window.removeEventListener('mission-updated', handleMissionUpdate);
        };
    }, []);

    return (
        <>
            <Map
                selectedItemId={selectedItemId}
                selectedItem={role === 'employee' ? 'Missions' : storageValue}
                setItemIdToStorage={setItemIdToStorage}
                itemData={data}
                allLocationMissionRelatedData={allLocationMissionRelatedData}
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
                        onRefresh={triggerRefresh}
                    />
                </div>
            </Map>

            {role === 'employee' && (
                <button
                    className="absolute cursor-pointer z-99999 top-4 right-16 p-2 bg-white rounded-full shadow-lg"
                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                    aria-label="Notifications"
                    title="Notifications"
                >
                    <Bell size={22} color="#555" />
                </button>
            )}

            {role === 'employee' && employeeId && (
                <Notifications
                    employeeId={employeeId}
                    isOpen={isNotificationsOpen}
                    onClose={() => setIsNotificationsOpen(false)}
                />
            )}

            <div>
                <button
                    className="absolute cursor-pointer z-99999 top-4 right-3 p-2 bg-white rounded-full shadow-lg"
                    onClick={() => {
                        localStorage.removeItem('user');
                        window.location.href = '/login';
                    }}
                    aria-label="Log out"
                    title="Log out"
                >
                    <LogOut size={22} color="#555" />
                </button>
            </div>
        </>
    );
}

export default Layout;