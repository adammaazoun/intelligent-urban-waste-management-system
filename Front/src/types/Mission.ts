export interface Mission {
  id: string;
  truckId: string;
  employeeId: string;
  destinationId: string;
  LocalDateTime: string;
  status: 'Queued' | 'In_Progress' | 'Completed' | 'Cancelled';
  routeJson: any;
}
