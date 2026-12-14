package ca.skyfield.quickfield.controller;

import ca.skyfield.quickfield.dto.customer.CustomerRequest;
import ca.skyfield.quickfield.dto.customer.CustomerResponse;
import ca.skyfield.quickfield.dto.customer.UpdateCustomerRequest;
import ca.skyfield.quickfield.service.CustomerServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customers")
@EnableMethodSecurity
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Customers")
public class CustomerController {

    private final CustomerServiceImpl customerService;

    @Operation(
            summary = "Retrieve all customers",
            description = "Returns paginated customers. Requires ADMIN authorization"
    )
    @ApiResponse(responseCode = "200", description = "Customers retrieved")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @PreAuthorize("hasAuthority('ADMIN')")
    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public Page<CustomerResponse> getAllCustomers(
            @RequestParam(defaultValue = "0")
            int page,
            @RequestParam(defaultValue = "5")
            int size
    ) {

        Pageable pageable = PageRequest.of(page, size);

        return customerService.getAllCustomers(pageable);
    }

    @Operation(
            summary = "Create a customer",
            description = "Creates a customer. Requires ADMIN authorization"
    )
    @ApiResponse(responseCode = "201", description = "Customer created")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @PreAuthorize("hasAuthority('ADMIN')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<?> createCustomer(
            @Valid @RequestBody CustomerRequest request
    ) {

        CustomerResponse customerResponse = customerService.createCustomer(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(customerResponse);
    }

    @Operation(
            summary = "Retrieve a customer by ID",
            description = "Returns a customer by ID. Requires ADMIN authorization"
    )
    @ApiResponse(responseCode = "200", description = "Customer retrieved")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @PreAuthorize("hasAuthority('ADMIN')")
    @GetMapping("/{customerId}")
    @ResponseStatus(HttpStatus.OK)
    public CustomerResponse getCustomerById(
            @PathVariable("customerId") Long customerId
    ) {

        return customerService.getCustomerById(customerId);
    }

    @Operation(
            summary = "Updates a customer",
            description = "Updates a customer's details. Requires ADMIN authorization"
    )
    @ApiResponse(responseCode = "204", description = "Customer updated")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @PreAuthorize("hasAuthority('ADMIN')")
    @PatchMapping("/{customerId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public ResponseEntity<?> updateCustomer(
            @PathVariable("customerId") Long customerId,
            @Valid @RequestBody UpdateCustomerRequest request
    ) {

        Long updatedCustomerId = customerService.updateCustomer(customerId, request).id();

        HttpHeaders headers = new HttpHeaders();
        headers.add("Location", "/api/customers/" + updatedCustomerId);

        return new ResponseEntity<>(headers, HttpStatus.NO_CONTENT);
    }
}
