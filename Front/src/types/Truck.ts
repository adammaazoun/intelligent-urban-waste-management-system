import type { Location } from './Location';
import type { Employee } from './Employee';

export interface Truck {
  id: string;
  status: 'available' | 'collecting' | 'offline' | 'maintenance';
  capacity: number; // percentage (0-100)
  lastUpdate: string; // ISO date string
  location: Location;
  team: Employee[];
}
