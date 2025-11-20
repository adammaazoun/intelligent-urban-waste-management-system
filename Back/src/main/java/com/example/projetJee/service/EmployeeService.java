package com.example.projetJee.service;

import com.example.projetJee.model.Employee;
import com.example.projetJee.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmployeeService {
    private final EmployeeRepository repo;
    public EmployeeService(EmployeeRepository repo) {
        this.repo = repo;
    }

    public Employee createEmployee(Employee e) {
        return repo.save(e);
    }

    public List<Employee> getAllEmployees() {
        return repo.findAll();
    }

    public Employee getEmployeeById(String id) {
        return repo.findById(id).orElse(null);
    }

    public Employee updateEmployee(String id, Employee newData) {
        Employee e = getEmployeeById(id);
        if (e == null) return null;

        e.setFullName(newData.getFullName());
        e.setEmail(newData.getEmail());
        e.setAddress(newData.getAddress());
        e.setPhone(newData.getPhone());

        return repo.save(e);
    }

    public void deleteEmployee(String id) {
        repo.deleteById(id);
    }
}
