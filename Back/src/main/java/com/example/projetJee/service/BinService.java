package com.example.projetJee.service;

import com.example.projetJee.model.Bin;
import com.example.projetJee.repository.BinRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BinService {
    private final BinRepository repo;

    public BinService(BinRepository repo) {
        this.repo = repo;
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

    public Bin updateBin( String id, Bin newData) {
        Bin b=getBinById(id);
        if(b==null) return null;

        b.setType(newData.getType());
        b.setFillLevel(newData.getFillLevel());
        b.setLocation(newData.getLocation());
        b.setLastUpdate(newData.getLastUpdate());
        b.setNeedCollection(newData.isNeedCollection());
        return repo.save(b);
    }

    public void deleteBinById(String id) {
        repo.deleteById(id);
    }
}
