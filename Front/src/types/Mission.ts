export interface Mission {
  id: string;
  destinationId: string;
  truckId: string;
  status: 'Queued' | 'In_Progress' | 'Completed' | 'Cancelled';
  employeeId: string;
  routeJson: any;
}
