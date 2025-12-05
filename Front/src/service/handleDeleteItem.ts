
const handleDeleteItem = async (id: string, selectedItem: string, setIsDeleting: any, setDeleteConfirmId: any) => {

    setIsDeleting(true);
    try {
      const endpoint = selectedItem.toLowerCase() === 'trucks' ? `http://localhost:9090/api/trucks/${id}` : `http://localhost:9090/api/bins/${id}`;

      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        console.log(`${selectedItem} deleted successfully`);
        setDeleteConfirmId(null);
        // refresh data here if you have a refresh function
        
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