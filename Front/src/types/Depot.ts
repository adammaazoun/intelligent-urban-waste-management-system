export interface Depot {
  id: string;
  name: string;
  location: Location;
  capacity: number;          // Maximum number of trucks
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
  lastUpdate: Date;
}
