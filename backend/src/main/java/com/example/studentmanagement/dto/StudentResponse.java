package com.example.studentmanagement.dto;

import java.time.Instant;
import java.time.LocalDate;

public record StudentResponse(
        Long id,
        String registrationNumber,
        String firstName,
        String lastName,
        String email,
        String phoneNumber,
        LocalDate dateOfBirth,
        String gender,
        String address,
        String course,
        LocalDate enrollmentDate,
        Instant createdAt,
        Instant updatedAt) {
}
