package com.example.projetJee.service;

import com.example.projetJee.model.*;
import com.example.projetJee.repository.MissionRepository;
import com.example.projetJee.repository.TruckRepository;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
public class MissionCreationService {

    private final MissionRepository missionRepository;
    private final TruckRepository truckRepository;
    private final OSRMService osrmService;
    private final MissionExecutionService missionExecutionService;

    public MissionCreationService(
            MissionRepository missionRepository,
            TruckRepository truckRepository,
            OSRMService osrmService,
            MissionExecutionService missionExecutionService) {
        this.missionRepository = missionRepository;
        this.truckRepository = truckRepository;
        this.osrmService = osrmService;
        this.missionExecutionService = missionExecutionService;
    }

    /**
     * Creates a new mission for a bin and assigns it to the nearest truck
     * No need to modify truck - queue is managed via Mission queries
     */
    public Mission createMissionForBin(Bin bin) throws IOException, InterruptedException {
        // Get all trucks
        List<Truck> allTrucks = truckRepository.findAll();

        if (allTrucks.isEmpty()) {
            throw new RuntimeException("No trucks available!");
        }

        // Find nearest truck (regardless of status)
        Truck nearestTruck = allTrucks.stream()
                .min(Comparator.comparing(truck ->
                        calculateDistance(truck.getLocation(), bin.getLocation())))
                .orElseThrow(() -> new RuntimeException("Could not find nearest truck"));

        // Get route from OSRM
        String routeJson = osrmService.getRoute(
                nearestTruck.getLocation().getLongitude(),
                nearestTruck.getLocation().getLatitude(),
                bin.getLocation().getLongitude(),
                bin.getLocation().getLatitude()
        );

        // Create the mission
        Mission mission = new Mission();
        mission.setTruckId(nearestTruck.getId());
        mission.setEmployeeId(nearestTruck.getEmployeeIds().isEmpty() ? null :
                nearestTruck.getEmployeeIds().get(0));
        mission.setBinIds(List.of(bin.getId()));
        mission.setDate(LocalDateTime.now());
        mission.setStatus("QUEUED");
        mission.setRouteJson(routeJson);

        // Save mission (no need to update truck)
        Mission savedMission = missionRepository.save(mission);

        // If truck is available, immediately start executing
        if ("AVAILABLE".equals(nearestTruck.getStatus())) {
            missionExecutionService.processNextMission(nearestTruck.getId());
        }

        return savedMission;
    }

    /**
     * Creates multiple missions for a list of bins
     */
    public List<Mission> createMissionsForBins(List<Bin> bins) {
        return bins.stream()
                .map(bin -> {
                    try {
                        return createMissionForBin(bin);
                    } catch (IOException | InterruptedException e) {
                        throw new RuntimeException("Failed to create mission for bin: " + bin.getId(), e);
                    }
                })
                .toList();
    }

    /**
     * Calculate distance using Haversine formula
     */
    private double calculateDistance(Location a, Location b) {
        double R = 6371; // Earth radius in km

        double dLat = Math.toRadians(b.getLatitude() - a.getLatitude());
        double dLon = Math.toRadians(b.getLongitude() - a.getLongitude());
        double lat1 = Math.toRadians(a.getLatitude());
        double lat2 = Math.toRadians(b.getLatitude());

        double h = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(lat1) * Math.cos(lat2)
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        return 2 * R * Math.asin(Math.sqrt(h));
    }

    public List<Mission> getTruckMissionQueue(String truckId) {
        return missionRepository.findByTruckIdAndStatusOrderByDateAsc(truckId, "QUEUED");
    }

    /**
     * Get all pending missions (queued + in progress) for a truck
     */
    public List<Mission> getTruckPendingMissions(String truckId) {
        return missionRepository.findByTruckIdAndStatusInOrderByDateAsc(
                truckId, List.of("QUEUED", "IN_PROGRESS"));
    }
}