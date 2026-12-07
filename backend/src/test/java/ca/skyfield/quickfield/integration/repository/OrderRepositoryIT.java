package ca.skyfield.quickfield.integration.repository;

import ca.skyfield.quickfield.model.Customer;
import ca.skyfield.quickfield.model.Employee;
import ca.skyfield.quickfield.model.Order;
import ca.skyfield.quickfield.model.enums.OrderState;
import ca.skyfield.quickfield.model.enums.Role;
import ca.skyfield.quickfield.repository.CustomerRepository;
import ca.skyfield.quickfield.repository.EmployeeRepository;
import ca.skyfield.quickfield.repository.OrderRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
@Testcontainers
@AutoConfigureTestDatabase(
        replace = AutoConfigureTestDatabase.Replace.NONE
)
public class OrderRepositoryIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres =
            new PostgreSQLContainer("postgres:17");

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void shouldFindOrderById() {

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Repair faucet")
                .description("Leaky faucet needs fix")
                .orderState(OrderState.NEW)
                .customer(customer)
                .build();
        Long id = orderRepository.saveAndFlush(order).getId();
        entityManager.clear();

        Order result = orderRepository.findById(id).orElseThrow();

        assertNotNull(id);
        assertEquals("Repair faucet", result.getTitle());
        assertEquals(OrderState.NEW, result.getOrderState());
        assertEquals(customer.getId(), result.getCustomer().getId());
        assertEquals(customer.getFirstName(), result.getCustomer().getFirstName());
    }

    @Test
    void shouldPersistAssignedEmployee() {

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Repair faucet")
                .description("Leaky faucet needs fix")
                .orderState(OrderState.NEW)
                .customer(customer)
                .build();
        Long orderId = orderRepository.saveAndFlush(order).getId();
        entityManager.clear();

        Employee employee = createEmployee();

        Order retrievedOrder = orderRepository.findById(orderId).orElseThrow();
        retrievedOrder.setAssignedEmployee(employee);
        orderRepository.saveAndFlush(retrievedOrder);
        entityManager.clear();

        Order result = orderRepository.findById(orderId).orElseThrow();

        assertEquals(employee.getId(), result.getAssignedEmployee().getId());
    }

    @Test
    void shouldFindAllOrdersWithPagination() {

        Customer customer = createCustomer();

        List<Order> orders = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            Order order = Order.builder()
                    .title("Repair " + i)
                    .description("Leaky faucet " + i)
                    .orderState(OrderState.NEW)
                    .customer(customer)
                    .build();

            orders.add(order);
        }
        orderRepository.saveAllAndFlush(orders);

        Pageable pageable = PageRequest.of(
                0, 5, Sort.by("title").ascending()
        );

        Page<Order> result = orderRepository.findAll(pageable);

        assertEquals(10, result.getTotalElements());
        assertEquals(5, result.getContent().size());
        assertEquals(2, result.getTotalPages());
        assertEquals("Repair 2", result.getContent().get(2).getTitle());
        assertEquals(OrderState.NEW, result.getContent().get(4).getOrderState());
        assertEquals(customer.getId(), result.getContent().get(3).getCustomer().getId());
        assertTrue(result.hasNext());
    }

    @Test
    void shouldFindOrdersByStateWithPagination() {

        Customer customer = createCustomer();

        List<Order> orders = new ArrayList<>();
        for (int i = 0; i < 20; i++) {
            Order order = Order.builder()
                    .title("Repair " + i)
                    .description("Leaky faucet " + i)
                    .orderState(
                            i < 10 ? OrderState.NEW : OrderState.ASSIGNED
                    )
                    .customer(customer)
                    .build();

            orders.add(order);
        }
        orderRepository.saveAllAndFlush(orders);

        Pageable pageable = PageRequest.of(
                0, 5, Sort.by("title").ascending()
        );

        Page<Order> result = orderRepository.findByOrderState(OrderState.ASSIGNED, pageable);

        assertEquals(10, result.getTotalElements());
        assertEquals(5, result.getContent().size());
        assertEquals(2, result.getTotalPages());
        assertTrue(result.getContent().stream().allMatch(o -> o.getOrderState() == OrderState.ASSIGNED));
    }

    @Test
    void shouldUpdateOrder() {

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Repair faucet")
                .description("Leaky faucet needs fix")
                .orderState(OrderState.ASSIGNED)
                .customer(customer)
                .build();
        Order savedOrder = orderRepository.saveAndFlush(order);
        Long orderId = savedOrder.getId();
        entityManager.clear();

        Order orderToUpdate = orderRepository.findById(orderId).orElseThrow();
        orderToUpdate.setDescription("Faucet in bathroom");
        orderRepository.saveAndFlush(orderToUpdate);
        entityManager.clear();

        Order updatedOrder = orderRepository.findById(orderId).orElseThrow();

        assertEquals(order.getId(), updatedOrder.getId());
        assertEquals("Repair faucet", updatedOrder.getTitle());
        assertNotEquals("Leaky faucet needs fix", updatedOrder.getDescription());
        assertEquals("Faucet in bathroom", updatedOrder.getDescription());
        assertEquals(OrderState.ASSIGNED, updatedOrder.getOrderState());
    }

    @Test
    void shouldFindOrdersAssignedToEmployeeWithPagination() {

        Customer customer = createCustomer();
        Employee employee = createEmployee();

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

        Pageable pageable = PageRequest.of(
                0, 5, Sort.by("title").ascending()
        );

        Page<Order> result =
                orderRepository.findByAssignedEmployeeId(employee.getId(), pageable);

        assertEquals(employee.getId(), result.getContent().get(4).getAssignedEmployee().getId());
        assertEquals(10, result.getTotalElements());
        assertEquals(5, result.getContent().size());
        assertEquals(2, result.getTotalPages());
        assertEquals("Emp", result.getContent().get(1).getAssignedEmployee().getFirstName());
        assertEquals("emp@test.ca", result.getContent().get(4).getAssignedEmployee().getEmail());
    }

    @Test
    void shouldReturnEmptyWhenOrderNotFound() {

        Optional<Order> order = orderRepository.findById(1L);

        assertEquals(Optional.empty(), order);

    }

    @Test
    void shouldDeleteOrder() {

        Customer customer = createCustomer();

        Order order = Order.builder()
                .title("Repair faucet")
                .description("Leaky faucet needs fix")
                .orderState(OrderState.ASSIGNED)
                .customer(customer)
                .build();
        orderRepository.saveAndFlush(order);

        orderRepository.delete(order);

        Optional<Order> deletedOrder = orderRepository.findById(order.getId());

        assertEquals(Optional.empty(), deletedOrder);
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

    private Employee createEmployee() {
        Employee employee = Employee.builder()
                .firstName("Emp")
                .lastName("Lee")
                .phone("555-111-0000")
                .email("emp@test.ca")
                .password("12345")
                .role(Role.EMPLOYEE)
                .build();

        return employeeRepository.saveAndFlush(employee);
    }

}
