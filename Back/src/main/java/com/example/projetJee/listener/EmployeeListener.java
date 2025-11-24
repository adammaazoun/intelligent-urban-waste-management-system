package com.example.projetJee.listener;

import com.example.projetJee.model.Employee;
import com.example.projetJee.service.SequenceGeneratorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.mapping.event.AbstractMongoEventListener;
import org.springframework.data.mongodb.core.mapping.event.BeforeConvertEvent;
import org.springframework.stereotype.Component;

@Component
public class EmployeeListener extends AbstractMongoEventListener<Employee> {

    @Autowired
    private SequenceGeneratorService sequenceGenerator;

    @Override
    public void onBeforeConvert(BeforeConvertEvent<Employee> event) {
        Employee employee = event.getSource();
        if (employee.getId() == null || employee.getId().isEmpty()) {
            employee.setId(sequenceGenerator.generateSequence("employee"));
        }
    }
}