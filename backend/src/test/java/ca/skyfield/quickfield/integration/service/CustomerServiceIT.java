package ca.skyfield.quickfield.integration.service;

import ca.skyfield.quickfield.dto.customer.CustomerResponse;
import ca.skyfield.quickfield.dto.customer.UpdateCustomerRequest;
import ca.skyfield.quickfield.model.Customer;
import ca.skyfield.quickfield.repository.CustomerRepository;
import ca.skyfield.quickfield.service.CustomerService;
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
public class CustomerServiceIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres =
            new PostgreSQLContainer("postgres:17");

    @Autowired
    private CustomerService customerService;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void shouldGetAllCustomersWithPagination() {

        List<Customer> customers = new ArrayList<>();
        for(int i = 0; i < 10; i++){
            Customer customer = Customer.builder()
                    .firstName("Cust" + i)
                    .lastName("Last" + i)
                    .phone("555-111-" + String.format("%04d", i))
                    .address("123 Street Ave")
                    .email("email" + i + "@test.ca")
                    .build();
            customers.add(customer);
        }
        customerRepository.saveAllAndFlush(customers);
        entityManager.clear();

        Pageable pageable = PageRequest.of(
                0, 5, Sort.by("firstName").ascending()
        );

        Page<CustomerResponse> result =
                customerService.getAllCustomers(pageable);

        assertEquals(10, result.getTotalElements());
        assertEquals(5, result.getContent().size());
        assertEquals(2, result.getTotalPages());
        assertEquals("Cust1", result.getContent().get(1).firstName());
    }

    @Test
    void shouldGetCustomerById() {

        Customer customer = Customer.builder()
                .firstName("Cust")
                .lastName("Last")
                .phone("555-111-1111")
                .address("123 Street Ave")
                .email("email@test.ca")
                .build();
        Long customerId = customerRepository.saveAndFlush(customer).getId();
        entityManager.clear();

        CustomerResponse result =
                customerService.getCustomerById(customerId);

        assertNotNull(result);
        assertEquals(customerId, result.id());
        assertEquals("email@test.ca", result.email());
    }

    @Test
    void shouldUpdateCustomer() {

        Customer customer = Customer.builder()
                .firstName("Cust")
                .lastName("Last")
                .phone("555-111-1111")
                .address("123 Street Ave")
                .email("email@test.ca")
                .build();
        Long id = customerRepository.saveAndFlush(customer).getId();
        entityManager.clear();

        UpdateCustomerRequest request =
                new UpdateCustomerRequest(
                        "Update",
                        null,
                        null,
                        null,
                        null
                );

        CustomerResponse response =
                customerService.updateCustomer(id, request);

        entityManager.flush();
        entityManager.clear();

        Customer updatedCustomer =
                customerRepository.findById(id).orElseThrow();

        assertEquals("Update", response.firstName());
        assertEquals("Update", updatedCustomer.getFirstName());
        assertEquals("Last", updatedCustomer.getLastName());
        assertEquals("555-111-1111", updatedCustomer.getPhone());
        assertEquals("123 Street Ave", updatedCustomer.getAddress());
        assertEquals("email@test.ca", updatedCustomer.getEmail());
    }

}
