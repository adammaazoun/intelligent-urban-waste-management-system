package com.example.projetJee.service;

import com.example.projetJee.model.Bin;
import com.example.projetJee.service.MissionService;
import com.example.projetJee.repository.BinRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BinService {
    private final BinRepository repo;
    private  final MissionService missionService;
    public BinService(BinRepository repo , MissionService missionService) {
        this.repo = repo;
        this.missionService = missionService;
    }

    public Bin createBin(Bin b) {
        return repo.save(b);
    }

    public List<Bin> getAllBins() {
        return repo.findAll();
    }

    public Bin getBinById(String id) {
        return repo.findById(id).orElse(null);
    }

    public Bin updateBin(String id, Bin newData) {
        Bin bin = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Bin not found with id: " + id));

        if (newData.getType() != null) {
            bin.setType(newData.getType());
        }
        if (newData.getFillLevel() != null) {
            bin.setFillLevel(newData.getFillLevel());
            if (newData.getFillLevel() >= 90) {
                bin.setFillLevel(newData.getFillLevel());
            }
            missionService.createMissionForBin(bin);

        }

        if (newData.getLocation() != null) {
            bin.setLocation(newData.getLocation());
        }
        if (newData.getLastUpdate() != null) {
            bin.setLastUpdate(newData.getLastUpdate());
        }
        if (newData.getStatus() != null) {
            bin.setStatus(newData.getStatus());
        }
        if (newData.getNeedCollection() != null) {
            bin.setNeedCollection(newData.getNeedCollection());
        }
        return repo.save(bin);
    }

    public void deleteBinById(String id) {
        repo.deleteById(id);
    }
}
