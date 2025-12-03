package com.example.projetJee.service;

import com.example.projetJee.model.*;
import com.example.projetJee.repository.DepotRepository;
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
    private final DepotRepository depotRepository;
    private final MissionExecutionService missionExecutionService;

    public MissionCreationService(
            MissionRepository missionRepository,
            TruckRepository truckRepository,
            DepotRepository depotRepository,
            MissionExecutionService missionExecutionService) {
        this.missionRepository = missionRepository;
        this.truckRepository = truckRepository;
        this.depotRepository = depotRepository;
        this.missionExecutionService = missionExecutionService;
    }

    /**
     * Creates a new mission for a bin and assigns it to the nearest truck
     * Mission will be inserted into truck's route before it returns to depot
     */
    public Mission createMissionForBin(Bin bin) throws IOException, InterruptedException {
        List<Truck> allTrucks = truckRepository.findAll();

        if (allTrucks.isEmpty()) {
            throw new RuntimeException("No trucks available!");
        }

        // Find nearest truck (regardless of status)
        Truck nearestTruck = allTrucks.stream()
                .min(Comparator.comparing(truck ->
                        calculateDistance(truck.getLocation(), bin.getLocation())))
                .orElseThrow(() -> new RuntimeException("Could not find nearest truck"));

        // Create the mission for the bin
        Mission mission = new Mission();
        mission.setTruckId(nearestTruck.getId());
        mission.setEmployeeId(nearestTruck.getEmployeeIds().isEmpty() ? null :
                nearestTruck.getEmployeeIds().get(0));
        mission.setBinIds(List.of(bin.getId()));
        mission.setDate(LocalDateTime.now());
        mission.setStatus("QUEUED");
        mission.setRouteJson("");

        // Save mission
        Mission savedMission = missionRepository.save(mission);

        // Check if there's a return-to-depot mission already queued
        // If yes, the new mission should be inserted BEFORE the depot return
        List<Mission> queuedMissions = missionRepository
                .findByTruckIdAndStatusOrderByDateAsc(nearestTruck.getId(), "QUEUED");

        Mission depotReturnMission = queuedMissions.stream()
                .filter(m -> m.getBinIds() == null || m.getBinIds().isEmpty())
                .findFirst()
                .orElse(null);

        if (depotReturnMission != null) {
            // Update the new mission date to be before the depot return
            savedMission.setDate(depotReturnMission.getDate().minusSeconds(1));
            savedMission = missionRepository.save(savedMission);

            System.out.println("Mission inserted before depot return for truck: " + nearestTruck.getId());
        }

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
     * Create a "return to depot" mission for a truck
     * This is called after all bin missions are completed
     */
    public Mission createReturnToDepotMission(String truckId) {
        Truck truck = truckRepository.findById(truckId)
                .orElseThrow(() -> new RuntimeException("Truck not found: " + truckId));

        if (truck.getDepotId() == null) {
            throw new RuntimeException("Truck has no depot assigned");
        }

        // Verify depot exists
        Depot depot = depotRepository.findById(truck.getDepotId())
                .orElseThrow(() -> new RuntimeException("Depot not found: " + truck.getDepotId()));

        // Check if there's already a depot return mission queued
        List<Mission> queuedMissions = missionRepository
                .findByTruckIdAndStatusOrderByDateAsc(truckId, "QUEUED");

        boolean hasDepotReturn = queuedMissions.stream()
                .anyMatch(m -> m.getBinIds() == null || m.getBinIds().isEmpty());

        if (hasDepotReturn) {
            System.out.println("Depot return mission already exists for truck: " + truckId);
            return null;
        }

        // Create depot return mission (no bins = depot return)
        Mission depotMission = new Mission();
        depotMission.setTruckId(truckId);
        depotMission.setEmployeeId(truck.getEmployeeIds().isEmpty() ? null :
                truck.getEmployeeIds().get(0));
        depotMission.setBinIds(null); // NULL binIds indicates depot return
        depotMission.setDate(LocalDateTime.now());
        depotMission.setStatus("QUEUED");
        depotMission.setRouteJson("");

        return missionRepository.save(depotMission);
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