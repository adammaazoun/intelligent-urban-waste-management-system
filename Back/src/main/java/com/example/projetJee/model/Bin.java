package com.example.projetJee.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection="bins")
@Data
public class Bin {
    @Id
    private String id;

    private String type;
    private Float fillLevel;
    private Location location;
    private String status;  // Active, Inactive, Maintenance
    private Instant lastUpdate;
    private Boolean needCollection;
}
