
package com.devsecops.controller;

import com.devsecops.dto.EmployeeRequest;
import com.devsecops.model.Employee;
import com.devsecops.service.EmployeeService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmployeeControllerTest {

    @Mock
    private EmployeeService employeeService;

    @InjectMocks
    private EmployeeController employeeController;

    private Employee employee;
    private EmployeeRequest request;

    @BeforeEach
    void setUp() {
        employee = new Employee();
        employee.setId(1L);
        employee.setFirstName("Ravi");
        employee.setLastName("Kumar");
        employee.setEmail("ravi@example.com");
        employee.setDepartment("IT");
        employee.setDesignation("Developer");

        request = new EmployeeRequest();
        request.setFirstName("Ravi");
        request.setLastName("Kumar");
        request.setEmail("ravi@example.com");
        request.setDepartment("IT");
        request.setDesignation("Developer");
    }

    @Test
    void getAllEmployeesReturnsList() {
        when(employeeService.getAllEmployees()).thenReturn(List.of(employee));

        List<Employee> result = employeeController.getAllEmployees();

        assertEquals(1, result.size());
        assertEquals("Ravi", result.get(0).getFirstName());
    }

    @Test
    void getEmployeeByIdReturnsEmployeeWhenFound() {
        when(employeeService.getEmployeeById(1L))
                .thenReturn(Optional.of(employee));

        ResponseEntity<Employee> response =
                employeeController.getEmployeeById(1L);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Ravi", response.getBody().getFirstName());
    }

    @Test
    void getEmployeeByIdReturnsNotFoundWhenMissing() {
        when(employeeService.getEmployeeById(99L))
                .thenReturn(Optional.empty());

        ResponseEntity<Employee> response =
                employeeController.getEmployeeById(99L);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    void addEmployeeConvertsRequestAndSavesEmployee() {
        when(employeeService.addEmployee(any(Employee.class)))
                .thenReturn(employee);

        Employee result = employeeController.addEmployee(request);

        assertNotNull(result);
        assertEquals("Ravi", result.getFirstName());
        assertEquals("Kumar", result.getLastName());
        assertEquals("ravi@example.com", result.getEmail());

        verify(employeeService).addEmployee(any(Employee.class));
    }

    @Test
    void updateEmployeeReturnsUpdatedEmployeeWhenFound() {
        when(employeeService.updateEmployee(eq(1L), any(Employee.class)))
                .thenReturn(Optional.of(employee));

        ResponseEntity<Employee> response =
                employeeController.updateEmployee(1L, request);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Ravi", response.getBody().getFirstName());

        verify(employeeService).updateEmployee(eq(1L), any(Employee.class));
    }

    @Test
    void updateEmployeeReturnsNotFoundWhenMissing() {
        when(employeeService.updateEmployee(eq(99L), any(Employee.class)))
                .thenReturn(Optional.empty());

        ResponseEntity<Employee> response =
                employeeController.updateEmployee(99L, request);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    void deleteEmployeeReturnsNoContentWhenSuccessful() {
        when(employeeService.deleteEmployee(1L)).thenReturn(true);

        ResponseEntity<Void> response = employeeController.deleteEmployee(1L);

        assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
        assertNull(response.getBody());
    }

    @Test
    void deleteEmployeeReturnsNotFoundWhenMissing() {
        when(employeeService.deleteEmployee(99L)).thenReturn(false);

        ResponseEntity<Void> response = employeeController.deleteEmployee(99L);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }
}

