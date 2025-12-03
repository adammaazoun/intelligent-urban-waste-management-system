package com.example.projetJee.service;

import com.example.projetJee.model.Depot;
import com.example.projetJee.model.Truck;
import com.example.projetJee.repository.DepotRepository;
import com.example.projetJee.repository.TruckRepository;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;

@Service
public class DepotService {
    private final DepotRepository depotRepository;
    private final TruckRepository truckRepository;

    public DepotService(DepotRepository depotRepository, TruckRepository truckRepository) {
        this.depotRepository = depotRepository;
        this.truckRepository = truckRepository;
    }

    public Depot createDepot(Depot depot) {
        depot.setCreatedAt(new Date());
        depot.setLastUpdate(new Date());
        if (depot.getStatus() == null) {
            depot.setStatus("ACTIVE");
        }
        return depotRepository.save(depot);
    }

    public List<Depot> getAllDepots() {
        return depotRepository.findAll();
    }

    public Depot getDepotById(String id) {
        return depotRepository.findById(id).orElse(null);
    }

    public List<Depot> getActiveDepots() {
        return depotRepository.findByStatus("ACTIVE");
    }

    public Depot updateDepot(String id, Depot newData) {
        Depot depot = depotRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Depot not found with id: " + id));

        if (newData.getName() != null) {
            depot.setName(newData.getName());
        }
        if (newData.getLocation() != null) {
            depot.setLocation(newData.getLocation());
        }
        if (newData.getCapacity() != null) {
            depot.setCapacity(newData.getCapacity());
        }
        if (newData.getStatus() != null) {
            depot.setStatus(newData.getStatus());
        }
        if (newData.getAddress() != null) {
            depot.setAddress(newData.getAddress());
        }
        if (newData.getContactPhone() != null) {
            depot.setContactPhone(newData.getContactPhone());
        }
        if (newData.getOperatingHours() != null) {
            depot.setOperatingHours(newData.getOperatingHours());
        }

        depot.setLastUpdate(new Date());
        return depotRepository.save(depot);
    }

    public void deleteDepot(String id) {
        // Check if any trucks are assigned to this depot
        List<Truck> assignedTrucks = truckRepository.findByDepotId(id);
        if (!assignedTrucks.isEmpty()) {
            throw new RuntimeException("Cannot delete depot: " + assignedTrucks.size() + " trucks are assigned to it");
        }
        depotRepository.deleteById(id);
    }

    /**
     * Get all trucks assigned to a specific depot
     */
    public List<Truck> getTrucksAtDepot(String depotId) {
        return truckRepository.findByDepotId(depotId);
    }

    /**
     * Get count of trucks at depot
     */
    public long getTruckCountAtDepot(String depotId) {
        Depot depot = getDepotById(depotId);
        if (depot == null) {
            return 0;
        }

        return truckRepository.findByDepotId(depotId).stream()
                .filter(truck -> truck.isAtDepot(depot.getLocation()))
                .count();
    }

    /**
     * Check if depot has capacity for more trucks
     */
    public boolean hasCapacity(String depotId) {
        Depot depot = getDepotById(depotId);
        if (depot == null || depot.getCapacity() == null) {
            return true; // No limit if capacity not set
        }

        long currentCount = truckRepository.findByDepotId(depotId).size();
        return currentCount < depot.getCapacity();
    }
}