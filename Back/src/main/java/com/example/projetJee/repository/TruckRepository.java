package com.example.projetJee.repository;

import com.example.projetJee.model.Truck;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TruckRepository extends MongoRepository<Truck,String> {
}
