package com.example.projetJee.listener;

import com.example.projetJee.model.Bin;
import com.example.projetJee.service.SequenceGeneratorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.mapping.event.AbstractMongoEventListener;
import org.springframework.data.mongodb.core.mapping.event.BeforeConvertEvent;
import org.springframework.stereotype.Component;

@Component
public class BinListener extends AbstractMongoEventListener<Bin> {

    @Autowired
    private SequenceGeneratorService sequenceGenerator;

    @Override
    public void onBeforeConvert(BeforeConvertEvent<Bin> event) {
        Bin bin = event.getSource();
        if (bin.getId() == null || bin.getId().isEmpty()) {
            bin.setId(sequenceGenerator.generateSequence("bin"));
        }
    }
}