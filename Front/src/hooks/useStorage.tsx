import { useState } from 'react'

const useStorage = (key: string, val: string) => {
    const [storageValue, setStorageValue] = useState(() => {
        const storedValue = localStorage.getItem(key);
        return storedValue !== null ? storedValue : val;
    });

    function setToStorage(key: string, value: string) {        
        console.log("rendered");
        localStorage.setItem(key, value);
        setStorageValue(value);
    }

  return { storageValue, setToStorage }
}

export default useStorage