package com.example.projetJee.config;

import com.example.projetJee.service.SequenceGeneratorService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SequenceInitializer {

    /**
     * This runs once when the application starts
     * It initializes all sequences based on existing data in MongoDB
     */
    @Bean
    public CommandLineRunner initializeSequences(SequenceGeneratorService sequenceGenerator) {
        return args -> {
            System.out.println("Initializing sequences from existing MongoDB data...");

            // Initialize each entity sequence
            sequenceGenerator.initializeSequenceFromExistingData("bins", "bin");
            sequenceGenerator.initializeSequenceFromExistingData("trucks", "truck");
            sequenceGenerator.initializeSequenceFromExistingData("missions", "mission");
            sequenceGenerator.initializeSequenceFromExistingData("depots", "depot");
            sequenceGenerator.initializeSequenceFromExistingData("employees", "employee");

            System.out.println("Sequence initialization complete!");
        };
    }
}