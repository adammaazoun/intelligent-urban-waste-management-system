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
    private String status;
    private Float capacity;
    private Instant lastUpdate;
    private List<String> employeeIds;
}
