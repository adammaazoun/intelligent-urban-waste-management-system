package com.example.projetJee.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;

@Document(collection="bins")
@Data
public class Bin {
    @Id
    private String id;

    private String type;
    private float fillLevel;
    private Location location;
    private String status;
    private Date lastUpdate;
    private boolean needCollection;
}
