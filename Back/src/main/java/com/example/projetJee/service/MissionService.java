package com.example.projetJee.service;

import com.example.projetJee.model.Mission;
import com.example.projetJee.repository.MissionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MissionService {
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
        if (newData.getBinIds() != null) {
            mission.setBinIds(newData.getBinIds());
        }

        return repo.save(mission);
    }

    public void deleteMission(String id) {
        repo.deleteById(id);
    }
}
