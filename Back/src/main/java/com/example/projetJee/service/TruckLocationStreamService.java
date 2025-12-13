package com.example.projetJee.service;

import com.example.projetJee.model.Truck;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class TruckLocationStreamService {

    private final Map<String, List<SseEmitter>> emittersByTruckId = new ConcurrentHashMap<>();

    public SseEmitter subscribe(String truckId) {
        SseEmitter emitter = new SseEmitter(0L);

        emittersByTruckId.computeIfAbsent(truckId, k -> new CopyOnWriteArrayList<>()).add(emitter);

        emitter.onCompletion(() -> remove(truckId, emitter));
        emitter.onTimeout(() -> remove(truckId, emitter));
        emitter.onError(e -> remove(truckId, emitter));

        return emitter;
    }

    public void publish(Truck truck) {
        if (truck == null || truck.getId() == null) {
            return;
        }

        List<SseEmitter> emitters = emittersByTruckId.get(truck.getId());
        if (emitters == null || emitters.isEmpty()) {
            return;
        }

        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(truck);
            } catch (IOException e) {
                remove(truck.getId(), emitter);
            }
        }
    }

    private void remove(String truckId, SseEmitter emitter) {
        List<SseEmitter> emitters = emittersByTruckId.get(truckId);
        if (emitters == null) {
            return;
        }
        emitters.remove(emitter);
        if (emitters.isEmpty()) {
            emittersByTruckId.remove(truckId);
        }
    }
}
