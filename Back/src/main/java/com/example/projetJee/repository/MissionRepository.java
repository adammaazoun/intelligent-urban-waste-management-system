package com.example.projetJee.repository;

import com.example.projetJee.model.Mission;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface MissionRepository extends MongoRepository<Mission,String> {
    List<Mission> findByTruckId(String truckId);
    List<Mission> findByStatus(String status);
    List<Mission> findByTruckIdAndStatus(String truckId, String status);

    List<Mission> findByTruckIdAndStatusOrderByDateAsc(String truckId, String queued);

    List<Mission> findByTruckIdAndStatusInOrderByDateAsc(String truckId, List<String> queued);

    Optional<Object> findFirstByTruckIdAndStatusOrderByDateAsc(String truckId, String inProgress);

    List<Mission> findByDestinationIdAndStatusIn(String destinationId, List<String> statuses);

    /**
     * OPTIONAL: Find all pending missions for a specific bin
     */
    default boolean hasPendingMissionForBin(String binId) {
        List<Mission> pendingMissions = findByDestinationIdAndStatusIn(
                binId,
                List.of("QUEUED", "IN_PROGRESS")
        );
        return !pendingMissions.isEmpty();
    }
}
