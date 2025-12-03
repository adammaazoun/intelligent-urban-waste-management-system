package com.example.projetJee.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;

@Document(collection = "depots")
@Data
public class Depot {
    @Id
    private String id;

    private String name;
    private Location location;
    private Integer capacity; // Maximum number of trucks
    private String status; // ACTIVE, INACTIVE, MAINTENANCE
    private Date createdAt;
    private Date lastUpdate;

    // Optional: Additional depot information
    private String address;
    private String contactPhone;
    private String operatingHours;
}