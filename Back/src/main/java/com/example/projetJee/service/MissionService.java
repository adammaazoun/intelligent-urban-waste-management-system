package com.example.projetJee.service;

import com.example.projetJee.model.*;
import com.example.projetJee.model.Mission;
import com.example.projetJee.repository.MissionRepository;
import com.example.projetJee.repository.TruckRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.catalina.Store;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;



@Service
public class MissionService {
    String fastApiUrl = "http://localhost:8000/mission";
    private final MissionRepository repo;

    public MissionService(MissionRepository repo) {
        this.repo = repo;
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
        if (newData.getDestinationId() != null) {
            mission.setDestinationId(newData.getDestinationId());
        }

        return repo.save(mission);
    }

    public void deleteMission(String id) {
        repo.deleteById(id);
    }

    public List<Mission> getMissionsByTruckId(String truckId) {
        return repo.findByTruckId(truckId);
    }

    public List<Mission> getMissionsByStatus(String status) {
        return repo.findByStatus(status);
    }

}