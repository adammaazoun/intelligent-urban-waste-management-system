package com.example.projetJee.controller;

import com.example.projetJee.model.SignupRequest;
import com.example.projetJee.model.User;
import com.example.projetJee.model.LoginRequest;
import com.example.projetJee.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin("*")
public class UserController {

    @Autowired
    private UserService userService;

    // ------------------------- SIGNUP -------------------------
    @PostMapping("/signup")
    public User signup(@RequestBody SignupRequest request) {
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(request.getPassword());
        user.setRole("EMPLOYEE");
        return userService.signup(user, request.getEmail());
    }

    // ------------------------- LOGIN -------------------------
    @PostMapping("/login")
    public User login(@RequestBody LoginRequest request) {
        return userService.login(request.getEmail(), request.getPassword());
    }

    // ------------------------- GET USERS (admin) -------------------------
    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }
}
