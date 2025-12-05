package com.example.projetJee.repository;

import com.example.projetJee.model.Depot;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DepotRepository extends MongoRepository<Depot, String> {
    List<Depot> findByStatus(String status);
    List<Depot> findByName(String name);
}