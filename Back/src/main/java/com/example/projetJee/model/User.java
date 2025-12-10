package com.example.projetJee.model;



import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "users")
@Data
public class User {
    @Id
    private String id;

    private String email;
    private String username;
    private String password;  // store a hashed password!
    private String role;      // "ADMIN" or "EMPLOYEE"

    private String employeeId; // link to your Employee document
}

