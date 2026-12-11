package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.PageResponse;
import com.example.studentmanagement.dto.StudentRequest;
import com.example.studentmanagement.dto.StudentResponse;
import com.fasterxml.jackson.databind.JsonNode;

public interface StudentService {
    PageResponse<StudentResponse> getStudents(int page, int size, String search, String sortBy, String direction);
    StudentResponse getStudent(Long id);
    StudentResponse createStudent(StudentRequest request);
    StudentResponse updateStudent(Long id, StudentRequest request);
    StudentResponse patchStudent(Long id, JsonNode patch);
    void deleteStudent(Long id);
}
