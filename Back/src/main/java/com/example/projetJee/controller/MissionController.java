package com.example.projetJee.controller;


import com.example.projetJee.model.Mission;
import com.example.projetJee.service.MissionExecutionService;
import com.example.projetJee.service.MissionService;
import org.springframework.web.bind.annotation.*;


import java.util.List;


@RestController
@RequestMapping("/api/missions")
@CrossOrigin("*")
public class MissionController {


    private final MissionService service;
    private final MissionExecutionService serviceexecution;
    public MissionController(MissionService service, MissionExecutionService serviceexecution) {
        this.service = service;
        this.serviceexecution = serviceexecution;
    }


    @PostMapping
    public Mission createMission(@RequestBody Mission mission) {
        return service.createMission(mission);
    }


    @GetMapping
    public List<Mission> getAllMissions() {
        return service.getAllMissions();
    }


    @GetMapping("/{id}")
    public Mission getMissionById(@PathVariable String id) {
        return service.getMissionById(id);
    }


    @PutMapping("/{id}")
    public Mission updateMissionById(@PathVariable String id, @RequestBody Mission mission) {
        if (mission.getStatus().equals("COMPLETED")){
            serviceexecution.completeMission(id);
        }
        return service.updateMission(id, mission);
    }


    @DeleteMapping("/{id}")
    public void deleteMissionById(@PathVariable String id) {
        service.deleteMission(id);
    }
    @PostMapping("/{id}/execute")
    public void executeMission(@PathVariable String id) {
        Mission executedMission = serviceexecution.executeMission(id);


    }
}
