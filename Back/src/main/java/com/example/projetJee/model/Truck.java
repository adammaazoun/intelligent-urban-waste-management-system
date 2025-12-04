package com.example.projetJee.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Document(collection = "trucks")
@Data
public class Truck {
    @Id
    private String id;
    private Location location;
    private String depotId; // Reference to Depot
    private String status;
    private Float capacity;
    private Instant lastUpdate;
    private List<String> employeeIds;

    /**
     * Check if truck is currently at its depot
     * Requires depot location to be fetched separately
     */
    public boolean isAtDepot(Location depotLocation) {
        if (location == null || depotLocation == null) {
            return false;
        }

        // Consider "at depot" if within ~50 meters (rough approximation)
        double latDiff = Math.abs(location.getLatitude() - depotLocation.getLatitude());
        double lonDiff = Math.abs(location.getLongitude() - depotLocation.getLongitude());

        return latDiff < 0.0005 && lonDiff < 0.0005;
    }
}