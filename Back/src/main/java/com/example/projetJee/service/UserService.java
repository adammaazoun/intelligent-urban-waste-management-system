package com.example.projetJee.service;

import com.example.projetJee.model.Employee;
import com.example.projetJee.model.User;
import com.example.projetJee.repository.EmployeeRepository;
import com.example.projetJee.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmployeeRepository employeeRepository;

    public User signup(User user, String email) {

        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("No employee found with this email. Please contact admin."));

        if (userRepository.existsByUsername(user.getUsername())) {
            throw new IllegalArgumentException("Username already exists.");
        }
        if (userRepository.existsByEmployeeId(employee.getId())) {
            throw new IllegalArgumentException("An account already exists for this employee.");
        }
        user.setEmployeeId(employee.getId());
        user.setEmail(email);
        user.setRole("EMPLOYEE");
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);

    }

    public User login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        user.setPassword(null);
        return user;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
}

