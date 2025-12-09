export const getTruckStatusColor = (status: string) => {
  switch(status?.toLowerCase()) {
    case 'available': return 'bg-green-100 text-green-700';
    case 'collecting': return 'bg-yellow-100 text-yellow-700';
    case 'maintenance': return 'bg-red-100 text-red-700';
    case 'offline': return 'bg-gray-100 text-gray-700';
    default: return 'bg-yellow-100 text-yellow-700';
  }
};

export const getStatusColor = (status: string) => {
    switch(status?.toLowerCase()) {
        case 'normal': 
        case 'active': 
            return 'text-green-700';
        case 'damaged': 
        case 'inactive': 
            return 'text-red-700';
        case 'full': return 'text-red-700';
        default: return 'text-gray-700';
    }
};

export const getBinTypeColor = (type: string) => {
    switch(type?.toLowerCase()) {
        case 'plastic': return 'text-gray-700 bg-gray-100';
        case 'organic': return 'bg-green-100 text-green-700';
        case 'glass': return 'text-blue-700 bg-blue-100';
        default: return 'bg-yellow-100 text-yellow-700';
    }
};

export const getLevelColor = (capacity: number) => {
    if (capacity <= 33) return 'text-green-600';
    if (capacity <= 66) return 'text-orange-600';
    return 'text-red-600';
};