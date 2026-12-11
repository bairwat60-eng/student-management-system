package com.example.studentmanagement.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record StudentRequest(
        @NotBlank @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @NotBlank @Email @Size(max = 254) String email,
        @Pattern(regexp = "^$|^[+()0-9 .-]{7,30}$", message = "must be a valid phone number") @Size(max = 30) String phoneNumber,
        LocalDate dateOfBirth,
        @Size(max = 30) String gender,
        @Size(max = 500) String address,
        @NotBlank @Size(max = 150) String course,
        @NotNull LocalDate enrollmentDate) {
}
