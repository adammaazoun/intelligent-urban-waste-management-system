import { useState } from 'react';

interface UseFormSubmitProps {
  endpoint: string;             // e.g., 'trucks', 'bins'
  isEdit: boolean;
  itemId?: string | number;     // The ID to update (if editing)
  setIsEdit: (val: boolean) => void;
  setInitItemData: (val: any) => void;
  onRefresh?: () => void;
}

export const useFormSubmit = ({
  endpoint,
  isEdit,
  itemId,
  setIsEdit,
  setInitItemData,
  onRefresh
}: UseFormSubmitProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const submit = async <T,>(payload: T, onSuccessReset: () => void) => {
    setIsLoading(true);
    try {
      // 1. Construct URL and Method
      const url = `http://localhost:9090/api/${endpoint}${isEdit && itemId ? '/' + itemId : ''}`;
      const method = isEdit ? 'PUT' : 'POST';

      // 2. Make Request
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      // 3. Handle Result
      if (response.ok) {
        alert(`${endpoint.slice(0, -1)} saved successfully!`); // e.g. "truck saved"

        // Run the specific form field resets passed from the component
        onSuccessReset();

        // Run the global state resets
        setIsEdit(false);
        setInitItemData(null);

        if (onRefresh) {
          onRefresh();
        }
      } else {
        console.error(`Error saving ${endpoint}:`, response.statusText);
        alert(`Error saving ${endpoint}. Please try again.`);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return { isLoading, submit };
};