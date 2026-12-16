package ca.skyfield.quickfield.service;

import ca.skyfield.quickfield.dto.customer.CustomerResponse;
import ca.skyfield.quickfield.dto.order.CreateOrderRequest;
import ca.skyfield.quickfield.dto.order.UpdateOrderRequest;
import ca.skyfield.quickfield.dto.order.OrderResponse;
import ca.skyfield.quickfield.model.Customer;
import ca.skyfield.quickfield.model.Employee;
import ca.skyfield.quickfield.model.Order;
import ca.skyfield.quickfield.model.enums.OrderState;
import ca.skyfield.quickfield.model.enums.Role;
import ca.skyfield.quickfield.repository.CustomerRepository;
import ca.skyfield.quickfield.repository.EmployeeRepository;
import ca.skyfield.quickfield.repository.OrderRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@RequiredArgsConstructor
@Service
@Slf4j
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final EmployeeRepository employeeRepository;

    private final CustomerServiceImpl customerService;

    @Override
    public OrderResponse createOrder(CreateOrderRequest orderRequest) {
        log.debug("Creating new order {}", orderRequest);

        Customer customer = customerRepository
                .findByEmail(orderRequest.customer().email())
                .orElseGet(() -> {
                    Customer newCustomer = Customer.builder()
                            .firstName(orderRequest.customer().firstName())
                            .lastName(orderRequest.customer().lastName())
                            .phone(orderRequest.customer().phone())
                            .address(orderRequest.customer().address())
                            .email(orderRequest.customer().email())
                            .build();

                    return customerRepository.save(newCustomer);
                });

        Order order = Order.builder()
                .title(orderRequest.title())
                .description(orderRequest.description())
                .orderState(OrderState.NEW) // Default order state
                .customer(customer)
                .build();

        Order savedOrder = orderRepository.save(order);

        return mapToOrderResponse(savedOrder);
    }

    @Override
    public Page<OrderResponse> getAllOrders(Pageable pageable, OrderState state) {

        Page<Order> orders;

        if (state != null) {
            log.info("Retrieving page {} of orders with state {}", pageable.getPageNumber(), state.name());

            orders = orderRepository.findByOrderState(state, pageable);
        } else {
            log.info("Retrieving page {} of orders", pageable.getPageNumber());

            orders = orderRepository.findAll(pageable);
        }

        return orders.map(this::mapToOrderResponse);
    }

    @Override
    public OrderResponse updateOrder(Long orderId, UpdateOrderRequest orderRequest) {
        log.debug("Updating order with id {}", orderId);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));

        if (orderRequest.title() != null) {
            order.setTitle(orderRequest.title());
        }
        if (orderRequest.description() != null) {
            order.setDescription(orderRequest.description());
        }

        Order updatedOrder = orderRepository.save(order);

        return mapToOrderResponse(updatedOrder);
    }

    @Override
    public OrderResponse updateOrderState(
            Long orderId,
            OrderState orderState,
            String email
    ) {
        log.debug("Updating order with id {}", orderId);

        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));

        boolean isManagerOrAdmin =
                employee.getRole() == Role.MANAGER ||
                employee.getRole() == Role.ADMIN;

        boolean isAssignedEmployee =
                order.getAssignedEmployee() != null &&
                order.getAssignedEmployee().getId().equals(employee.getId());

        if(!isManagerOrAdmin && !isAssignedEmployee) {
            throw new AccessDeniedException(
                    "You are not authorized to update this order state"
            );
        }

        OrderState currentState = order.getOrderState();
        if (!currentState.canTransitionTo(orderState)) {
            throw new IllegalStateException(
                    String.format("Invalid transition from %s to %s", currentState, orderState)
            );
        }

        order.setOrderState(orderState);

        Order savedOrder = orderRepository.save(order);

        return mapToOrderResponse(savedOrder);
    }

    @Override
    public OrderResponse assignOrder(Long orderId, Long employeeId) {
        log.info("Assigning order {} to employee with id {}", orderId, employeeId);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));

        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

        if (employee.getOrders().contains(order)) {
            throw new IllegalStateException("Employee already has order with id " + orderId);
        }

        order.setOrderState(OrderState.ASSIGNED);
        order.setAssignedEmployee(employee);
        employee.getOrders().add(order);

        employeeRepository.save(employee);

        Order savedOrder = orderRepository.save(order);

        return mapToOrderResponse(savedOrder);
    }

    @Override
    public Page<OrderResponse> getOrdersForEmployee(String email, Pageable pageable) {
        log.info("Getting page {} of orders assigned to employee with email {}", pageable.getPageNumber(), email);

        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

        return orderRepository
                .findByAssignedEmployeeId(employee.getId(), pageable)
                .map(this::mapToOrderResponse);
    }

    @Override
    public CustomerResponse getOrderCustomer(Long orderId, String email) {
        log.info("Getting customer for order with id {}", orderId);

        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));

        Employee assignedEmployee = order.getAssignedEmployee();

        if (assignedEmployee == null || !Objects.equals(
                assignedEmployee.getId(),
                employee.getId()
        )) {
            throw new EntityNotFoundException("Order not found");
        }

        Customer customer = order.getCustomer();

        return customerService.mapToCustomerResponse(customer);

    }

    @Override
    public void cancelOrder(Long orderId) {
        log.debug("Deleting order with id {}", orderId);

        if (!orderRepository.existsById(orderId)) {
            throw new EntityNotFoundException("Order not found");
        }

        Order order =
                orderRepository.findById(orderId).orElseThrow();

        order.setOrderState(OrderState.CANCELLED);

        orderRepository.save(order);
    }

    private OrderResponse mapToOrderResponse(Order order){

        Long employeeId = order.getAssignedEmployee() == null
                ? null
                : order.getAssignedEmployee().getId();


        return new OrderResponse(
                order.getId(),
                order.getTitle(),
                order.getDescription(),
                order.getOrderState(),
                order.getCustomer().getId(),
                employeeId
        );
    }
}
