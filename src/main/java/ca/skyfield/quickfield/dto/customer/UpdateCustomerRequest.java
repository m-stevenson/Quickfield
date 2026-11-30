package ca.skyfield.quickfield.dto.customer;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;

public record UpdateCustomerRequest(
        @Pattern(regexp = ".*\\S.*", message = "First name cannot be blank")
        String firstName,
        @Pattern(regexp = ".*\\S.*", message = "Last name cannot be blank")
        String lastName,
        @Pattern(regexp = ".*\\S.*", message = "Phone number cannot be blank")
        String phone,
        @Pattern(regexp = ".*\\S.*", message = "Address cannot be blank")
        String address,
        @Email(message = "Invalid email format")
        @Pattern(regexp = ".*\\S.*", message = "Email cannot be blank")
        String email
) {
}
