package com.example.projetJee.controller;

import com.example.projetJee.model.Notification;
import com.example.projetJee.repository.NotificationRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;

    public NotificationController(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    // 🔔 Get employee notifications
    @GetMapping("/employee/{employeeId}")
    public List<Notification> getEmployeeNotifications(
            @PathVariable String employeeId) {

        return notificationRepository
                .findByEmployeeIdOrderByCreatedAtDesc(employeeId);
    }

    // ✅ Mark notification as read
    @PutMapping("/{id}/read")
    public void markAsRead(@PathVariable String id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    // 🔢 Unread count (bell badge)
    @GetMapping("/employee/{employeeId}/unread-count")
    public long getUnreadCount(@PathVariable String employeeId) {
        return notificationRepository
                .countByEmployeeIdAndReadFalse(employeeId);
    }

    @PutMapping("/employee/{employeeId}/mark-all-read")
    public void markAllAsRead(@PathVariable String employeeId) {
        List<Notification> unread = notificationRepository
                .findByEmployeeIdAndReadFalse(employeeId);

        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }
}

