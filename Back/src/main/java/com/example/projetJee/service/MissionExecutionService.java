package com.example.projetJee.service;

import com.example.projetJee.model.Mission;
import com.example.projetJee.model.Truck;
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

    private final MissionRepository missionRepository;
    private final TruckRepository truckRepository;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public MissionExecutionService(
            MissionRepository missionRepository,
            TruckRepository truckRepository) {
        this.missionRepository = missionRepository;
        this.truckRepository = truckRepository;
        this.httpClient = HttpClient.newHttpClient();
        this.objectMapper = new ObjectMapper();
    }

    /**
     * Process the next queued mission for a truck
     * Queries missions from database instead of using a queue in Truck
     */
    public void processNextMission(String truckId) {
        Truck truck = truckRepository.findById(truckId)
                .orElseThrow(() -> new RuntimeException("Truck not found: " + truckId));

        // Check if truck is already busy with a mission
        Optional<Object> currentMission = missionRepository.findFirstByTruckIdAndStatusOrderByDateAsc(
                truckId, "IN_PROGRESS");

        if (currentMission.isPresent()) {
            System.out.println("Truck " + truckId + " is already busy with mission: " + currentMission.get().getClass());
            return;
        }

        // Get the oldest queued mission for this truck
        Optional<Object> nextMission = missionRepository.findFirstByTruckIdAndStatusOrderByDateAsc(
                truckId, "QUEUED");

        if (nextMission.isEmpty()) {
            System.out.println("No queued missions for truck: " + truckId);
            truck.setStatus("AVAILABLE");
            truckRepository.save(truck);
            return;
        }

        Mission mission = (Mission) nextMission.get();

        try {
            // Send mission to ROS robot
            sendMissionToRobot(mission);

            // Update mission status
            mission.setStatus("IN_PROGRESS");
            missionRepository.save(mission);

            // Update truck status
            truck.setStatus("BUSY");
            truckRepository.save(truck);

            System.out.println("Mission " + mission.getId() + " sent to truck " + truckId);

        } catch (Exception e) {
            System.err.println("Failed to send mission to robot: " + e.getMessage());
            mission.setStatus("FAILED");
            missionRepository.save(mission);

            // Try next mission in queue
            processNextMission(truckId);
        }
    }

    /**
     * Mark mission as completed and process next mission
     */
    public void completeMission(String missionId) {
        Mission mission = missionRepository.findById(missionId)
                .orElseThrow(() -> new RuntimeException("Mission not found: " + missionId));

        Truck truck = truckRepository.findById(mission.getTruckId())
                .orElseThrow(() -> new RuntimeException("Truck not found: " + mission.getTruckId()));

        // Update mission
        mission.setStatus("COMPLETED");
        missionRepository.save(mission);

        System.out.println("Mission " + missionId + " completed");

        // Process next mission in queue
        processNextMission(truck.getId());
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