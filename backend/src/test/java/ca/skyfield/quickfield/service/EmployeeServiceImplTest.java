package ca.skyfield.quickfield.service;

import ca.skyfield.quickfield.dto.employee.CreateEmployeeRequest;
import ca.skyfield.quickfield.dto.employee.EmployeeResponse;
import ca.skyfield.quickfield.dto.employee.UpdateEmployeeRequest;
import ca.skyfield.quickfield.model.Employee;
import ca.skyfield.quickfield.model.enums.Role;
import ca.skyfield.quickfield.repository.EmployeeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class EmployeeServiceImplTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private EmployeeServiceImpl employeeService;

    @Captor
    private ArgumentCaptor<Employee> employeeCaptor;

    @Mock
    private PasswordEncoder encoder;

    @Test
    void shouldReturnEmployeeWhenIdExists() {

        Employee employee = Employee.builder()
                .id(1L)
                .firstName("Test")
                .lastName("Employee")
                .email("test@test.ca")
                .phone("566-344-1233")
                .role(Role.EMPLOYEE)
                .build();

        when(employeeRepository.findById(1L))
                .thenReturn(Optional.of(employee));

        EmployeeResponse result =
                employeeService.getEmployeeById(1L);

        assertEquals(1L, result.id());
        assertEquals("Test", result.firstName());
        assertEquals("Employee", result.lastName());
    }

    @Test
    void shouldCreateEmployee() {

        CreateEmployeeRequest request =
                new CreateEmployeeRequest(
                        "Test",
                        "Employee",
                        "111-111-1111",
                        "test@test.ca",
                        "12345"
                );

        when(encoder.encode(request.password()))
                .thenReturn("encodedPassword");

        when(employeeRepository.save(Mockito.any(Employee.class)))
                .thenAnswer(invocation -> {
                    Employee employee = invocation.getArgument(0);
                    employee.setId(1L);
                    return employee;
                });

        employeeService.createEmployee(request);

        verify(employeeRepository)
                .save(employeeCaptor.capture());

        Employee savedEmployee = employeeCaptor.getValue();

        assertEquals(1L, savedEmployee.getId());
        assertEquals("Test", savedEmployee.getFirstName());
    }

    @Test
    void shouldCreateEmployeeWithDefaultRole() {

        CreateEmployeeRequest request =
                new CreateEmployeeRequest(
                        "Test",
                        "Employee",
                        "111-111-1111",
                        "test@test.ca",
                        "12345"
                );

        when(encoder.encode(request.password()))
                .thenReturn("encodedPassword");

        when(employeeRepository.save(Mockito.any(Employee.class)))
                .thenAnswer(invocation -> {
                    Employee employee = invocation.getArgument(0);
                    employee.setId(1L);
                    return employee;
                });

        employeeService.createEmployee(request);

        verify(employeeRepository)
                .save(employeeCaptor.capture());

        Employee savedEmployee = employeeCaptor.getValue();

        assertEquals(Role.EMPLOYEE, savedEmployee.getRole());
        assertEquals("Test", savedEmployee.getFirstName());
    }

    @Test
    void shouldUpdateEmployee() {

        Employee employee = Employee.builder()
                .id(1L)
                .firstName("Test")
                .lastName("Employee")
                .email("test@test.ca")
                .phone("566-344-1233")
                .role(Role.EMPLOYEE)
                .build();

        UpdateEmployeeRequest updatedEmployee =
                new UpdateEmployeeRequest(
                        "Updated",
                        null,
                        null,
                        null,
                        null
                );

        when(employeeRepository.findById(1L))
                .thenReturn(Optional.of(employee));

        when(employeeRepository.save(Mockito.any(Employee.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        EmployeeResponse result =
                employeeService.updateEmployee(1L, updatedEmployee);

        verify(employeeRepository)
                .save(employee);

        assertEquals("Updated", result.firstName());
        assertEquals("Employee", result.lastName());
        assertEquals("test@test.ca", result.email());
        assertEquals("566-344-1233", result.phone());
        assertEquals(Role.EMPLOYEE, result.role());

    }

    @Test
    void shouldDeleteEmployee() {

        when(employeeRepository.existsById(1L))
                .thenReturn(true);

        employeeService.deleteEmployee(1L);

        verify(employeeRepository, times(1)).deleteById(1L);

    }

    @Test
    void shouldThrowExceptionWhenEmployeeDoesNotExist() {

        when(employeeRepository.findById(192L))
                .thenReturn(Optional.empty());

        assertThrows(
                RuntimeException.class,
                () -> employeeService.getEmployeeById(192L)
        );
    }

}
