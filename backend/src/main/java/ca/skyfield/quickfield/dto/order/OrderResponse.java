package ca.skyfield.quickfield.dto.order;

import ca.skyfield.quickfield.model.enums.OrderState;

public record OrderResponse(
        Long id,
        String title,
        String description,
        OrderState orderState,
        Long customerId,
        Long employeeId
) {
}
