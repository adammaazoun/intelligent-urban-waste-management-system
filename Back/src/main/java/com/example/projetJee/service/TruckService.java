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
        Truck t=getTruckById(id);
        if(t==null)return null;

        t.setStatus(newData.getStatus());
        t.setCapacity(newData.getCapacity());
        t.setLastUpdate(newData.getLastUpdate());
        t.setLocation(newData.getLocation());
        t.setEmployeeIds(newData.getEmployeeIds());

        return repo.save(t);
    }

    public void deleteTruckById(String id) {
        repo.deleteById(id);
    }
}
