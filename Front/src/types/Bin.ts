import type { Location } from './Location';

export interface Bin {
    id: string;
    fillLevel: number; // percentage from 0 to 100
    type: 'plastic' | 'paper' | 'glass' | 'organic' | 'general'; 
    status: 'offline' | 'full' | 'normal' | 'damaged';
    lastUpdated: string; // ISO date string
    location: Location;
}