package com.example.projetJee.service;

import com.example.projetJee.model.Sequence;
import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.util.Objects;

import static org.springframework.data.mongodb.core.FindAndModifyOptions.options;
import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

@Service
public class SequenceGeneratorService {

    private final MongoOperations mongoOperations;

    public SequenceGeneratorService(MongoOperations mongoOperations) {
        this.mongoOperations = mongoOperations;
    }

    /**
     * Generate sequence with prefix based on entity type
     * Examples: B001, T001, M001, D001, etc.
     */
    public String generateSequence(String seqName) {
        Sequence counter = mongoOperations.findAndModify(
                query(where("_id").is(seqName)),
                new Update().inc("seq", 1),
                options().returnNew(true).upsert(true),
                Sequence.class
        );

        long seqValue = !Objects.isNull(counter) ? counter.getSeq() : 1;

        // Generate prefix based on entity type
        String prefix = getPrefixForEntity(seqName);

        // Format: PREFIX + 3-digit number (e.g., B001, T001)
        return prefix + String.format("%03d", seqValue);
    }

    /**
     * Get the prefix for each entity type
     */
    private String getPrefixForEntity(String entityName) {
        return switch (entityName.toLowerCase()) {
            case "bin" -> "B";
            case "truck" -> "T";
            case "mission" -> "M";
            case "depot" -> "D";
            case "employee" -> "E";
            case "location" -> "L";
            default -> entityName.substring(0, 1).toUpperCase();
        };
    }

    /**
     * Initialize sequence from existing data in MongoDB
     * Call this when you first set up the sequence system
     */
    public void initializeSequenceFromExistingData(String collectionName, String seqName) {
        try {
            // Get all documents from the collection
            var documents = mongoOperations.findAll(
                    org.bson.Document.class,
                    collectionName
            );

            if (documents.isEmpty()) {
                System.out.println("No existing data for " + collectionName + ", sequence will start at 1");
                return;
            }

            // Extract the highest numeric part from existing IDs
            String prefix = getPrefixForEntity(seqName);
            long maxSeq = documents.stream()
                    .map(doc -> doc.getString("_id"))
                    .filter(id -> id != null && id.startsWith(prefix))
                    .map(id -> id.substring(prefix.length()))
                    .filter(numStr -> numStr.matches("\\d+"))
                    .mapToLong(Long::parseLong)
                    .max()
                    .orElse(0L);

            if (maxSeq > 0) {
                // Set the sequence to the max found value
                mongoOperations.findAndModify(
                        query(where("_id").is(seqName)),
                        Update.update("seq", maxSeq),
                        options().upsert(true),
                        Sequence.class
                );
                System.out.println("Initialized " + seqName + " sequence to " + maxSeq);
            }

        } catch (Exception e) {
            System.err.println("Error initializing sequence for " + seqName + ": " + e.getMessage());
        }
    }

    /**
     * Reset a sequence (use with caution!)
     */
    public void resetSequence(String seqName, long startValue) {
        mongoOperations.findAndModify(
                query(where("_id").is(seqName)),
                Update.update("seq", startValue),
                options().upsert(true),
                Sequence.class
        );
        System.out.println("Reset " + seqName + " sequence to " + startValue);
    }

    /**
     * Get current sequence value without incrementing
     */
    public long getCurrentSequenceValue(String seqName) {
        Sequence counter = mongoOperations.findById(seqName, Sequence.class);
        return counter != null ? counter.getSeq() : 0;
    }
}