package ca.skyfield.quickfield.integration.controller;

import ca.skyfield.quickfield.model.Customer;
import ca.skyfield.quickfield.model.Employee;
import ca.skyfield.quickfield.model.enums.Role;
import ca.skyfield.quickfield.repository.CustomerRepository;
import ca.skyfield.quickfield.repository.EmployeeRepository;
import ca.skyfield.quickfield.repository.OrderRepository;
import ca.skyfield.quickfield.security.JwtUtil;
import jakarta.persistence.EntityManager;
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
import tools.jackson.databind.ObjectMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
public class CustomerControllerIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres =
            new PostgreSQLContainer("postgres:17");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private EntityManager entityManager;

    @Test
    void shouldAllowAdminToGetAllCustomers() throws Exception {

        String token = createEmployeeToken(
                "admin@test.ca",
                Role.ADMIN
        );

        Customer customer = createCustomer();

        mockMvc.perform(get("/api/customers")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].id").value(customer.getId()))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void shouldAllowAdminToGetCustomerById() throws Exception {

        String token = createEmployeeToken(
                "admin@test.ca",
                Role.ADMIN
        );

        Customer customer = createCustomer();

        mockMvc.perform(get("/api/customers/{customerId}", customer.getId())
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(customer.getId()))
                .andExpect(jsonPath("$.firstName").value(customer.getFirstName()))
                .andExpect(jsonPath("$.email").value(customer.getEmail()));
    }

    @Test
    void shouldAllowAdminToUpdateCustomer() throws Exception {

        String token = createEmployeeToken(
                "admin@test.ca",
                Role.ADMIN
        );

        Customer customer = createCustomer();

        mockMvc.perform(patch("/api/customers/{customerId}", customer.getId())
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "lastName": "Updated"
                                }
                                """))
                .andExpect(status().isNoContent());

        Customer retrievedCustomer =
                customerRepository.findById(customer.getId()).orElseThrow();

        assertEquals(customer.getId(), retrievedCustomer.getId());
        assertEquals("Cust", retrievedCustomer.getFirstName());
        assertEquals("Updated", retrievedCustomer.getLastName());
        assertEquals("email@test.ca", retrievedCustomer.getEmail());
    }

    @Test
    void shouldRejectEmployeeAccessingCustomers() throws Exception {

        String token = createEmployeeToken(
                "admin@test.ca",
                Role.EMPLOYEE
        );

        mockMvc.perform(get("/api/customers")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldRejectManagerAccessingCustomers() throws Exception {

        String token = createEmployeeToken(
                "admin@test.ca",
                Role.MANAGER
        );

        mockMvc.perform(get("/api/customers")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void shouldRejectInvalidCustomerUpdate() throws Exception {

        String token = createEmployeeToken(
                "admin@test.ca",
                Role.ADMIN
        );

        Customer customer = createCustomer();

        mockMvc.perform(patch("/api/customers/{customerId}", customer.getId())
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "firstName": ""
                                }
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturnNotFoundForMissingCustomer() throws Exception {

        String token = createEmployeeToken(
                "admin@test.ca",
                Role.ADMIN
        );

        mockMvc.perform(get("/api/customers/{customerId}", 1L)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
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

    private Customer createCustomer() {
        Customer customer = Customer.builder()
                .firstName("Cust")
                .lastName("Last")
                .phone("555-111-0000")
                .address("123 Street Ave")
                .email("email@test.ca")
                .build();
        return customerRepository.saveAndFlush(customer);
    }

}
