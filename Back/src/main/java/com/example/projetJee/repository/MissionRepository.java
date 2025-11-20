package com.example.projetJee.repository;

import com.example.projetJee.model.Mission;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface MissionRepository extends MongoRepository<Mission,String> {
}
