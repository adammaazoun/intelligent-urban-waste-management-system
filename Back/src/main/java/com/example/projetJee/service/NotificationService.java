package com.example.projetJee.service;

import com.example.projetJee.model.Employee;
import com.example.projetJee.model.Mission;
import com.example.projetJee.model.Notification;
import com.example.projetJee.repository.NotificationRepository;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationSocketService socketService;
    private final EmailService emailService;

    public NotificationService(NotificationRepository notificationRepository,
                               NotificationSocketService socketService,
                               EmailService emailService) {
        this.notificationRepository = notificationRepository;
        this.socketService = socketService;
        this.emailService = emailService;
    }

    public void notifyMissionCreated(Mission mission, Employee employee) {
        Notification notification = new Notification();
        notification.setEmployeeId(employee.getId());
        notification.setMissionId(mission.getId());
        notification.setTitle("New Mission Assigned");
        notification.setMessage("A new mission has been assigned to you.");

        notificationRepository.save(notification);

        // Send WebSocket notification to employee
        socketService.sendToEmployee(employee.getId(), notification);

        // Send WebSocket notification to all admins
        socketService.sendToAllAdmins(notification);

        // 📧 Send email notification
        emailService.sendMissionCreatedEmail(
                employee.getEmail(),
                employee.getFullName(),
                mission.getId()
        );
    }

    public void notifyMissionStarted(Mission mission, Employee employee) {
        Notification notification = new Notification();
        notification.setEmployeeId(employee.getId());
        notification.setMissionId(mission.getId());
        notification.setTitle("Mission Started");
        notification.setMessage("Mission " + mission.getId() + " has started.");

        notificationRepository.save(notification);

        socketService.sendToEmployee(employee.getId(), notification);
        socketService.sendToAllAdmins(notification);

        // 📧 Send email
        emailService.sendMissionStartedEmail(
                employee.getEmail(),
                employee.getFullName(),
                mission.getId()
        );
    }

    public void notifyMissionCompleted(Mission mission, Employee employee) {
        Notification notification = new Notification();
        notification.setEmployeeId(employee.getId());
        notification.setMissionId(mission.getId());
        notification.setTitle("Mission Completed");
        notification.setMessage("Mission " + mission.getId() + " has been completed.");

        notificationRepository.save(notification);

        socketService.sendToEmployee(employee.getId(), notification);
        socketService.sendToAllAdmins(notification);

        // 📧 Send email
        emailService.sendMissionCompletedEmail(
                employee.getEmail(),
                employee.getFullName(),
                mission.getId()
        );
    }
}