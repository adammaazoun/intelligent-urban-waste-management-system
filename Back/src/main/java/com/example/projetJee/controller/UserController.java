package com.example.projetJee.controller;

import com.example.projetJee.model.User;
import com.example.projetJee.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    // ------------------------- SIGNUP -------------------------
    @PostMapping("/signup")
    public User signup(@RequestBody User user) {
        return userService.signup(user);
    }

    // ------------------------- LOGIN -------------------------
    @PostMapping("/login")
    public User login(@RequestBody User user) {
        return userService.login(user.getUsername(), user.getPassword());
    }

    // ------------------------- GET USERS (admin) -------------------------
    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }
}
