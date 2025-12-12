import { useEffect, useState } from 'react';
import { baseURL } from '../../api/apiClient';

const useLiveTruck = (truckId) => {
  const [liveTruck, setLiveTruck] = useState(null);

  useEffect(() => {
    if (!truckId) {
      setLiveTruck(null);
      return;
    }

    let cancelled = false;
    const url = `${baseURL}/trucks/${truckId}`;

    const fetchOnce = async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setLiveTruck(data);
      } catch (e) {
        // ignore
      }
    };

    fetchOnce();
    const intervalId = setInterval(fetchOnce, 1000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [truckId]);

  return liveTruck;
};

export default useLiveTruck;
