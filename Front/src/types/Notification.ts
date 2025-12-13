export interface Notification {
    id: string;
    employeeId: string;
    missionId: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: string; // LocalDateTime → string
}
