package ca.skyfield.quickfield.integration.controller;

import ca.skyfield.quickfield.model.Employee;
import ca.skyfield.quickfield.model.enums.Role;
import ca.skyfield.quickfield.repository.CustomerRepository;
import ca.skyfield.quickfield.repository.EmployeeRepository;
import ca.skyfield.quickfield.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
public class EmployeeControllerIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres =
            new PostgreSQLContainer("postgres:17");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder encoder;

    @BeforeEach
    void setUp() {
        employeeRepository.deleteAll();
    }

    @Test
    void shouldAllowManagerToGetAllEmployees() throws Exception {

        String token = createEmployeeToken(
                "manager@test.ca",
                Role.MANAGER
        );

        Employee employee = createEmployee(
                "employee@test.ca",
                Role.EMPLOYEE
        );

        mockMvc.perform(get("/api/employees")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content[1].id")
                        .value(employee.getId()));
    }

    @Test
    void shouldFilterEmployeesByRole() throws Exception {

        String token = createEmployeeToken(
                "manager@test.ca",
                Role.MANAGER
        );

        createEmployee(
                "employee1@test.ca",
                Role.EMPLOYEE
        );

        Employee employee2 = Employee.builder()
                .firstName("Employee")
                .lastName("Last")
                .password(encoder.encode("password"))
                .email("employee2@test.ca")
                .phone("647-555-2222")
                .role(Role.MANAGER)
                .build();
        employeeRepository.saveAndFlush(employee2);

        mockMvc.perform(get("/api/employees")
                        .header("Authorization", "Bearer " + token)
                        .param("role", "MANAGER"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[1].id")
                        .value(employee2.getId()));
    }

    @Test
    void shouldAllowManagerToCreateEmployee() throws Exception {

        String token = createEmployeeToken(
                "manager@test.ca",
                Role.MANAGER
        );

        mockMvc.perform(post("/api/employees")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "firstName": "John",
                                    "lastName": "Smith",
                                    "phone": "647-555-5555",
                                    "email": "john@test.ca",
                                    "password": "password123"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.firstName").value("John"))
                .andExpect(jsonPath("$.lastName").value("Smith"))
                .andExpect(jsonPath("$.phone").value("647-555-5555"))
                .andExpect(jsonPath("$.email").value("john@test.ca"))
                .andExpect(jsonPath("$.role").value(Role.EMPLOYEE.name()));

        Employee savedEmployee =
                employeeRepository.findByEmail("john@test.ca").orElseThrow();

        assertEquals(Role.EMPLOYEE, savedEmployee.getRole());
        assertTrue(encoder.matches(
                "password123",
                savedEmployee.getPassword()
        ));
    }

    @Test
    void shouldRejectInvalidEmployeeCreation() throws Exception {

        String token = createEmployeeToken(
                "manager@test.ca",
                Role.MANAGER
        );

        mockMvc.perform(post("/api/employees")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "firstName": "John",
                                    "lastName": "Smith",
                                    "phone": "",
                                    "email": "john@test.ca",
                                    "password": ""
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldRejectDuplicateEmployeeEmail() throws Exception {

        String token = createEmployeeToken(
                "manager@test.ca",
                Role.MANAGER
        );

        createEmployee(
                "john@test.ca",
                Role.EMPLOYEE
        );

        mockMvc.perform(post("/api/employees")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "firstName": "John",
                                    "lastName": "Smith",
                                    "phone": "647-555-5555",
                                    "email": "john@test.ca",
                                    "password": "password123"
                                }
                                """))
                .andExpect(status().isConflict());
    }

    @Test
    void shouldAllowManagerToUpdateEmployee() throws Exception {

        String token = createEmployeeToken(
                "manager@test.ca",
                Role.MANAGER
        );

        Employee employee = createEmployee(
                "employee@test.ca",
                Role.EMPLOYEE
        );

        mockMvc.perform(put("/api/employees/{employeeId}", employee.getId())
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "firstName": "Updated"
                                }
                                """))
                .andExpect(status().isNoContent());

        Employee retrievedEmployee =
                employeeRepository.findById(employee.getId()).orElseThrow();

        assertEquals("Updated", retrievedEmployee.getFirstName());
        assertEquals("Last", retrievedEmployee.getLastName());
        assertEquals(Role.EMPLOYEE, retrievedEmployee.getRole());
        assertEquals("employee@test.ca", retrievedEmployee.getEmail());
    }

    @Test
    void shouldAllowAdminToUpdateEmployeeRole() throws Exception {

        String token = createEmployeeToken(
                "manager@test.ca",
                Role.ADMIN
        );

        Employee employee = createEmployee(
                "employee@test.ca",
                Role.EMPLOYEE
        );

        mockMvc.perform(put("/api/employees/{employeeId}/role", employee.getId())
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                    "MANAGER"
                                """))
                .andExpect(status().isNoContent());

        Employee retrievedEmployee =
                employeeRepository.findById(employee.getId()).orElseThrow();

        assertEquals(Role.MANAGER, retrievedEmployee.getRole());
        assertEquals("employee@test.ca", retrievedEmployee.getEmail());
    }

    @Test
    void shouldRejectEmployeeAccessingManagementEndpoints() throws Exception {

        String token = createEmployeeToken(
                "manager@test.ca",
                Role.EMPLOYEE
        );

        mockMvc.perform(post("/api/employees")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "firstName": "John",
                                    "lastName": "Smith",
                                    "phone": "647-555-5555",
                                    "email": "john@test.ca",
                                    "password": "password123"
                                }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/employees")
                        .header("Authorization", "Bearer " + token)
                        .param("role", "MANAGER"))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/employees/{employeeId}", 1L)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "firstName": "Updated"
                                }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/employees/{employeeId}/role", 1L)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                    "MANAGER"
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/employees/{employeeId}", 1L)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldAllowAdminToDeleteEmployee() throws Exception {

        String token = createEmployeeToken(
                "manager@test.ca",
                Role.ADMIN
        );

        Employee employee = createEmployee(
                "employee@test.ca",
                Role.EMPLOYEE
        );

        mockMvc.perform(delete("/api/employees/{employeeId}", employee.getId())
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        assertFalse(employeeRepository.existsById(employee.getId()));
    }

    @Test
    void shouldRejectManagerDeletingEmployee() throws Exception {

        String token = createEmployeeToken(
                "manager@test.ca",
                Role.MANAGER
        );

        mockMvc.perform(delete("/api/employees/{employeeId}", 1L)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldGetAuthenticatedEmployeeDetails() throws Exception {

        String token = createEmployeeToken(
                "employee@test.ca",
                Role.EMPLOYEE
        );

        Long employeeId =
                employeeRepository.findByEmail("employee@test.ca").orElseThrow().getId();

        mockMvc.perform(get("/api/employees/me")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(employeeId))
                .andExpect(jsonPath("$.firstName").value("Employee"))
                .andExpect(jsonPath("$.lastName").value("Last"))
                .andExpect(jsonPath("$.email").value("employee@test.ca"))
                .andExpect(jsonPath("$.phone").value("647-555-0000"))
                .andExpect(jsonPath("$.role").value(Role.EMPLOYEE.name()));
    }

    @Test
    void shouldRejectUnauthenticatedEmployeeDetails() throws Exception {

        mockMvc.perform(get("/api/employees/me")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized());
    }

    private String createEmployeeToken(String email, Role role) {

        Employee employee = Employee.builder()
                .firstName("Employee")
                .lastName("Last")
                .password(encoder.encode("password"))
                .email(email)
                .phone("647-555-0000")
                .role(role)
                .build();
        employeeRepository.save(employee);

        return jwtUtil.generateToken(email);
    }

    private Employee createEmployee(String email, Role role) {

        Employee employee = Employee.builder()
                .firstName("Employee")
                .lastName("Last")
                .password(encoder.encode("password"))
                .email(email)
                .phone("647-555-1111")
                .role(role)
                .build();
        return employeeRepository.save(employee);
    }


}
