package ca.skyfield.quickfield.controller;

import ca.skyfield.quickfield.dto.customer.CustomerResponse;
import ca.skyfield.quickfield.dto.order.AssignOrderRequest;
import ca.skyfield.quickfield.dto.order.CreateOrderRequest;
import ca.skyfield.quickfield.dto.order.UpdateOrderRequest;
import ca.skyfield.quickfield.dto.order.OrderResponse;
import ca.skyfield.quickfield.model.enums.OrderState;
import ca.skyfield.quickfield.service.OrderServiceImpl;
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
@RequestMapping("/api/orders")
@EnableMethodSecurity
@RequiredArgsConstructor
@Tag(name = "Orders")
public class OrderController {

    private final OrderServiceImpl orderService;

    @Operation(
            summary = "Retrieve all orders",
            description = "Returns paginated orders. Requires ADMIN or MANAGER authorization"
    )
    @ApiResponse(responseCode = "200", description = "Orders retrieved")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("hasAnyAuthority('MANAGER', 'ADMIN')")
    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public Page<OrderResponse> getAllOrders(
            @RequestParam(defaultValue = "0")
            int page,
            @RequestParam(defaultValue = "5")
            int size,
            @RequestParam(defaultValue = "id")
            String sortBy,
            @RequestParam(defaultValue = "true")
            boolean ascending,
            @RequestParam(required = false)
            OrderState state
    ) {

        Sort sort = ascending ? Sort.by(sortBy).ascending()
            : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return orderService.getAllOrders(pageable, state);
    }

    @Operation(
            summary = "Submit a new public work order",
            description = "Allows a customer to submit an order without authentication"
    )
    @ApiResponse(responseCode = "201", description = "Order created")
    @ApiResponse(responseCode = "400", description = "Invalid request")
    @PostMapping("/public")
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<OrderResponse> createOrder(
            @Valid @RequestBody CreateOrderRequest orderRequest
    ) {

        OrderResponse orderResponse = orderService.createOrder(orderRequest);

        return ResponseEntity.status(HttpStatus.CREATED).body(orderResponse);
    }

    @Operation(
            summary = "Assign an order to an employee",
            description = "Assigns an existing order to an employee. Requires ADMIN or MANAGER authorization"
    )
    @ApiResponse(responseCode = "200", description = "Order assigned")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("hasAnyAuthority('MANAGER', 'ADMIN')")
    @PatchMapping("/{orderId}/assign")
    public ResponseEntity<OrderResponse> assignOrder(
            @PathVariable("orderId") Long orderId,
            @RequestBody @Valid AssignOrderRequest request
    ) {

        OrderResponse response =
                orderService.assignOrder(orderId, request.employeeId());

        return ResponseEntity.ok(response);
    }

    @Operation(
            summary = "Update an order",
            description = "Updates an existing order's details. Requires ADMIN or MANAGER authorization"
    )
    @ApiResponse(responseCode = "204", description = "Order updated")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("hasAnyAuthority('MANAGER', 'ADMIN')")
    @PutMapping("/{orderId}")
    public ResponseEntity<?> updateOrder(
            @PathVariable("orderId") Long orderId,
            @Valid @RequestBody UpdateOrderRequest updateOrderRequest
    ) {

        Long updatedOrderId = orderService.updateOrder(orderId, updateOrderRequest).id();

        HttpHeaders headers = new HttpHeaders();
        headers.add("Location", "/api/orders/" + updatedOrderId);

        return new ResponseEntity<>(headers, HttpStatus.NO_CONTENT);
    }

    @Operation(
            summary = "Update an order state",
            description = "Updates an existing order's state. Requires EMPLOYEE, MANAGER, or ADMIN authorization"
    )
    @ApiResponse(responseCode = "204", description = "Order state updated")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("hasAnyAuthority('EMPLOYEE', 'MANAGER', 'ADMIN')")
    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderState(
            @PathVariable("orderId") Long orderId,
            @Valid @RequestBody OrderState orderState,
            Authentication authentication
    ) {

        String email = authentication.getName();

        Long updatedOrderId =
                orderService.updateOrderState(orderId, orderState, email).id();

        HttpHeaders headers = new HttpHeaders();
        headers.add("Location", "/api/orders/" + updatedOrderId);

        return new ResponseEntity<>(headers, HttpStatus.NO_CONTENT);
    }

    @Operation(
            summary = "Get orders for an authenticated employee",
            description = "Gets all orders assigned to currently logged-in employee. " +
                    "Requires an authenticated employee to be signed in"
    )
    @ApiResponse(responseCode = "200", description = "Employee's orders retrieved")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("hasAnyAuthority('EMPLOYEE', 'MANAGER', 'ADMIN')")
    @GetMapping("/my")
    public ResponseEntity<Page<OrderResponse>> getMyOrders(
            Authentication authentication,
            Pageable pageable
    ) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                orderService.getOrdersForEmployee(email, pageable)
        );
    }


    @Operation(
            summary = "Get an order's customer details",
            description = "Gets a customer's details from an order. " +
                    "Allows an employee to see customer information through an order assigned to them" +
                    "Requires an authenticated employee to be signed in"
    )
    @ApiResponse(responseCode = "200", description = "Customer data retrieved")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @GetMapping("/{orderId}/customer")
    public ResponseEntity<CustomerResponse> getOrderCustomer(
            @PathVariable Long orderId,
            Authentication authentication
    ) {

        return ResponseEntity.ok().body(
                orderService.getOrderCustomer(
                        orderId,
                        authentication.getName()
                )
        );
    }

    @Operation(
            summary = "Cancel an order",
            description = "Cancels an existing order. Requires ADMIN authorization"
    )
    @ApiResponse(responseCode = "204", description = "Order canceled")
    @ApiResponse(responseCode = "403", description = "Access forbidden")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("hasAuthority('ADMIN')")
    @DeleteMapping("/{orderId}")
    public ResponseEntity<?> cancelOrder(
            @PathVariable("orderId") Long orderId
    ) {

        orderService.cancelOrder(orderId);

        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

}
