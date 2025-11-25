package com.example.projetJee.service;

import com.example.projetJee.model.*;
import com.example.projetJee.model.Mission;
import com.example.projetJee.repository.MissionRepository;
import com.example.projetJee.repository.TruckRepository;
import org.apache.catalina.Store;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
public class MissionService {
    private final MissionRepository repo;
    private  final TruckRepository truckRepository;
    private  final OSRMService osrmService;
    public MissionService(MissionRepository repo, TruckRepository truckRepository, OSRMService osrmService) {
        this.repo = repo;
        this.osrmService=osrmService;
        this.truckRepository = truckRepository;
    }

    public Mission createMission(Mission m) {
        return repo.save(m);
    }

    public List<Mission> getAllMissions() {
        return repo.findAll();
    }

    public Mission getMissionById(String id) {
        return repo.findById(id).orElse(null);
    }

    public Mission updateMission(String id, Mission newData) {
        Mission mission = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Mission not found with id: " + id));

        if (newData.getTruckId() != null) {
            mission.setTruckId(newData.getTruckId());
        }
        if (newData.getEmployeeId() != null) {
            mission.setEmployeeId(newData.getEmployeeId());
        }
        if (newData.getDate() != null) {
            mission.setDate(newData.getDate());
        }
        if (newData.getStatus() != null) {
            mission.setStatus(newData.getStatus());
        }
        if (newData.getBinIds() != null) {
            mission.setBinIds(newData.getBinIds());
        }

        return repo.save(mission);
    }

    public void deleteMission(String id) {
        repo.deleteById(id);
    }

    public Mission createMissionForBin(Bin bin) {

        // Find available trucks

        List<Truck> availableTrucks = truckRepository.findByStatus("AVAILABLE");

        if (availableTrucks.isEmpty()) {
            throw new RuntimeException("No available trucks!");
        }

        // Find nearest truck using the smallest distance
        Truck nearestTruck = availableTrucks.stream()
                .min(Comparator.comparing(truck ->
                        distance(truck.getLocation(), bin.getLocation())))
                .orElseThrow();

        // Request OSRM route
        String routeJson = osrmService.getRoute(
                nearestTruck.getLocation().getLongitude(),
                nearestTruck.getLocation().getLatitude(),
                bin.getLocation().getLongitude(),
                bin.getLocation().getLatitude()
        );

        System.out.println("OSRM route: " + routeJson);

        // Create the mission
        Mission mission = new Mission();
        mission.setTruckId(nearestTruck.getId());
        mission.setEmployeeId(nearestTruck.getEmployeeIds().isEmpty() ? null :
                nearestTruck.getEmployeeIds().get(0));
        mission.setBinIds(List.of(bin.getId()));
        mission.setDate(LocalDateTime.now());
        mission.setStatus("PENDING");

        Mission saved = repo.save(mission);

        // Mark truck as busy
        nearestTruck.setStatus("BUSY");
        truckRepository.save(nearestTruck);

        return saved;
    }

    //Distance Function (Haversine)  https://en.wikipedia.org/wiki/Haversine_formula

    private double distance(Location a, Location b) {
        double R = 6371; // km

        double dLat = Math.toRadians(b.getLatitude() - a.getLatitude());
        double dLon = Math.toRadians(b.getLongitude() - a.getLongitude());
        double lat1 = Math.toRadians(a.getLatitude());
        double lat2 = Math.toRadians(b.getLatitude());

        double h = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(lat1) * Math.cos(lat2)
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        return 2 * R * Math.asin(Math.sqrt(h));
    }
}

