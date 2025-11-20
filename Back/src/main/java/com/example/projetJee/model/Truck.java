package com.example.projetJee.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;
import java.util.List;

@Document(collection = "trucks")
@Data
public class Truck {
    @Id
    private String id;

    private Location location;
    private String status;
    private float capacity;
    private Date lastUpdate;
    private List<String> employeeIds;
}
