package com.example.projetJee.repository;

import com.example.projetJee.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByEmployeeId(String id);

    Optional<User> findByEmail(String email);
}

