package com.example.projetJee.service;


import com.example.projetJee.model.*;
import com.example.projetJee.repository.DepotRepository;
import com.example.projetJee.repository.EmployeeRepository;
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
    private final NotificationService notificationService;
    private final EmployeeRepository employeeRepository;



    public MissionCreationService(
            MissionRepository missionRepository,
            TruckRepository truckRepository,
            DepotRepository depotRepository,
            MissionExecutionService missionExecutionService, NotificationService notificationService, EmployeeRepository employeeRepository) {
        this.missionRepository = missionRepository;
        this.truckRepository = truckRepository;
        this.depotRepository = depotRepository;
        this.missionExecutionService = missionExecutionService;
        this.notificationService = notificationService;
        this.employeeRepository = employeeRepository;
    }


    /**
     * Creates a new mission for a bin and assigns it to the nearest truck
     * Ensures depot return mission is always last in the queue
     */
    public Mission createMissionForBin(Bin bin) throws IOException, InterruptedException {
        if (isBinAlreadyScheduled(bin.getId())) {
            throw new RuntimeException("Bin " + bin.getId() + " already has a pending mission (QUEUED or IN_PROGRESS)");
        }


        List<Truck> allTrucks = truckRepository.findAll();


        if (allTrucks.isEmpty()) {
            throw new RuntimeException("No trucks available!");
        }


        Truck nearestTruck = allTrucks.stream()
                .min(Comparator.comparing(truck ->
                        calculateDistance(truck.getLocation(), bin.getLocation())))
                .orElseThrow(() -> new RuntimeException("Could not find nearest truck"));


        Mission mission = new Mission();
        mission.setTruckId(nearestTruck.getId());
        mission.setEmployeeId(nearestTruck.getEmployeeIds().isEmpty() ? null :
                nearestTruck.getEmployeeIds().get(0));
        mission.setDestinationId(bin.getId()); // Set bin ID as destination
        mission.setDate(LocalDateTime.now());
        mission.setStatus("QUEUED");
        mission.setRouteJson("");


        Mission savedMission = missionRepository.save(mission);

        // ✅ Notify employee
        if (savedMission.getEmployeeId() != null) {
            Employee employee = employeeRepository
                    .findById(savedMission.getEmployeeId())
                    .orElse(null);

            if (employee != null) {
                notificationService.notifyMissionCreated(savedMission, employee);
            }
        }


        ensureDepotReturnIsLast(nearestTruck.getId());


        return savedMission;
    }




    private boolean isBinAlreadyScheduled(String binId) {
        List<Mission> pendingMissions = missionRepository
                .findByDestinationIdAndStatusIn(binId, List.of("QUEUED", "IN_PROGRESS"));


        return !pendingMissions.isEmpty();
    }


    /**
     * Ensures there's a depot return mission and it's scheduled after all other missions
     */
    private void ensureDepotReturnIsLast(String truckId) {
        List<Mission> queuedMissions = missionRepository
                .findByTruckIdAndStatusOrderByDateAsc(truckId, "QUEUED");


        // Find existing depot return mission (destination starts with "D")
        Mission depotReturnMission = queuedMissions.stream()
                .filter(m -> m.getDestinationId() != null && m.getDestinationId().startsWith("D"))
                .findFirst()
                .orElse(null);


        if (depotReturnMission == null) {
            // No depot return mission exists - create one
            createReturnToDepotMission(truckId);
        } else {
            // Depot return exists - update its date to be after all other missions
            LocalDateTime latestMissionDate = queuedMissions.stream()
                    .filter(m -> m.getDestinationId() != null && m.getDestinationId().startsWith("B")) // Only bin collection missions
                    .map(Mission::getDate)
                    .max(LocalDateTime::compareTo)
                    .orElse(LocalDateTime.now());


            // Set depot return to be 1 second after the latest bin mission
            depotReturnMission.setDate(latestMissionDate.plusSeconds(1));
            missionRepository.save(depotReturnMission);


            System.out.println("Updated depot return mission date for truck: " + truckId);
        }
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
     */
    public void createReturnToDepotMission(String truckId) {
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
                .anyMatch(m -> m.getDestinationId() != null && m.getDestinationId().startsWith("D"));


        if (hasDepotReturn) {
            System.out.println("Depot return mission already exists for truck: " + truckId);
            return;
        }


        // Find the latest mission date to schedule depot return after it
        LocalDateTime depotReturnDate = queuedMissions.stream()
                .map(Mission::getDate)
                .max(LocalDateTime::compareTo)
                .orElse(LocalDateTime.now())
                .plusSeconds(1);


        // Create depot return mission with depot ID as destination
        Mission depotMission = new Mission();
        depotMission.setTruckId(truckId);
        depotMission.setEmployeeId(truck.getEmployeeIds().isEmpty() ? null :
                truck.getEmployeeIds().get(0));
        depotMission.setDestinationId(depot.getId()); // Set depot ID as destination (D001, etc.)
        depotMission.setDate(depotReturnDate);
        depotMission.setStatus("QUEUED");
        depotMission.setRouteJson("");


        System.out.println("Created depot return mission for truck: " + truckId + " at " + depotReturnDate);

        Employee employee = employeeRepository
                .findById(depotMission.getEmployeeId())
                .orElse(null);

        if (employee != null) {
            notificationService.notifyMissionCreated(depotMission, employee);
        }
        missionRepository.save(depotMission);
    }


    /**
     * Check if a mission is a depot return mission
     */
    public boolean isDepotReturnMission(Mission mission) {
        return mission.getDestinationId() != null && mission.getDestinationId().startsWith("D");
    }


    /**
     * Check if a mission is a bin collection mission
     */
    public boolean isBinCollectionMission(Mission mission) {
        return mission.getDestinationId() != null && mission.getDestinationId().startsWith("B");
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
