package com.example.studentmanagement.mapper;

import com.example.studentmanagement.dto.StudentRequest;
import com.example.studentmanagement.dto.StudentResponse;
import com.example.studentmanagement.entity.Student;
import org.springframework.stereotype.Component;

@Component
public class StudentMapper {
    public Student toEntity(StudentRequest request) {
        Student student = new Student();
        updateEntity(student, request);
        return student;
    }

    public void updateEntity(Student student, StudentRequest request) {
        student.setFirstName(request.firstName().trim());
        student.setLastName(request.lastName().trim());
        student.setEmail(request.email().trim().toLowerCase());
        student.setPhoneNumber(trimToNull(request.phoneNumber()));
        student.setDateOfBirth(request.dateOfBirth());
        student.setGender(trimToNull(request.gender()));
        student.setAddress(trimToNull(request.address()));
        student.setCourse(request.course().trim());
        student.setEnrollmentDate(request.enrollmentDate());
    }

    public StudentResponse toResponse(Student student) {
        return new StudentResponse(student.getId(), student.getRegistrationNumber(), student.getFirstName(),
                student.getLastName(), student.getEmail(), student.getPhoneNumber(), student.getDateOfBirth(),
                student.getGender(), student.getAddress(), student.getCourse(), student.getEnrollmentDate(),
                student.getCreatedAt(), student.getUpdatedAt());
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
