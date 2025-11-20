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
        Mission m = getMissionById(id);
        if(m == null) return null;

        m.setTruckId(newData.getTruckId());
        m.setEmployeeId(newData.getEmployeeId());
        m.setDate(newData.getDate());
        m.setStatus(newData.getStatus());
        m.setBinIds(newData.getBinIds());

        return repo.save(m);
    }

    public void deleteMission(String id) {
        repo.deleteById(id);
    }
}
