package com.example.projetJee.service;

import com.example.projetJee.model.Employee;
import com.example.projetJee.model.Mission;
import com.example.projetJee.model.Notification;
import com.example.projetJee.repository.NotificationRepository;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public void notifyMissionCreated(Mission mission, Employee employee) {
        Notification notification = new Notification();
        notification.setEmployeeId(employee.getId());
        notification.setMissionId(mission.getId());
        notification.setTitle("New Mission Assigned");
        notification.setMessage("A new mission has been assigned to you.");

        notificationRepository.save(notification);
    }


    public void notifyMissionStarted(Mission mission, Employee employee) {
        Notification notification = new Notification();
        notification.setEmployeeId(employee.getId());
        notification.setMissionId(mission.getId());
        notification.setTitle("Mission Started");
        notification.setMessage(
                "Mission " + mission.getId() + " has started."
        );

        notificationRepository.save(notification);
    }

    public void notifyMissionCompleted(Mission mission, Employee employee) {
        Notification notification = new Notification();
        notification.setEmployeeId(employee.getId());
        notification.setMissionId(mission.getId());
        notification.setTitle("Mission Completed");
        notification.setMessage(
                "Mission " + mission.getId() + " has been completed."
        );

        notificationRepository.save(notification);
    }
}

