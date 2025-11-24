package com.example.projetJee.listener;

import com.example.projetJee.model.Truck;
import com.example.projetJee.service.SequenceGeneratorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.mapping.event.AbstractMongoEventListener;
import org.springframework.data.mongodb.core.mapping.event.BeforeConvertEvent;
import org.springframework.stereotype.Component;

@Component
public class TruckListener extends AbstractMongoEventListener<Truck> {

    @Autowired
    private SequenceGeneratorService sequenceGenerator;

    @Override
    public void onBeforeConvert(BeforeConvertEvent<Truck> event) {
        Truck truck = event.getSource();
        if (truck.getId() == null || truck.getId().isEmpty()) {
            truck.setId(sequenceGenerator.generateSequence("truck"));
        }
    }
}