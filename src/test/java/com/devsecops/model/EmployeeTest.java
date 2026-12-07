package com.devsecops.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;

class EmployeeTest {

    @Test
    void noArgsConstructorAndSettersWorkCorrectly() {
        Employee employee = new Employee();

        assertNull(employee.getId());

        employee.setId(1L);
        employee.setFirstName("Ravi");
        employee.setLastName("Kumar");
        employee.setEmail("ravi@example.com");
        employee.setDepartment("IT");
        employee.setDesignation("Developer");

        assertEquals(1L, employee.getId());
        assertEquals("Ravi", employee.getFirstName());
        assertEquals("Kumar", employee.getLastName());
        assertEquals("ravi@example.com", employee.getEmail());
        assertEquals("IT", employee.getDepartment());
        assertEquals("Developer", employee.getDesignation());
    }

    @Test
    void parameterizedConstructorSetsAllFields() {
        Employee employee = new Employee(
                2L,
                "Anita",
                "Sharma",
                "anita@example.com",
                "HR",
                "Manager"
        );

        assertEquals(2L, employee.getId());
        assertEquals("Anita", employee.getFirstName());
        assertEquals("Sharma", employee.getLastName());
        assertEquals("anita@example.com", employee.getEmail());
        assertEquals("HR", employee.getDepartment());
        assertEquals("Manager", employee.getDesignation());
    }
}
