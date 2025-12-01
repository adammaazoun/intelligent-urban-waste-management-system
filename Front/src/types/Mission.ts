export interface Mission {
  id: string;
  binId: string;
  truckId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  startTime: string; // ISO date string
  endTime: string; // ISO date string
}
