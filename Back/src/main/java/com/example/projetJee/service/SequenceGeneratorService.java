package com.example.projetJee.service;

import com.example.projetJee.model.Sequence;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;


@Service
public class SequenceGeneratorService {
    @Autowired
    private MongoOperations mongoOperations;

    public String generateSequence(String seqName){
        Query query = new Query(Criteria.where("_id").is(seqName));
        Update update = new Update().inc("seq", 1);
        FindAndModifyOptions options = FindAndModifyOptions.options().returnNew(true).upsert(true);
        Sequence counter = mongoOperations.findAndModify(query, update, options, Sequence.class);

        return formatSequence(seqName, counter.getSeq());
    }

    private String formatSequence(String prefix, long sequence) {
        // Extraire la première lettre du nom de la séquence
        String letter = prefix.substring(0, 1).toUpperCase();
        // Formater avec 3 chiffres (B001, B002, etc.)
        return String.format("%s%03d", letter, sequence);
    }
}
