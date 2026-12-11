package ca.skyfield.quickfield.integration.service;

import ca.skyfield.quickfield.dto.customer.CustomerRequest;
import ca.skyfield.quickfield.dto.order.CreateOrderRequest;
import ca.skyfield.quickfield.dto.order.OrderResponse;
import ca.skyfield.quickfield.model.Customer;
import ca.skyfield.quickfield.model.Employee;
import ca.skyfield.quickfield.model.Order;
import ca.skyfield.quickfield.model.enums.OrderState;
import ca.skyfield.quickfield.model.enums.Role;
import ca.skyfield.quickfield.repository.CustomerRepository;
import ca.skyfield.quickfield.repository.EmployeeRepository;
import ca.skyfield.quickfield.repository.OrderRepository;
import ca.skyfield.quickfield.service.OrderService;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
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
public class OrderServiceIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres =
            new PostgreSQLContainer("postgres:17");

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void shouldCreateOrderWithNewCustomer() {

        CreateOrderRequest request = createOrderRequest();

        long initialCustomerCount = customerRepository.count();
        long initialOrderCount = orderRepository.count();

        OrderResponse response = orderService.createOrder(request);

        entityManager.flush();
        entityManager.clear();

        assertEquals(
                initialCustomerCount + 1,
                customerRepository.count()
        );
        assertEquals(
                initialOrderCount + 1,
                orderRepository.count()
        );

        Customer customer = customerRepository
                    .findByEmail(request.customer().email())
                    .orElseThrow();

        Order order = orderRepository
                .findById(response.id())
                .orElseThrow();

        assertNotNull(response.customerId());
        assertEquals(customer.getId(), response.customerId());
        assertEquals(customer.getId(), order.getCustomer().getId());
        assertEquals(OrderState.NEW, order.getOrderState());
    }

    @Test
    void shouldCreateOrderWithExistingCustomer() {

        Customer customer = Customer.builder()
                .firstName("Cust")
                .lastName("Last")
                .phone("555-111-1111")
                .address("123 Street Ave")
                .email("cust@test.ca")
                .build();
        customerRepository.saveAndFlush(customer);

        long initialCustomerCount = customerRepository.count();
        long initialOrderCount = orderRepository.count();

        CreateOrderRequest request = createOrderRequest();

        OrderResponse response = orderService.createOrder(request);
        entityManager.flush();
        entityManager.clear();

        Customer retrievedCustomer =
                customerRepository.findById(customer.getId()).orElseThrow();

        Order retrievedOrder =
                orderRepository.findById(response.id()).orElseThrow();

        assertEquals(retrievedCustomer.getId(), response.customerId());
        assertEquals(initialCustomerCount, customerRepository.count());
        assertEquals(initialOrderCount + 1, orderRepository.count());
        assertEquals(retrievedCustomer.getId(), retrievedOrder.getCustomer().getId());
    }

    @Test
    void shouldAssignEmployeeToOrder() {

        CreateOrderRequest request = createOrderRequest();

        OrderResponse createdOrder =
                orderService.createOrder(request);

        Long orderId =
                createdOrder.id();

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .email("test@test.ca")
                .phone("566-344-1233")
                .password("123456")
                .role(Role.EMPLOYEE)
                .build();

        Long employeeId =
                employeeRepository.saveAndFlush(employee).getId();

        OrderResponse response =
                orderService.assignOrder(orderId, employeeId);

        Order order =
                orderRepository.findById(orderId).orElseThrow();

        assertEquals(employeeId, response.employeeId());
        assertEquals(createdOrder.customerId(), response.customerId());
        assertEquals(order.getCustomer().getId(), response.customerId());
        assertEquals(OrderState.ASSIGNED, order.getOrderState());
    }

    @Test
    void shouldGetOrdersAssignedToEmployee() {

        Employee employee = Employee.builder()
                .firstName("Test")
                .lastName("Employee")
                .email("test@test.ca")
                .phone("566-344-1233")
                .password("123456")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(employee);

        Customer customer = Customer.builder()
                .firstName("Cust")
                .lastName("Last")
                .phone("555-111-0000")
                .address("123 Street Ave")
                .email("email@test.ca")
                .build();
        customerRepository.saveAndFlush(customer);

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

        // Add other employee and other order to be excluded from results
        Employee otherEmployee = Employee.builder()
                .firstName("Test")
                .lastName("Employee 2")
                .email("test2@test.ca")
                .phone("566-344-1111")
                .password("123456")
                .role(Role.EMPLOYEE)
                .build();
        employeeRepository.saveAndFlush(otherEmployee);

        Order otherOther = Order.builder()
                .title("Repair")
                .description("Leaky faucet")
                .orderState(OrderState.ASSIGNED)
                .customer(customer)
                .assignedEmployee(otherEmployee)
                .build();
        orderRepository.saveAndFlush(otherOther);

        Pageable pageable = PageRequest.of(
                0, 5, Sort.by("title").ascending()
        );

        Page<OrderResponse> orderPage =
                orderService.getOrdersForEmployee("test@test.ca", pageable);

        assertEquals(10, orderPage.getTotalElements());
        assertEquals(5, orderPage.getContent().size());
        assertEquals(2, orderPage.getTotalPages());
        assertEquals(0, orderPage.getNumber());
        assertTrue(orderPage.hasNext());
        assertEquals(employee.getId(), orderPage.getContent().get(0).employeeId());
        assertEquals("Repair 4", orderPage.getContent().get(4).title());
    }

    private CreateOrderRequest createOrderRequest() {
        CustomerRequest customer =
                new CustomerRequest(
                        "Cust",
                        "Last",
                        "555-111-1111",
                        "123 Street Ave",
                        "cust@test.ca"
                );

        return new CreateOrderRequest(
                "Request",
                "desc",
                customer
        );
    }
}
