package com.example.projetJee.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "sequences")
@Data
public class Sequence {
    @Id
    private String id;
    private long seq;

    public Sequence() {
    }

    public Sequence(String id, long seq) {
        this.id = id;
        this.seq = seq;
    }
}