package com.example.projetJee.repository;

import com.example.projetJee.model.Bin;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface BinRepository extends MongoRepository<Bin,String> {
}
