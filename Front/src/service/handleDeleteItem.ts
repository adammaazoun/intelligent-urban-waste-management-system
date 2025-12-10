
const handleDeleteItem = async (id: string, selectedItem: string, setIsDeleting: any, setDeleteConfirmId: any, onRefresh?: () => void) => {

  setIsDeleting(true);
  try {
    const endpoint = `http://localhost:9090/api/${selectedItem.toLowerCase()}/${id}`;

    const response = await fetch(endpoint, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      setDeleteConfirmId(null);
      if (onRefresh) {
        onRefresh();
      }
    } else {
      console.error(`Error deleting ${selectedItem}:`, response.statusText);
      alert(`Error deleting ${selectedItem.slice(0, -1)}. Please try again.`);
    }
  } catch (error) {
    console.error('Error:', error);
    alert(`Error deleting ${selectedItem.slice(0, -1)}. Please try again.`);
  } finally {
    setIsDeleting(false);
  }

  return {}
}

export default handleDeleteItem