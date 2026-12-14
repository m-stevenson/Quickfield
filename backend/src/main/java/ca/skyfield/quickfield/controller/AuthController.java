package ca.skyfield.quickfield.controller;

import ca.skyfield.quickfield.dto.auth.LoginRequest;
import ca.skyfield.quickfield.dto.auth.AuthResponse;
import ca.skyfield.quickfield.dto.auth.RegisterRequest;
import ca.skyfield.quickfield.model.Employee;
import ca.skyfield.quickfield.model.enums.Role;
import ca.skyfield.quickfield.repository.EmployeeRepository;
import ca.skyfield.quickfield.security.JwtUtil;
import ca.skyfield.quickfield.service.EmployeeServiceImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@EnableMethodSecurity
@RequestMapping("/api/auth")
@Tag(name = "Authentication")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder encoder;
    private final EmployeeServiceImpl employeeService;
    private final JwtUtil jwtUtils;

    @Operation(
            summary = "Login",
            description = "Allows an employee to login"
    )
    @ApiResponse(responseCode = "200", description = "Employee has logged in")
    @ApiResponse(responseCode = "400", description = "Invalid request")
    @ApiResponse(responseCode = "401", description = "Invalid credentials")
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> authenticateEmployee(
            @RequestBody @Valid LoginRequest loginRequest
    ) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.email(),
                        loginRequest.password()
                )
        );

        UserDetails details = (UserDetails) authentication.getPrincipal();
        String token = jwtUtils.generateToken(details.getUsername());

        return ResponseEntity.ok(new AuthResponse(token));
    }

    @Operation(
            summary = "Register",
            description = "Allows an employee to register a new account"
    )
    @ApiResponse(responseCode = "201", description = "Employee registered")
    @ApiResponse(responseCode = "400", description = "Invalid request")
    @ApiResponse(responseCode = "409", description = "Duplicate credentials")
    @PostMapping("/register")
    public ResponseEntity<?> registerEmployee(
            @RequestBody @Valid RegisterRequest request
    ) {

        if (employeeRepository.existsByEmail(request.email())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Email is already in use");
        }

        Employee employee = new Employee();
        employee.setFirstName(request.firstName());
        employee.setLastName(request.lastName());
        employee.setPhone(request.phone());
        employee.setEmail(request.email());
        employee.setPassword(encoder.encode(request.password()));

        employee.setRole(Role.EMPLOYEE);  // Default role on registration

        employeeRepository.save(employee);

        String token = jwtUtils.generateToken(employee.getEmail());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new AuthResponse(token));
    }

    @Operation(
            summary = "Get currently logged-in user",
            description = "Allows an employee to access their details when logged-in"
    )
    @ApiResponse(responseCode = "200", description = "Employee details retrieved")
    @ApiResponse(responseCode = "401", description = "Invalid credentials")
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(
            Authentication authentication
    ) {

        return ResponseEntity.ok(authentication.getName());
    }

}
