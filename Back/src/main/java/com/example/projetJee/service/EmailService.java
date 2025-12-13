package com.example.projetJee.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.email.from}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendNotificationEmail(String to, String subject, String message) {
        try {
            SimpleMailMessage mailMessage = new SimpleMailMessage();
            mailMessage.setFrom(fromEmail);
            mailMessage.setTo(to);
            mailMessage.setSubject(subject);
            mailMessage.setText(message);

            mailSender.send(mailMessage);
        } catch (Exception e) {
            // Log the error but don't fail the notification
            System.err.println("Failed to send email to " + to + ": " + e.getMessage());
        }
    }

    public void sendMissionCreatedEmail(String employeeEmail, String employeeName, String missionId) {
        String subject = "New Mission Assigned";
        String message = String.format(
                "Hello %s,\n\n" +
                        "A new mission (ID: %s) has been assigned to you.\n\n" +
                        "Please check your dashboard for more details.\n\n" +
                        "Best regards,\n" +
                        "Mission Management System",
                employeeName, missionId
        );

        sendNotificationEmail(employeeEmail, subject, message);
    }

    public void sendMissionStartedEmail(String employeeEmail, String employeeName, String missionId) {
        String subject = "Mission Started";
        String message = String.format(
                "Hello %s,\n\n" +
                        "Mission %s has been started.\n\n" +
                        "Please check your dashboard for updates.\n\n" +
                        "Best regards,\n" +
                        "Mission Management System",
                employeeName, missionId
        );

        sendNotificationEmail(employeeEmail, subject, message);
    }

    public void sendMissionCompletedEmail(String employeeEmail, String employeeName, String missionId) {
        String subject = "Mission Completed";
        String message = String.format(
                "Hello %s,\n\n" +
                        "Congratulations! Mission %s has been completed.\n\n" +
                        "Best regards,\n" +
                        "Mission Management System",
                employeeName, missionId
        );

        sendNotificationEmail(employeeEmail, subject, message);
    }
}