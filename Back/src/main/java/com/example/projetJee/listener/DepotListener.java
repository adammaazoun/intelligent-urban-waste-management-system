package com.example.projetJee.listener;

import com.example.projetJee.model.Depot;
import com.example.projetJee.service.SequenceGeneratorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.mapping.event.AbstractMongoEventListener;
import org.springframework.data.mongodb.core.mapping.event.BeforeConvertEvent;
import org.springframework.stereotype.Component;

@Component
public class DepotListener extends AbstractMongoEventListener<Depot> {

    @Autowired
    private SequenceGeneratorService sequenceGenerator;

    @Override
    public void onBeforeConvert(BeforeConvertEvent<Depot> event) {
        Depot depot = event.getSource();
        if (depot.getId() == null || depot.getId().isEmpty()) {
            depot.setId(sequenceGenerator.generateSequence("depot"));
        }
    }
}