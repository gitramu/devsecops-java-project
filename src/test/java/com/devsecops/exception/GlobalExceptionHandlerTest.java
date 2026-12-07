
package com.devsecops.exception;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;

import com.devsecops.dto.EmployeeRequest;

class GlobalExceptionHandlerTest {

    @Test
    void handleValidationErrorsReturnsBadRequestWithFieldMessages() {

        EmployeeRequest request = new EmployeeRequest(
                "Ravi",
                "Kumar",
                "invalid-email",
                "IT",
                "Developer"
        );

        BeanPropertyBindingResult bindingResult =
                new BeanPropertyBindingResult(request, "employeeRequest");

        bindingResult.addError(
                new FieldError(
                        "employeeRequest",
                        "email",
                        "Please provide a valid email address"
                )
        );

        MethodArgumentNotValidException exception =
                new MethodArgumentNotValidException(null, bindingResult);

        GlobalExceptionHandler handler = new GlobalExceptionHandler();

        ResponseEntity<Map<String, Object>> response =
                handler.handleValidationErrors(exception);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals(400, response.getBody().get("status"));
        assertEquals("Validation Failed", response.getBody().get("error"));

        @SuppressWarnings("unchecked")
        Map<String, String> messages =
                (Map<String, String>) response.getBody().get("messages");

        assertEquals(
                "Please provide a valid email address",
                messages.get("email")
        );
    }
}
