package com.example.projetJee.controller;


import com.example.projetJee.model.Bin;
import com.example.projetJee.service.BinService;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/bins")
@CrossOrigin("*")
public class BinController {
    private final BinService service;

    public BinController(BinService service) {
        this.service = service;
    }

    @PostMapping
    public Bin createBin(@RequestBody Bin b) {
        return service.createBin(b);
    }

    @GetMapping
    public List<Bin> getBins() {
        return service.getAllBins();
    }

    @GetMapping("/{id}")
    public Bin getBinById(@PathVariable String id) {
        return service.getBinById(id);
    }

    @PutMapping("/{id}")
    public Bin updateBin(@PathVariable String id, @RequestBody Bin b) throws IOException, InterruptedException {
        return service.updateBin(id, b);
    }

    @DeleteMapping("/{id}")
    public void deleteBinById(@PathVariable String id) {
        service.deleteBinById(id);
    }
}
