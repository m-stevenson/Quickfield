package ca.skyfield.quickfield.integration.service;

import ca.skyfield.quickfield.dto.employee.CreateEmployeeRequest;
import ca.skyfield.quickfield.dto.employee.EmployeeResponse;
import ca.skyfield.quickfield.dto.employee.UpdateEmployeeRequest;
import ca.skyfield.quickfield.model.Customer;
import ca.skyfield.quickfield.model.Employee;
import ca.skyfield.quickfield.model.Order;
import ca.skyfield.quickfield.model.enums.OrderState;
import ca.skyfield.quickfield.model.enums.Role;
import ca.skyfield.quickfield.repository.CustomerRepository;
import ca.skyfield.quickfield.repository.EmployeeRepository;
import ca.skyfield.quickfield.repository.OrderRepository;
import ca.skyfield.quickfield.service.EmployeeService;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.transaction.annotation.Transactional;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Testcontainers
@Transactional
public class EmployeeServiceIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres =
            new PostgreSQLContainer("postgres:17");

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void shouldCreateEmployee() {

        CreateEmployeeRequest request = createEmployeeRequest();

        Long employeeId =
                employeeService.createEmployee(request).id();

        Employee employee =
                employeeRepository.findById(employeeId).orElseThrow();

        assertEquals(employeeId, employee.getId());
        assertEquals("John", employee.getFirstName());
    }

    @Test
    void shouldUpdateEmployee() {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee 2")
                .email("test2@test.ca")
                .phone("566-344-1111")
                .password("123456")
                .role(Role.EMPLOYEE)
                .build();

        Long employeeId =
                employeeRepository.saveAndFlush(employee).getId();

        UpdateEmployeeRequest request =
                new UpdateEmployeeRequest(
                        null,
                        "NewLast",
                        null,
                        null,
                        null
                );

        EmployeeResponse updatedEmployee =
                employeeService.updateEmployee(employeeId, request);

        assertEquals(employeeId, updatedEmployee.id());
        assertEquals("Test", updatedEmployee.firstName());
        assertEquals("NewLast", updatedEmployee.lastName());
        assertEquals("test2@test.ca", updatedEmployee.email());
        assertEquals(Role.EMPLOYEE, updatedEmployee.role());
    }

    @Test
    void shouldUpdateEmployeeRole() {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee 2")
                .email("test2@test.ca")
                .phone("566-344-1111")
                .password("123456")
                .role(Role.EMPLOYEE)
                .build();

        Long employeeId =
                employeeRepository.saveAndFlush(employee).getId();

        Long updatedEmployeeId =
                employeeService.updateEmployeeRole(employeeId, Role.MANAGER);

        Employee updatedEmployee =
                employeeRepository.findById(updatedEmployeeId).orElseThrow();

        assertEquals(updatedEmployee.getId(), employeeId);
        assertEquals(Role.MANAGER, updatedEmployee.getRole());
        assertEquals("test2@test.ca", updatedEmployee.getEmail());
    }

    @Test
    void shouldRejectDuplicateEmail() {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .email("john@test.ca")
                .phone("566-344-1111")
                .password("123456")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        CreateEmployeeRequest request = createEmployeeRequest();

        assertThrows(
                IllegalStateException.class,
                () -> employeeService.createEmployee(request)
        );
        assertEquals(1, employeeRepository.count());
    }

    @Test
    void shouldGetAssignedOrders() {

        Customer customer = Customer.builder()
                .firstName("Customer")
                .lastName("Last")
                .phone("647-555-1111")
                .address("123 Street Ave")
                .email("cust@test.ca")
                .build();
        customerRepository.saveAndFlush(customer);

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .email("john@test.ca")
                .phone("566-344-1111")
                .password("123456")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        List<Order> orders = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            Order order = Order.builder()
                    .title("Repair " + i)
                    .description("Leaky faucet " + i)
                    .orderState(OrderState.NEW)
                    .customer(customer)
                    .assignedEmployee(employee)
                    .build();

            orders.add(order);
        }
        orderRepository.saveAllAndFlush(orders);
        entityManager.clear();

        // Add other employee with no orders to return an empty list
        Employee employeeWithoutOrders = Employee.builder()
                .firstName("Test 2")
                .lastName("Employee 2")
                .email("test2@test.ca")
                .phone("566-344-2222")
                .password("123456")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employeeWithoutOrders);

        List<EmployeeResponse> result =
                employeeService.getAllEmployeesWithOrders();

        EmployeeResponse employeeResponse = result.stream()
                .filter(e -> e.id().equals(employee.getId()))
                .findFirst()
                .orElseThrow();

        List<Long> expectedOrderIds = orders.stream()
                        .map(Order::getId)
                        .toList();

        EmployeeResponse otherResponse = result.stream()
                .filter(e -> e.id().equals(employeeWithoutOrders.getId()))
                .findFirst()
                .orElseThrow();

        assertEquals(10, employeeResponse.orderIds().size());
        assertTrue(employeeResponse.orderIds().containsAll(expectedOrderIds));
        assertTrue(otherResponse.orderIds().isEmpty());
    }

    private CreateEmployeeRequest createEmployeeRequest() {
        return new CreateEmployeeRequest(
                "John",
                "Smith",
                "647-555-1111",
                "john@test.ca",
                "12345"
        );
    }
}
