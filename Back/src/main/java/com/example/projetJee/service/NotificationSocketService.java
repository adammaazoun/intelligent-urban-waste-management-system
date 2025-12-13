package com.example.projetJee.service;

import com.example.projetJee.model.Notification;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class NotificationSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public NotificationSocketService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void sendToEmployee(String employeeId, Notification notification) {
        messagingTemplate.convertAndSend(
                "/topic/notifications/" + employeeId,
                notification
        );
    }

    // 🔥 NEW: Send to all admins
    public void sendToAllAdmins(Notification notification) {
        messagingTemplate.convertAndSend(
                "/topic/notifications/admin",
                notification
        );
    }
}