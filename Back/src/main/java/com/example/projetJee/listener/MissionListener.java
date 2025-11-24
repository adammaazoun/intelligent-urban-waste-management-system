package com.example.projetJee.listener;

import com.example.projetJee.model.Mission;
import com.example.projetJee.service.SequenceGeneratorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.mapping.event.AbstractMongoEventListener;
import org.springframework.data.mongodb.core.mapping.event.BeforeConvertEvent;
import org.springframework.stereotype.Component;

@Component
public class MissionListener extends AbstractMongoEventListener<Mission> {

    @Autowired
    private SequenceGeneratorService sequenceGenerator;

    @Override
    public void onBeforeConvert(BeforeConvertEvent<Mission> event) {
        Mission mission = event.getSource();
        if (mission.getId() == null || mission.getId().isEmpty()) {
            mission.setId(sequenceGenerator.generateSequence("mission"));
        }
    }
}