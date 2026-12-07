package ca.skyfield.quickfield.integration.controller;

import ca.skyfield.quickfield.model.Employee;
import ca.skyfield.quickfield.model.enums.Role;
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
public class AuthControllerIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres =
            new PostgreSQLContainer("postgres:17");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {
        employeeRepository.deleteAll();
    }

    @Test
    void shouldLoginWithValidCredentials() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .email("employee@test.ca")
                .password(encoder.encode("password123"))
                .phone("647-555-1111")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "email": "employee@test.ca",
                            "password": "password123"
                        }
                        """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void shouldRejectIncorrectPassword() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .email("employee@test.ca")
                .password(encoder.encode("password123"))
                .phone("647-555-1111")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                            "email": "employee@test.ca",
                            "password": "password1"
                        }
                        """))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldRejectNonexistentEmployeeLogin() throws Exception {

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                            "email": "employee@test.ca",
                            "password": "password123"
                        }
                        """))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldRejectInvalidLoginRequest() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .email("employee@test.ca")
                .password(encoder.encode("password123"))
                .phone("647-555-1111")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                            "email": "employee@test.ca",
                            "password": ""
                        }
                        """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldRegisterEmployee() throws Exception {

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                            "firstName": "John",
                            "lastName": "Smith",
                            "phone": "647-454-5555",
                            "email": "employee@test.ca",
                            "password": "password123"
                        }
                        """))
                .andExpect(status().isCreated());

        Employee employee =
                employeeRepository.findByEmail("employee@test.ca").orElseThrow();

        assertEquals(Role.EMPLOYEE, employee.getRole());
        assertTrue(encoder.matches("password123", employee.getPassword()));
    }

    @Test
    void shouldRejectDuplicateRegistrationEmail() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .email("employee@test.ca")
                .password(encoder.encode("password123"))
                .phone("647-555-1111")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                            "firstName": "John",
                            "lastName": "Smith",
                            "phone": "647-454-5555",
                            "email": "employee@test.ca",
                            "password": "password123"
                        }
                        """))
                .andExpect(status().isConflict());
    }

    @Test
    void shouldRejectInvalidRegistrationRequest() throws Exception {

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                            "firstName": "John",
                            "lastName": "Smith",
                            "phone": "647-454-5555",
                            "email": "",
                            "password": "password123"
                        }
                        """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldGetCurrentUser() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .email("employee@test.ca")
                .password(encoder.encode("password123"))
                .phone("647-555-1111")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        String token = jwtUtil.generateToken("employee@test.ca");

        mockMvc.perform(get("/api/auth/me")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().string("employee@test.ca"));
    }

    @Test
    void shouldRejectUnauthenticatedCurrentUser() throws Exception {

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized());
    }


}
