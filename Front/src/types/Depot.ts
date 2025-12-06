export interface Depot {
  id: string;
  name: string;
  location: Location;
  capacity: number;          // Maximum number of trucks
  status: 'Active' | 'Inactive' | 'Maintenance';
  lastUpdate: Date;
}
