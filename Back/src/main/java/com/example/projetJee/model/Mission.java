package com.example.projetJee.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "missions")
@Data
public class Mission {
    @Id
    private String id;

    private String truckId;
    private String employeeId;
    private String  destinationId;

    private LocalDateTime date;
    private String status;
    private String routeJson;
}
