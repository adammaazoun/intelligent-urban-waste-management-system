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
        Employee employee = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + id));

        if (newData.getFullName() != null) {
            employee.setFullName(newData.getFullName());
        }
        if (newData.getEmail() != null) {
            employee.setEmail(newData.getEmail());
        }
        if (newData.getAddress() != null) {
            employee.setAddress(newData.getAddress());
        }
        if (newData.getPhone() != null) {
            employee.setPhone(newData.getPhone());
        }

        return repo.save(employee);
    }

    public void deleteEmployee(String id) {
        repo.deleteById(id);
    }
}
