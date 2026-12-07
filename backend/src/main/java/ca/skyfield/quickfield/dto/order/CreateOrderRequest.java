package ca.skyfield.quickfield.dto.order;

import ca.skyfield.quickfield.dto.customer.CustomerRequest;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateOrderRequest(

        @Schema(
                description = "Short description of the required work",
                example = "Leaky faucet"
        )
        @NotBlank(message = "Order title is required")
        String title,

        @Schema(
                description = "Additional details about the required work",
                example = "Faucet is leaking water under the bathroom sink"
        )
        @NotBlank(message = "Order description is required")
        String description,

        @NotNull(message = "Customer information is required")
        CustomerRequest customer
) {
}
