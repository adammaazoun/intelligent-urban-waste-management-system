// src/service/websocket.ts
import SockJS from "sockjs-client";
import { Client, type IMessage } from "@stomp/stompjs";
import type { Notification } from "../types/Notification";

let client: Client | null = null;

export const connectNotifications = (
    employeeId: string,
    isAdmin: boolean,
    onNotification: (notification: Notification) => void
): void => {
    if (!employeeId) {
        console.error("Cannot connect: employeeId is required");
        return;
    }

    try {
        client = new Client({
            webSocketFactory: () => new SockJS("http://localhost:9090/ws"),

            onConnect: () => {
                console.log("Connected to WebSocket");
                
                // Subscribe to employee-specific notifications
                client?.subscribe(
                    `/topic/notifications/${employeeId}`,
                    (message: IMessage) => {
                        const notification: Notification = JSON.parse(message.body);
                        onNotification(notification);
                    }
                );

                // If admin, also subscribe to admin topic
                if (isAdmin) {
                    client?.subscribe(
                        `/topic/notifications/admin`,
                        (message: IMessage) => {
                            const notification: Notification = JSON.parse(message.body);
                            onNotification(notification);
                        }
                    );
                }
            },

            onStompError: (frame) => {
                console.error("Broker error:", frame.headers["message"]);
            }
        });

        client.activate();
    } catch (error) {
        console.error("Failed to connect to WebSocket:", error);
    }
};

export const disconnectNotifications = (): void => {
    try {
        if (client) {
            client.deactivate();
            client = null;
        }
    } catch (error) {
        console.error("Error disconnecting:", error);
    }
};