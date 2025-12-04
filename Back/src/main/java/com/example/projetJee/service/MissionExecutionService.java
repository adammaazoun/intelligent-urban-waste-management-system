package com.example.projetJee.service;

import com.example.projetJee.model.Bin;
import com.example.projetJee.model.Depot;
import com.example.projetJee.model.Mission;
import com.example.projetJee.model.Truck;
import com.example.projetJee.repository.BinRepository;
import com.example.projetJee.repository.DepotRepository;
import com.example.projetJee.repository.MissionRepository;
import com.example.projetJee.repository.TruckRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class MissionExecutionService {

    @Value("${fastapi.url:http://localhost:8000/mission}")
    private String fastApiUrl;

    private final OSRMService osrmService;
    private final MissionRepository missionRepository;
    private final TruckRepository truckRepository;
    private final BinRepository binRepository;
    private final DepotRepository depotRepository;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public MissionExecutionService(
            OSRMService osrmService,
            MissionRepository missionRepository,
            TruckRepository truckRepository,
            BinRepository binRepository,
            DepotRepository depotRepository) {
        this.osrmService = osrmService;
        this.missionRepository = missionRepository;
        this.truckRepository = truckRepository;
        this.binRepository = binRepository;
        this.depotRepository = depotRepository;
        this.httpClient = HttpClient.newHttpClient();
        this.objectMapper = new ObjectMapper();
    }

    /**
     * Process the next queued mission for a truck
     * Handles both bin collection missions and depot return missions
     */
    public void processNextMission(String truckId) {
        Truck truck = truckRepository.findById(truckId)
                .orElseThrow(() -> new RuntimeException("Truck not found: " + truckId));

        // Check if truck is already busy with a mission
        Optional<Object> currentMission = missionRepository.findFirstByTruckIdAndStatusOrderByDateAsc(
                truckId, "IN_PROGRESS");

        if (currentMission.isPresent()) {
            System.out.println("Truck " + truckId + " is already busy with mission");
            return;
        }

        // Get the oldest queued mission for this truck
        Optional<Object> nextMissionOpt = missionRepository.findFirstByTruckIdAndStatusOrderByDateAsc(
                truckId, "QUEUED");

        if (nextMissionOpt.isEmpty()) {
            System.out.println("No queued missions for truck: " + truckId);
            truck.setStatus("AVAILABLE");
            truckRepository.save(truck);
            return;
        }

        Mission mission = (Mission) nextMissionOpt.get();

        try {
            // Check mission type based on destinationId prefix
            if (isDepotReturnMission(mission)) {
                processDepotReturnMission(truck, mission);
            } else if (isBinCollectionMission(mission)) {
                processBinCollectionMission(truck, mission);
            } else {
                throw new RuntimeException("Invalid destinationId format: " + mission.getDestinationId());
            }

        } catch (Exception e) {
            System.err.println("Failed to process mission: " + e.getMessage());
            e.printStackTrace();

            mission.setStatus("FAILED");
            missionRepository.save(mission);
        }
    }

    /**
     * Process a bin collection mission
     */
    private void processBinCollectionMission(Truck truck, Mission mission) throws Exception {
        if (mission.getDestinationId() == null || !mission.getDestinationId().startsWith("B")) {
            throw new RuntimeException("Invalid bin destination: " + mission.getDestinationId());
        }

        Bin bin = binRepository.findById(mission.getDestinationId())
                .orElseThrow(() -> new RuntimeException("Bin not found: " + mission.getDestinationId()));

        // Generate route based on CURRENT truck location
        String routeJson = osrmService.getRoute(
                truck.getLocation().getLongitude(),
                truck.getLocation().getLatitude(),
                bin.getLocation().getLongitude(),
                bin.getLocation().getLatitude()
        );

        // Update mission with the new route
        mission.setRouteJson(routeJson);

        // Send mission to ROS robot
        sendMissionToRobot(mission);

        // Update mission status
        mission.setStatus("IN_PROGRESS");
        missionRepository.save(mission);

        // Update truck status
        truck.setStatus("BUSY");
        truckRepository.save(truck);

        System.out.println("Bin collection mission " + mission.getId() + " sent to truck " + truck.getId());
    }

    /**
     * Process a depot return mission
     */
    private void processDepotReturnMission(Truck truck, Mission mission) throws Exception {
        if (mission.getDestinationId() == null || !mission.getDestinationId().startsWith("D")) {
            throw new RuntimeException("Invalid depot destination: " + mission.getDestinationId());
        }

        Depot depot = depotRepository.findById(mission.getDestinationId())
                .orElseThrow(() -> new RuntimeException("Depot not found: " + mission.getDestinationId()));

        // Generate route from current location back to depot
        String routeJson = osrmService.getRoute(
                truck.getLocation().getLongitude(),
                truck.getLocation().getLatitude(),
                depot.getLocation().getLongitude(),
                depot.getLocation().getLatitude()
        );

        // Update mission with the route
        mission.setRouteJson(routeJson);

        // Send mission to ROS robot
        sendMissionToRobot(mission);

        // Update mission status
        mission.setStatus("IN_PROGRESS");
        missionRepository.save(mission);

        // Update truck status
        truck.setStatus("RETURNING_TO_DEPOT");
        truckRepository.save(truck);

        System.out.println("Depot return mission " + mission.getId() + " sent to truck " + truck.getId());
    }

    /**
     * Mark mission as completed and process next mission
     */
    public void completeMission(String missionId) {
        Mission mission = missionRepository.findById(missionId)
                .orElseThrow(() -> new RuntimeException("Mission not found: " + missionId));

        Truck truck = truckRepository.findById(mission.getTruckId())
                .orElseThrow(() -> new RuntimeException("Truck not found: " + mission.getTruckId()));

        // Update mission status
        mission.setStatus("COMPLETED");
        missionRepository.save(mission);

        // Check if this was a depot return mission
        boolean wasDepotReturn = isDepotReturnMission(mission);

        if (wasDepotReturn) {
            // Truck is now at depot and available
            Depot depot = depotRepository.findById(mission.getDestinationId()).orElse(null);
            if (depot != null) {
                truck.setLocation(depot.getLocation()); // Update location to depot
            }
            truck.setStatus("AVAILABLE");
            truckRepository.save(truck);
            System.out.println("Truck " + truck.getId() + " has returned to depot and is available");
        } else {
            // Regular mission completed - check for next mission
            truck.setStatus("AVAILABLE");
            truckRepository.save(truck);
            System.out.println("Mission " + missionId + " completed");

            // Check if there are more missions queued
            List<Mission> remainingMissions = missionRepository
                    .findByTruckIdAndStatusOrderByDateAsc(truck.getId(), "QUEUED");

            if (remainingMissions.isEmpty()) {
                // No more missions - create depot return mission
                createAndQueueDepotReturn(truck);
            } else {
                // Process next mission
                processNextMission(truck.getId());
            }
        }
    }

    /**
     * Create and queue a depot return mission (internal helper)
     */
    private void createAndQueueDepotReturn(Truck truck) {
        if (truck.getDepotId() == null) {
            System.out.println("Truck " + truck.getId() + " has no depot assigned - staying at current location");
            return;
        }

        Depot depot = depotRepository.findById(truck.getDepotId()).orElse(null);
        if (depot == null) {
            System.out.println("Depot not found for truck " + truck.getId());
            return;
        }

        // Check if already at depot
        if (truck.isAtDepot(depot.getLocation())) {
            System.out.println("Truck " + truck.getId() + " is already at depot");
            return;
        }

        // Create depot return mission with depot ID as destination
        Mission depotMission = new Mission();
        depotMission.setTruckId(truck.getId());
        depotMission.setEmployeeId(truck.getEmployeeIds().isEmpty() ? null :
                truck.getEmployeeIds().get(0));
        depotMission.setDestinationId(depot.getId()); // Depot ID (D001, etc.)
        depotMission.setDate(LocalDateTime.now());
        depotMission.setStatus("QUEUED");
        depotMission.setRouteJson("");

        missionRepository.save(depotMission);
        System.out.println("Created depot return mission for truck: " + truck.getId());

        // Immediately start the depot return
        processNextMission(truck.getId());
    }

    /**
     * Check if a mission is a depot return mission
     */
    private boolean isDepotReturnMission(Mission mission) {
        return mission.getDestinationId() != null && mission.getDestinationId().startsWith("D");
    }

    /**
     * Check if a mission is a bin collection mission
     */
    private boolean isBinCollectionMission(Mission mission) {
        return mission.getDestinationId() != null && mission.getDestinationId().startsWith("B");
    }

    /**
     * Send mission to ROS robot via FastAPI
     */
    private void sendMissionToRobot(Mission mission) throws Exception {
        List<Map<String, Double>> waypoints = extractWaypoints(mission.getRouteJson());

        Map<String, Object> payload = new HashMap<>();
        payload.put("missionId", mission.getId());
        payload.put("path", waypoints);

        String jsonPayload = objectMapper.writeValueAsString(payload);
        System.out.println("Sending to FastAPI: " + jsonPayload);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(fastApiUrl))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() != 200) {
            throw new RuntimeException("FastAPI returned error: " + response.body());
        }

        System.out.println("FastAPI response: " + response.body());
    }

    /**
     * Extract waypoints from OSRM route JSON
     */
    private List<Map<String, Double>> extractWaypoints(String routeJson) {
        List<Map<String, Double>> waypoints = new ArrayList<>();
        try {
            JsonNode root = objectMapper.readTree(routeJson);
            JsonNode routes = root.path("routes");

            if (routes.isArray() && routes.size() > 0) {
                JsonNode geometry = routes.get(0).path("geometry");
                JsonNode coordinates = geometry.path("coordinates");

                if (coordinates.isArray()) {
                    for (JsonNode coord : coordinates) {
                        Map<String, Double> point = new HashMap<>();
                        point.put("latitude", coord.get(1).asDouble());
                        point.put("longitude", coord.get(0).asDouble());
                        waypoints.add(point);
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Error extracting waypoints: " + e.getMessage());
            e.printStackTrace();
        }
        return waypoints;
    }

    /**
     * Cancel a mission
     */
    public void cancelMission(String missionId) {
        Mission mission = missionRepository.findById(missionId)
                .orElseThrow(() -> new RuntimeException("Mission not found: " + missionId));

        String truckId = mission.getTruckId();

        // If mission is in progress, we need to handle the truck status
        if ("IN_PROGRESS".equals(mission.getStatus())) {
            Truck truck = truckRepository.findById(truckId)
                    .orElseThrow(() -> new RuntimeException("Truck not found: " + truckId));

            // Update mission status
            mission.setStatus("CANCELLED");
            missionRepository.save(mission);

            // Process next mission
            processNextMission(truckId);
        } else {
            // Just update status if it's queued
            mission.setStatus("CANCELLED");
            missionRepository.save(mission);
        }
    }

    /**
     * Get current mission for a truck (the one IN_PROGRESS)
     */
    public Mission getCurrentMission(String truckId) {
        return (Mission) missionRepository.findFirstByTruckIdAndStatusOrderByDateAsc(
                truckId, "IN_PROGRESS").orElse(null);
    }

    /**
     * Retry a failed mission
     */
    public void retryMission(String missionId) {
        Mission mission = missionRepository.findById(missionId)
                .orElseThrow(() -> new RuntimeException("Mission not found: " + missionId));

        if (!"FAILED".equals(mission.getStatus())) {
            throw new RuntimeException("Can only retry failed missions");
        }

        mission.setStatus("QUEUED");
        missionRepository.save(mission);

        // Try to process if truck is available
        Truck truck = truckRepository.findById(mission.getTruckId()).orElse(null);
        if (truck != null && "AVAILABLE".equals(truck.getStatus())) {
            processNextMission(truck.getId());
        }
    }
}