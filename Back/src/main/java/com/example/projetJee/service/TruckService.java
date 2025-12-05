package com.example.projetJee.service;

import com.example.projetJee.model.Depot;
import com.example.projetJee.model.Location;
import com.example.projetJee.model.Truck;
import com.example.projetJee.repository.DepotRepository;
import com.example.projetJee.repository.TruckRepository;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TruckService {
    private final TruckRepository repo;
    private final DepotRepository depotRepository;

    public TruckService(TruckRepository repo, DepotRepository depotRepository) {
        this.repo = repo;
        this.depotRepository = depotRepository;
    }

    public Truck createTruck(Truck t) {
        // Validate depot exists if depotId is provided
        if (t.getDepotId() != null) {
            Depot depot = depotRepository.findById(t.getDepotId())
                    .orElseThrow(() -> new RuntimeException("Depot not found: " + t.getDepotId()));

            // If no location is set, place truck at depot
            if (t.getLocation() == null) {
                t.setLocation(depot.getLocation());
            }
        }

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
        if (newData.getDepotId() != null) {
            // Validate depot exists
            depotRepository.findById(newData.getDepotId())
                    .orElseThrow(() -> new RuntimeException("Depot not found: " + newData.getDepotId()));
            truck.setDepotId(newData.getDepotId());
        }
        if (newData.getEmployeeIds() != null) {
            truck.setEmployeeIds(newData.getEmployeeIds());
        }

        return repo.save(truck);
    }

    public void deleteTruckById(String id) {
        repo.deleteById(id);
    }

    /**
     * Assign truck to a depot
     */
    public Truck assignToDepot(String truckId, String depotId) {
        Truck truck = repo.findById(truckId)
                .orElseThrow(() -> new RuntimeException("Truck not found with id: " + truckId));

        Depot depot = depotRepository.findById(depotId)
                .orElseThrow(() -> new RuntimeException("Depot not found with id: " + depotId));

        truck.setDepotId(depotId);
        truck.setLastUpdate(new Date().toInstant());

        return repo.save(truck);
    }

    /**
     * Move truck to its depot location (admin function)
     */
    public Truck moveToDepot(String truckId) {
        Truck truck = repo.findById(truckId)
                .orElseThrow(() -> new RuntimeException("Truck not found with id: " + truckId));

        if (truck.getDepotId() == null) {
            throw new RuntimeException("Truck has no depot assigned");
        }

        Depot depot = depotRepository.findById(truck.getDepotId())
                .orElseThrow(() -> new RuntimeException("Depot not found: " + truck.getDepotId()));

        // Set truck location to depot
        Location newLocation = new Location();
        newLocation.setLatitude(depot.getLocation().getLatitude());
        newLocation.setLongitude(depot.getLocation().getLongitude());
        truck.setLocation(newLocation);

        truck.setStatus("AVAILABLE");
        truck.setLastUpdate(new Date().toInstant());

        return repo.save(truck);
    }

    /**
     * Get all trucks currently at their depot
     */
    public List<Truck> getTrucksAtDepot() {
        return repo.findAll().stream()
                .filter(truck -> {
                    if (truck.getDepotId() == null) return false;
                    Depot depot = depotRepository.findById(truck.getDepotId()).orElse(null);
                    return depot != null && truck.isAtDepot(depot.getLocation());
                })
                .collect(Collectors.toList());
    }

    /**
     * Get all trucks at a specific depot
     */
    public List<Truck> getTrucksAtSpecificDepot(String depotId) {
        Depot depot = depotRepository.findById(depotId)
                .orElseThrow(() -> new RuntimeException("Depot not found: " + depotId));

        return repo.findByDepotId(depotId).stream()
                .filter(truck -> truck.isAtDepot(depot.getLocation()))
                .collect(Collectors.toList());
    }

    /**
     * Get all trucks away from their depot
     */
    public List<Truck> getTrucksAwayFromDepot() {
        return repo.findAll().stream()
                .filter(truck -> {
                    if (truck.getDepotId() == null) return false;
                    Depot depot = depotRepository.findById(truck.getDepotId()).orElse(null);
                    return depot != null && !truck.isAtDepot(depot.getLocation());
                })
                .collect(Collectors.toList());
    }

    /**
     * Get all trucks by depot
     */
    public List<Truck> getTrucksByDepot(String depotId) {
        return repo.findByDepotId(depotId);
    }
}