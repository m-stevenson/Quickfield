package ca.skyfield.quickfield.integration.controller;

import ca.skyfield.quickfield.dto.customer.CustomerRequest;
import ca.skyfield.quickfield.dto.order.CreateOrderRequest;
import ca.skyfield.quickfield.model.Customer;
import ca.skyfield.quickfield.model.Employee;
import ca.skyfield.quickfield.model.Order;
import ca.skyfield.quickfield.model.enums.OrderState;
import ca.skyfield.quickfield.model.enums.Role;
import ca.skyfield.quickfield.repository.CustomerRepository;
import ca.skyfield.quickfield.repository.EmployeeRepository;
import ca.skyfield.quickfield.repository.OrderRepository;
import ca.skyfield.quickfield.security.JwtUtil;
import jakarta.persistence.EntityManager;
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
import tools.jackson.databind.ObjectMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
public class OrderControllerIT {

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

    @BeforeEach
    void setUp() {
        orderRepository.deleteAll();
        customerRepository.deleteAll();
        employeeRepository.deleteAll();
    }

    @Test
    void shouldCreateOrder() throws Exception {

        CustomerRequest customerRequest = new CustomerRequest(
                "Customer",
                "Test",
                "555-555-0000",
                "12 Street Ave",
                "customer@test.ca"
        );

        CreateOrderRequest request = new CreateOrderRequest(
                    "Leaky faucet",
                    "Kitchen faucet needs repair",
                    customerRequest
                );

        mockMvc.perform(post("/api/orders/public")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Leaky faucet"))
                .andExpect(jsonPath("$.orderState").value("NEW"))
                .andExpect(jsonPath("$.customerId").isNumber());

        assertEquals(1, orderRepository.count());
        assertEquals(1, customerRepository.count());
    }

    @Test
    void shouldRejectUnauthenticatedRequest() throws Exception {

        mockMvc.perform(get("/api/orders"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldRejectInvalidJwt() throws Exception {

        mockMvc.perform(get("/api/orders/my")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldRejectEmployeeAssigningOrder() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee@test.ca")
                .phone("555-111-0000")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Order Title")
                .description("order desc")
                .customer(customer)
                .orderState(OrderState.NEW)
                .build();
        Long orderId = orderRepository.saveAndFlush(order).getId();

        String token = jwtUtil.generateToken(employee.getEmail());

        mockMvc.perform(patch("/api/orders/{orderId}/assign", orderId)
                .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "employeeId" : %d
                                }
                                """.formatted(employee.getId())))
                .andExpect(status().isForbidden());

        Order retrievedOrder =
                orderRepository.findById(orderId).orElseThrow();

        assertNull(retrievedOrder.getAssignedEmployee());
        assertEquals(
                OrderState.NEW,
                retrievedOrder.getOrderState()
        );
    }

    @Test
    void shouldAllowManagerToAssignOrder() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee@test.ca")
                .phone("555-111-0000")
                .role(Role.MANAGER)
                .build();
        employeeRepository.saveAndFlush(employee);

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Order Title")
                .description("order desc")
                .customer(customer)
                .orderState(OrderState.NEW)
                .build();
        Long orderId = orderRepository.saveAndFlush(order).getId();

        String token = jwtUtil.generateToken(employee.getEmail());

        mockMvc.perform(patch("/api/orders/" + orderId + "/assign")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "employeeId" : %d
                                }
                                """.formatted(employee.getId())))
                .andExpect(status().isOk());

        Order retrievedOrder =
                orderRepository.findById(orderId).orElseThrow();

        assertEquals(
                OrderState.ASSIGNED,
                retrievedOrder.getOrderState()
        );
        assertEquals(
                employee.getId(),
                retrievedOrder.getAssignedEmployee().getId()
        );
    }

    @Test
    void shouldAllowAdminToAssignOrder() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee@test.ca")
                .phone("555-111-0000")
                .role(Role.ADMIN)
                .build();
        employeeRepository.saveAndFlush(employee);

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Order Title")
                .description("order desc")
                .customer(customer)
                .orderState(OrderState.NEW)
                .build();
        Long orderId = orderRepository.saveAndFlush(order).getId();

        String token = jwtUtil.generateToken(employee.getEmail());

        mockMvc.perform(patch("/api/orders/" + orderId + "/assign")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "employeeId" : %d
                                }
                                """.formatted(employee.getId())))
                .andExpect(status().isOk());

        Order retrievedOrder =
                orderRepository.findById(orderId).orElseThrow();

        assertEquals(
                OrderState.ASSIGNED,
                retrievedOrder.getOrderState()
        );
    }

    @Test
    void shouldGetOrdersForAuthenticatedEmployee() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee@test.ca")
                .phone("555-111-0000")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Repair faucet")
                .description("Leaky kitchen faucet")
                .customer(customer)
                .assignedEmployee(employee)
                .orderState(OrderState.ASSIGNED)
                .build();

        orderRepository.saveAndFlush(order);

        String token = jwtUtil.generateToken(employee.getEmail());

        mockMvc.perform(get("/api/orders/my")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].title")
                        .value("Repair faucet"))
                .andExpect(jsonPath("$.content[0].employeeId")
                        .value(employee.getId()))
                .andExpect(jsonPath("$.content[0].customerId")
                        .value(customer.getId()));
    }

    @Test
    void shouldAllowManagerToGetAllOrders() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee@test.ca")
                .phone("555-111-0000")
                .role(Role.MANAGER)
                .build();
        employeeRepository.saveAndFlush(employee);

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Order Title")
                .description("order desc")
                .customer(customer)
                .orderState(OrderState.NEW)
                .build();
        orderRepository.saveAndFlush(order);

        String token = jwtUtil.generateToken(employee.getEmail());

        mockMvc.perform(get("/api/orders")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content[0].title")
                        .value("Order Title"))
                .andExpect(jsonPath("$.content[0].orderState")
                        .value("NEW"))
                .andExpect(jsonPath("$.totalElements")
                        .value(1))
                .andExpect(jsonPath("$.content[0].customerId")
                        .value(customer.getId()));
    }

    @Test
    void shouldRejectInvalidOrderRequest() throws Exception {

        mockMvc.perform(post("/api/orders/public")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "title": "",
                            "description": "Leaky faucet",
                            "customer": null
                        }
                        """))
                .andExpect(status().isBadRequest());

        assertEquals(0, orderRepository.count());
    }

    @Test
    void shouldAllowManagerToUpdateOrder() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee@test.ca")
                .phone("555-111-0000")
                .role(Role.MANAGER)
                .build();
        employeeRepository.saveAndFlush(employee);

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Order Title")
                .description("order desc")
                .customer(customer)
                .orderState(OrderState.NEW)
                .build();
        Long orderId = orderRepository.saveAndFlush(order).getId();

        String token = jwtUtil.generateToken(employee.getEmail());

        mockMvc.perform(put("/api/orders/{orderId}", orderId)
                        .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                            "title": "Leaky faucet updated",
                            "description": "new desc"
                        }
                        """))
                .andExpect(status().isNoContent());

        Order retrievedOrder =
                orderRepository.findById(orderId).orElseThrow();

        assertEquals("Leaky faucet updated", retrievedOrder.getTitle());
        assertEquals("new desc", retrievedOrder.getDescription());
        assertEquals(OrderState.NEW, retrievedOrder.getOrderState());
        assertEquals(customer.getId(), retrievedOrder.getCustomer().getId());
    }

    @Test
    void shouldAllowEmployeeToUpdateOrderState() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee@test.ca")
                .phone("555-111-0000")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Order Title")
                .description("order desc")
                .customer(customer)
                .orderState(OrderState.ASSIGNED)
                .assignedEmployee(employee)
                .build();
        Long orderId = orderRepository.saveAndFlush(order).getId();

        String token = jwtUtil.generateToken(employee.getEmail());

        mockMvc.perform(put("/api/orders/{orderId}/status", orderId)
                        .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                            "IN_PROGRESS"
                         """
                        ))
                .andExpect(status().isNoContent());

        entityManager.clear();

        Order retrievedOrder =
                orderRepository.findById(orderId).orElseThrow();

        assertEquals("Order Title", retrievedOrder.getTitle());
        assertEquals(OrderState.IN_PROGRESS, retrievedOrder.getOrderState());
        assertEquals(employee.getId(), retrievedOrder.getAssignedEmployee().getId());
    }

    @Test
    void shouldAllowAdminToCancelOrder() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee@test.ca")
                .phone("555-111-0000")
                .role(Role.ADMIN)
                .build();
        employeeRepository.saveAndFlush(employee);

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Order Title")
                .description("order desc")
                .customer(customer)
                .orderState(OrderState.NEW)
                .build();
        Long orderId = orderRepository.saveAndFlush(order).getId();

        String token = jwtUtil.generateToken(employee.getEmail());

        mockMvc.perform(delete("/api/orders/{orderId}", orderId)
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        Order retrievedOrder =
                orderRepository.findById(orderId).orElseThrow();

        assertEquals(OrderState.CANCELLED, retrievedOrder.getOrderState());
    }

    @Test
    void shouldRejectManagerCancellingOrder() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee@test.ca")
                .phone("555-111-0000")
                .role(Role.MANAGER)
                .build();
        employeeRepository.saveAndFlush(employee);

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Order Title")
                .description("order desc")
                .customer(customer)
                .orderState(OrderState.NEW)
                .build();
        Long orderId = orderRepository.saveAndFlush(order).getId();

        String token = jwtUtil.generateToken(employee.getEmail());

        mockMvc.perform(delete("/api/orders/{orderId}", orderId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        Order retrievedOrder =
                orderRepository.findById(orderId).orElseThrow();

        assertEquals(OrderState.NEW, retrievedOrder.getOrderState());
    }

    @Test
    void shouldRejectEmployeeUpdatingAnotherEmployeesOrder() throws Exception {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee@test.ca")
                .phone("555-111-0000")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        Employee employee2 = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .password(encoder.encode("password123"))
                .email("employee2@test.ca")
                .phone("555-111-2222")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee2);

        Customer customer = createCustomer();

        // Create order assigned to first employee
        Order order = Order.builder()
                .title("Order Title")
                .description("order desc")
                .customer(customer)
                .orderState(OrderState.ASSIGNED)
                .assignedEmployee(employee)
                .build();
        Long orderId = orderRepository.saveAndFlush(order).getId();

        // Generate token for second employee
        // to use to attempt to update order state belonging to first employee
        String employee2Token = jwtUtil.generateToken(employee2.getEmail());

        mockMvc.perform(put("/api/orders/{orderId}/status", orderId)
                .header("Authorization", "Bearer " + employee2Token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                            "IN_PROGRESS"
                         """
                        ))
                .andExpect(status().isForbidden());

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
