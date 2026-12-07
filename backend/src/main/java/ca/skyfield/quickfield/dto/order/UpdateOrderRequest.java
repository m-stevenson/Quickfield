package ca.skyfield.quickfield.dto.order;

import ca.skyfield.quickfield.model.enums.OrderState;
import jakarta.validation.constraints.Pattern;

import java.util.List;

public record UpdateOrderRequest(
        @Pattern(regexp = ".*\\S.*", message = "Title cannot be blank")
        String title,
        @Pattern(regexp = ".*\\S.*", message = "Description cannot be blank")
        String description,
        OrderState orderState,
        List<Long> employeeIds
) {
}
