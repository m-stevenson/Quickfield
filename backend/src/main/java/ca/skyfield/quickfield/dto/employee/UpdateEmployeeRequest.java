package ca.skyfield.quickfield.dto.employee;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.util.List;

public record UpdateEmployeeRequest(
        @Pattern(regexp = ".*\\S.*", message = "First name cannot be blank")
        String firstName,
        @Pattern(regexp = ".*\\S.*", message = "Last name cannot be blank")
        String lastName,
        @Pattern(regexp = ".*\\S.*", message = "Phone number cannot be blank")
        String phone,
        @Email(message = "Invalid email format")
        @Pattern(regexp = ".*\\S.*", message = "Email cannot be blank")
        String email,
        List<@NotNull Long> orderIds
) {
}
