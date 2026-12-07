
package com.devsecops.service;

import com.devsecops.model.Employee;
import com.devsecops.repository.EmployeeRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private EmployeeService employeeService;

    private Employee employee;

    @BeforeEach
    void setUp() {
        employee = new Employee();
        employee.setId(1L);
        employee.setFirstName("Ravi");
        employee.setLastName("Kumar");
        employee.setEmail("ravi@example.com");
        employee.setDepartment("IT");
        employee.setDesignation("Developer");
    }

    @Test
    void getAllEmployeesReturnsEmployeeList() {
        when(employeeRepository.findAll()).thenReturn(List.of(employee));

        List<Employee> result = employeeService.getAllEmployees();

        assertEquals(1, result.size());
        assertEquals("Ravi", result.get(0).getFirstName());
        verify(employeeRepository).findAll();
    }

    @Test
    void getEmployeeByIdReturnsEmployeeWhenFound() {
        when(employeeRepository.findById(1L))
                .thenReturn(Optional.of(employee));

        Optional<Employee> result = employeeService.getEmployeeById(1L);

        assertTrue(result.isPresent());
        assertEquals("Ravi", result.get().getFirstName());
    }

    @Test
    void getEmployeeByIdReturnsEmptyWhenNotFound() {
        when(employeeRepository.findById(99L))
                .thenReturn(Optional.empty());

        Optional<Employee> result = employeeService.getEmployeeById(99L);

        assertTrue(result.isEmpty());
    }

    @Test
    void addEmployeeSavesAndReturnsEmployee() {
        when(employeeRepository.save(employee)).thenReturn(employee);

        Employee result = employeeService.addEmployee(employee);

        assertNotNull(result);
        assertEquals("Ravi", result.getFirstName());
        verify(employeeRepository).save(employee);
    }

    @Test
    void updateEmployeeUpdatesExistingEmployee() {
        Employee updatedEmployee = new Employee();
        updatedEmployee.setFirstName("Rahul");
        updatedEmployee.setLastName("Sharma");
        updatedEmployee.setEmail("rahul@example.com");
        updatedEmployee.setDepartment("Security");
        updatedEmployee.setDesignation("Security Engineer");

        when(employeeRepository.findById(1L))
                .thenReturn(Optional.of(employee));
        when(employeeRepository.save(employee)).thenReturn(employee);

        Optional<Employee> result =
                employeeService.updateEmployee(1L, updatedEmployee);

        assertTrue(result.isPresent());
        assertEquals("Rahul", result.get().getFirstName());
        assertEquals("Sharma", result.get().getLastName());
        assertEquals("rahul@example.com", result.get().getEmail());
        assertEquals("Security", result.get().getDepartment());
        assertEquals("Security Engineer", result.get().getDesignation());

        verify(employeeRepository).save(employee);
    }

    @Test
    void updateEmployeeReturnsEmptyWhenNotFound() {
        when(employeeRepository.findById(99L))
                .thenReturn(Optional.empty());

        Optional<Employee> result =
                employeeService.updateEmployee(99L, employee);

        assertTrue(result.isEmpty());
        verify(employeeRepository, never()).save(any(Employee.class));
    }

    @Test
    void deleteEmployeeDeletesWhenEmployeeExists() {
        when(employeeRepository.existsById(1L)).thenReturn(true);

        boolean result = employeeService.deleteEmployee(1L);

        assertTrue(result);
        verify(employeeRepository).deleteById(1L);
    }

    @Test
    void deleteEmployeeReturnsFalseWhenEmployeeDoesNotExist() {
        when(employeeRepository.existsById(99L)).thenReturn(false);

        boolean result = employeeService.deleteEmployee(99L);

        assertFalse(result);
        verify(employeeRepository, never()).deleteById(99L);
    }
}

