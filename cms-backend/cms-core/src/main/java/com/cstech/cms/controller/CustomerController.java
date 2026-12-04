package com.cstech.cms.controller;

import com.cstech.cms.dto.customer.CustomerCreate;
import com.cstech.cms.dto.customer.CustomerUpdate;
import com.cstech.cms.request.CustomerFilterRequest;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.dto.customer.CustomerResponse;
import com.cstech.cms.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@Tag(name = "Customer Management", description = "Endpoints for creating, retrieving, updating and deleting customer information")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService=customerService;
    }

    @Operation(
            summary = "Register a new customer",
            description = "Creates a new customer profile and returns the saved details."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "201",
                    description = "Customer created successfully",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid input or validation failed",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409",
                    description = "Customer with this email already exists",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class)))
    })
    @PostMapping
    public ResponseEntity<ApiResponse<CustomerResponse>> createCustomer(@Valid @RequestBody CustomerCreate customerCreate) {
        CustomerResponse createdCustomer=customerService.createCustomer(customerCreate);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.<CustomerResponse>builder()
                .status(Boolean.TRUE)
                .data(createdCustomer)
                .message(List.of(new ResponseMessage("Customer created successfully")))
                .build());
    }

    @Operation(
            summary = "Get all active customers",
            description = "Retrieves a list of all customers with ACTIVE status."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Successfully retrieved list of customers",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class)))
    })
    @GetMapping
    public ResponseEntity<ApiResponse<List<CustomerResponse>>> getAllCustomers() {
        List<CustomerResponse> customers=customerService.getAllCustomers();
        return ResponseEntity.ok(ApiResponse.<List<CustomerResponse>>builder()
                .status(Boolean.TRUE)
                .data(customers)
                .message(List.of(new ResponseMessage("Customers retrieved successfully")))
                .build());


    }

    @Operation(summary = "Get customer by ID", description = "Retrieves a single active customer profile using their unique identifier.")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Customer found and retrieved",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Active customer not found",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class)))
    })
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CustomerResponse>> getCustomerById(@PathVariable Long id) {
        CustomerResponse customer=customerService.getCustomerById(id);
        return ResponseEntity.ok(ApiResponse.<CustomerResponse>builder()
                .status(Boolean.TRUE)
                .data(customer)
                .message(List.of(new ResponseMessage("Customer retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Update customer details",
            description = "Updates an existing customer's profile information."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Customer updated successfully",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid input or validation failed",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Customer not found",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409",
                    description = "Email update conflicts with existing customer",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class)))
    })
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CustomerResponse>> updateCustomer(@PathVariable Long id, @Valid @RequestBody CustomerUpdate customerUpdate) {
        CustomerResponse updatedCustomer=customerService.updateCustomer(id, customerUpdate);
        return ResponseEntity.ok(ApiResponse.<CustomerResponse>builder()
                .status(Boolean.TRUE)
                .data(updatedCustomer)
                .message(List.of(new ResponseMessage("Customer updated successfully")))
                .build());
    }

    @Operation(
            summary = "Soft-delete customer",
            description = "Marks a customer as INACTIVE instead of removing them from the database."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Customer deactivated successfully",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "Customer not found",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class)))
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCustomer(@PathVariable Long id) {
        customerService.deleteCustomer(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .status(true)
                .data(null)
                .message(List.of(new ResponseMessage("Customer deleted successfully")))
                .build());
    }

    @Operation(
            summary = "Search customers with filters",
            description = "Search for customers based on various criteria like name, email, phone, and status."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Customers fetched successfully",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error",
                    content = @Content(
                            schema = @Schema(implementation = ApiResponse.class)))
    })
    @PostMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<CustomerResponse>>> searchCustomers(
            @RequestBody @Valid CustomerFilterRequest request) {

        PageResponse<CustomerResponse> response =
                customerService.searchCustomers(request);

        return ResponseEntity.ok(
                ApiResponse.<PageResponse<CustomerResponse>>builder()
                        .status(true)
                        .message(List.of(new ResponseMessage("Customers fetched successfully")))
                        .data(response)
                        .build()
        );
    }
}
