package ca.skyfield.quickfield.controller;

import ca.skyfield.quickfield.dto.employee.CreateEmployeeRequest;
import ca.skyfield.quickfield.dto.employee.EmployeeResponse;
import ca.skyfield.quickfield.dto.employee.UpdateEmployeeRequest;
import ca.skyfield.quickfield.model.enums.Role;
import ca.skyfield.quickfield.service.EmployeeServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/employees")
@EnableMethodSecurity
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Employees")
public class EmployeeController {

    private final EmployeeServiceImpl employeeService;

    @Operation(
            summary = "Retrieve all employees",
            description = "Returns paginated employees. Requires ADMIN or MANAGER authorization"
    )
    @ApiResponse(responseCode = "200", description = "Employees retrieved")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @PreAuthorize("hasAnyAuthority('MANAGER', 'ADMIN')")
    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public Page<EmployeeResponse> getAllEmployees(
            @RequestParam(defaultValue = "0")
            int page,
            @RequestParam(defaultValue = "5")
            int size,
            @RequestParam(defaultValue = "id")
            String sortBy,
            @RequestParam(defaultValue = "true")
            boolean ascending,
            @RequestParam(required = false)
            Role role

    ){

        Sort sort = ascending ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return employeeService.getAllEmployees(pageable, role);
    }

    @Operation(
            summary = "Creates an employee",
            description = "Creates an employee. Requires ADMIN or MANAGER authorization"
    )
    @ApiResponse(responseCode = "201", description = "Employee created")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @PreAuthorize("hasAnyAuthority('MANAGER', 'ADMIN')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<EmployeeResponse> createEmployee(
            @Valid @RequestBody CreateEmployeeRequest employeeRequest
    ) {

        EmployeeResponse employeeResponse = employeeService.createEmployee(employeeRequest);

        return ResponseEntity.status(HttpStatus.CREATED).body(employeeResponse);
    }

    @Operation(
            summary = "Update an employee",
            description = "Updates an employee's details. Requires ADMIN or MANAGER authorization"
    )
    @ApiResponse(responseCode = "204", description = "Employee updated")
    @ApiResponse(responseCode = "403", description = "Access forbidden")

    @PreAuthorize("hasAnyAuthority('MANAGER', 'ADMIN')")
    @PutMapping("/{employeeId}")
    public ResponseEntity<?> updateEmployee(
            @PathVariable("employeeId") Long employeeId,
            @Valid @RequestBody UpdateEmployeeRequest employeeRequest
    ) {

        Long updatedEmployeeId = employeeService.updateEmployee(employeeId, employeeRequest).id();

        HttpHeaders headers = new HttpHeaders();
        headers.add("Location", "/api/employees/" + updatedEmployeeId);

        return new ResponseEntity<>(headers, HttpStatus.NO_CONTENT);
    }

    @Operation(
            summary = "Update an employee's role",
            description = "Updates an employee's role. Requires ADMIN or MANAGER authorization"
    )
    @ApiResponse(responseCode = "204", description = "Employee role updated")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @PreAuthorize("hasAnyAuthority('MANAGER', 'ADMIN')")
    @PutMapping("/{employeeId}/role")
    public ResponseEntity<?> updateEmployeeRole(
            @PathVariable("employeeId") Long employeeId,
            @Valid @RequestBody Role role
    ) {

        Long updatedEmployeeId = employeeService.updateEmployeeRole(employeeId, role);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Location", "/api/employees/" + updatedEmployeeId);

        return new ResponseEntity<>(headers, HttpStatus.NO_CONTENT);
    }

    @Operation(
            summary = "Delete an employee",
            description = "Delete an employee by ID. Requires ADMIN authorization"
    )
    @ApiResponse(responseCode = "204", description = "Employee deleted")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @PreAuthorize("hasAuthority('ADMIN')")
    @DeleteMapping("/{employeeId}")
    public ResponseEntity<?> deleteEmployee(@PathVariable("employeeId") Long employeeId) {
            employeeService.deleteEmployee(employeeId);

            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    @Operation(
            summary = "Retrieve currently authenticated employee's details",
            description = "Retrieves the currently authenticated employee's details. " +
                    "Requires an authenticated employee to be signed in"
    )
    @ApiResponse(responseCode = "200", description = "Employee details retrieved")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @GetMapping("/me")
    public ResponseEntity<?> getEmployeeDetails(
            Authentication authentication
    ) {

        String email = authentication.getName();

        return ResponseEntity.ok(employeeService.getEmployeeByEmail(email));
    }
}
