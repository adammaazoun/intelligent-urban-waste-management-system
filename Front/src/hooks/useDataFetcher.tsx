import { useState, useEffect } from 'react';
import apiCall from '../api/apiClient';
import type { Bin } from '../types/Bin';
import type { Truck } from '../types/Truck';
import type { Depot } from '../types/Depot';

interface UseDataFetcherProps {
    storageValue: string;
}

const useDataFetcher = ({ storageValue }: UseDataFetcherProps) => {
    const [data, setData] = useState<(Bin | Truck | Depot)[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);

            try {
                if (!storageValue || storageValue.toLowerCase() === "all") {
                    // Fetch both APIs and combine results
                    const [depotsData, binsData, trucksData] = await Promise.all([
                        apiCall<Depot[]>('/depots', 'GET'),
                        apiCall<Bin[]>('/bins', 'GET'),
                        apiCall<Truck[]>('/trucks', 'GET'),
                    ]);
                    setData([...depotsData, ...binsData, ...trucksData]);
                } else {
                    const result = await apiCall<(Bin | Truck | Depot)[]>(`/${storageValue.toLowerCase()}`, 'GET');
                    console.log(result);
                    setData(result);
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
    }, [storageValue]);

    return { data, loading, error };
}

export default useDataFetcher