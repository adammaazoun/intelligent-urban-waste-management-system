package com.example.projetJee.service;

import com.example.projetJee.model.Truck;
import com.example.projetJee.repository.TruckRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TruckService {
    private final TruckRepository repo;
    public TruckService(TruckRepository repo) {
        this.repo = repo;
    }

    public Truck createTruck(Truck t) {
        return repo.save(t);
    }

    public List<Truck> getAllTrucks() {
        return repo.findAll();
    }

    public Truck getTruckById(String id) {
        return repo.findById(id).orElse(null);
    }

    public Truck updateTruck(String id, Truck newData) {
        Truck truck = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Truck not found with id: " + id));

        if (newData.getStatus() != null) {
            truck.setStatus(newData.getStatus());
        }
        if (newData.getCapacity() != null) {
            truck.setCapacity(newData.getCapacity());
        }
        if (newData.getLastUpdate() != null) {
            truck.setLastUpdate(newData.getLastUpdate());
        }
        if (newData.getLocation() != null) {
            truck.setLocation(newData.getLocation());
        }
        if (newData.getEmployeeIds() != null) {
            truck.setEmployeeIds(newData.getEmployeeIds());
        }

        return repo.save(truck);
    }

    public void deleteTruckById(String id) {
        repo.deleteById(id);
    }
}
