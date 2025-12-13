package com.example.projetJee.repository;

import com.example.projetJee.model.Notification;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface NotificationRepository
        extends MongoRepository<Notification, String> {

    List<Notification> findByEmployeeIdOrderByCreatedAtDesc(String employeeId);

    long countByEmployeeIdAndReadFalse(String employeeId);

    List<Notification> findByEmployeeIdAndReadFalse(String employeeId);
}

