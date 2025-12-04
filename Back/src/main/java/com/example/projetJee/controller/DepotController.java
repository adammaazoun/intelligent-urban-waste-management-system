package com.example.projetJee.controller;

import com.example.projetJee.model.Depot;
import com.example.projetJee.model.Truck;
import com.example.projetJee.service.DepotService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/depots")
@CrossOrigin(origins = "*")
public class DepotController {

    private final DepotService depotService;

    public DepotController(DepotService depotService) {
        this.depotService = depotService;
    }

    @PostMapping
    public ResponseEntity<Depot> createDepot(@RequestBody Depot depot) {
        try {
            Depot created = depotService.createDepot(depot);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<Depot>> getAllDepots() {
        return ResponseEntity.ok(depotService.getAllDepots());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Depot> getDepotById(@PathVariable String id) {
        Depot depot = depotService.getDepotById(id);
        if (depot == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(depot);
    }

    @GetMapping("/active")
    public ResponseEntity<List<Depot>> getActiveDepots() {
        return ResponseEntity.ok(depotService.getActiveDepots());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Depot> updateDepot(@PathVariable String id, @RequestBody Depot depot) {
        try {
            Depot updated = depotService.updateDepot(id, depot);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDepot(@PathVariable String id) {
        try {
            depotService.deleteDepot(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{id}/trucks")
    public ResponseEntity<List<Truck>> getTrucksAtDepot(@PathVariable String id) {
        try {
            List<Truck> trucks = depotService.getTrucksAtDepot(id);
            return ResponseEntity.ok(trucks);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{id}/truck-count")
    public ResponseEntity<Long> getTruckCountAtDepot(@PathVariable String id) {
        try {
            long count = depotService.getTruckCountAtDepot(id);
            return ResponseEntity.ok(count);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{id}/has-capacity")
    public ResponseEntity<Boolean> hasCapacity(@PathVariable String id) {
        try {
            boolean hasCapacity = depotService.hasCapacity(id);
            return ResponseEntity.ok(hasCapacity);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}