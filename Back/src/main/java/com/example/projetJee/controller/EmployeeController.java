package com.example.projetJee.controller;


import com.example.projetJee.model.Employee;
import com.example.projetJee.repository.EmployeeRepository;
import com.example.projetJee.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin("*")
public class EmployeeController {

    private final EmployeeService service;
    public EmployeeController(EmployeeService service) {
        this.service = service;
    }

    @Autowired
    private EmployeeRepository employeeRepository;

    @PostMapping("/admin/employees")
    public Employee createEmployeeByAdmin(@RequestBody Employee employee) {
        // Admin creates employee with all details
        return employeeRepository.save(employee);
    }

    @PostMapping
    public Employee createEmployee(@RequestBody Employee e) {
        return service.createEmployee(e);
    }

    @GetMapping
    public List<Employee> getAllEmployees() {
        return service.getAllEmployees();
    }

    @GetMapping("/{id}")
    public Employee getEmployeeById(@PathVariable String id) {
        return service.getEmployeeById(id);
    }

    @PutMapping("/{id}")
    public Employee updateEmployee(@PathVariable String id,@RequestBody Employee e) {
        return service.updateEmployee(id, e);
    }

    @DeleteMapping("/{id}")
    public void deleteEmployee(@PathVariable String id) {
        service.deleteEmployee(id);
    }
}
