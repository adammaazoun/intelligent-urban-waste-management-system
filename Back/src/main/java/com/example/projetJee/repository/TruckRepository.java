package com.example.projetJee.repository;

import com.example.projetJee.model.Truck;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TruckRepository extends MongoRepository<Truck,String> {
    List<Truck> findByStatus(String available);
    List<Truck> findByStatusIn(List<String> statuses);
    List<Truck> findByDepotId(String depotId);
    List<Truck> findByDepotIdAndStatus(String depotId, String status);
}
