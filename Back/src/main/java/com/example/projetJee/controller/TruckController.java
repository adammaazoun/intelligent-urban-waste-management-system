package com.example.projetJee.controller;

import com.example.projetJee.model.Truck;
import com.example.projetJee.service.TruckService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trucks")
@CrossOrigin("*")
public class TruckController {
    private final TruckService service;
    public TruckController(TruckService service) {
        this.service = service;
    }

    @PostMapping
    public Truck createTruck(@RequestBody Truck t) {
        return service.createTruck(t);
    }

    @GetMapping
    public List<Truck> getAllTrucks() {
        return service.getAllTrucks();
    }

    @GetMapping("/{id}")
    public Truck getTruckById(@PathVariable String id) {
        return service.getTruckById(id);
    }

    @PutMapping("/{id}")
    public Truck updateTruck(@PathVariable String id, @RequestBody Truck t) {
        return service.updateTruck(id, t);
    }

    @DeleteMapping("/{id}")
    public void deleteTruckById(@PathVariable String id) {
        service.deleteTruckById(id);
    }
}
