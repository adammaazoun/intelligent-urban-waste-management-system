import { useState, useEffect } from 'react';
import apiCall from '../api/apiClient';
import type { Bin } from '../types/Bin';
import type { Truck } from '../types/Truck';
import type { Depot } from '../types/Depot';
import type { Mission } from '../types/Mission';
import type { Employee } from '../types/Employee';

interface UseDataFetcherProps {
    storageValue: string;
    refreshTrigger?: number;
}

async function getAll() {
    const [depotsData, binsData, trucksData] = await Promise.all([
        apiCall<Depot[]>('/depots', 'GET'),
        apiCall<Bin[]>('/bins', 'GET'),
        apiCall<Truck[]>('/trucks', 'GET'),
    ]);
    return [...depotsData, ...binsData, ...trucksData]
}

const useDataFetcher = ({ storageValue, refreshTrigger = 0 }: UseDataFetcherProps) => {
    const [data, setData] = useState<(Bin | Truck | Depot | Mission | Employee)[]>([]);
    const [allLocationMissionRelatedData, setAllLocationData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);

            try {
                if (!storageValue || storageValue.toLowerCase() === "all") {
                    // Fetch both APIs and combine results
                    const val = await getAll()
                    setData(val);
                } else if (storageValue.toLowerCase() === "missions") {
                    const missionsData = await apiCall<Mission[]>('/missions', 'GET');
                    setData(missionsData);
                    const val = await getAll()
                    setAllLocationData(val);
                } else {
                    const result = await apiCall<(Bin | Truck | Depot | Employee)[]>(`/${storageValue.toLowerCase()}`, 'GET');
                    // sort missions by creation data so they can be seen sorted in the sidebar
                    const sorted = [...result].sort((a: any, b: any) => {
                        const ad = a?.date || a?.LocalDateTime || 0;
                        const bd = b?.date || b?.LocalDateTime || 0;
                        return new Date(bd).getTime() - new Date(ad).getTime();
                    });
                    setData(sorted);
                }
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : "Failed to fetch data";
                setError(errorMessage);
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [storageValue, refreshTrigger]);

    return { data, allLocationMissionRelatedData, loading, error };
}

export default useDataFetcher