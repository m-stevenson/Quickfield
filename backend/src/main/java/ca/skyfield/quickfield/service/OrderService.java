package ca.skyfield.quickfield.service;

import ca.skyfield.quickfield.dto.customer.CustomerResponse;
import ca.skyfield.quickfield.dto.order.CreateOrderRequest;
import ca.skyfield.quickfield.dto.order.UpdateOrderRequest;
import ca.skyfield.quickfield.dto.order.OrderResponse;
import ca.skyfield.quickfield.model.enums.OrderState;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface OrderService {

        OrderResponse createOrder(CreateOrderRequest orderRequest);

        Page<OrderResponse> getAllOrders(Pageable pageable, OrderState orderState);

        CustomerResponse getOrderCustomer(Long orderId, String email);

        OrderResponse updateOrder(Long orderId, UpdateOrderRequest updateOrderRequest);

        OrderResponse updateOrderState(Long orderId, OrderState orderState, String email);

        OrderResponse assignOrder(Long orderId, Long employeeId);

        Page<OrderResponse> getOrdersForEmployee(String email, Pageable pageable);

        void cancelOrder(Long orderId);

    }



