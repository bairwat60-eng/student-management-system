package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.PageResponse;
import com.example.studentmanagement.dto.StudentRequest;
import com.example.studentmanagement.dto.StudentResponse;
import com.example.studentmanagement.entity.Student;
import com.example.studentmanagement.exception.DuplicateResourceException;
import com.example.studentmanagement.exception.FieldValidationException;
import com.example.studentmanagement.exception.ResourceNotFoundException;
import com.example.studentmanagement.mapper.StudentMapper;
import com.example.studentmanagement.repository.StudentRepository;
import com.example.studentmanagement.repository.StudentSpecifications;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.validation.Validator;
import java.time.Year;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class StudentServiceImpl implements StudentService {
    private static final Set<String> PATCH_FIELDS = Set.of("firstName", "lastName", "email", "phoneNumber",
            "dateOfBirth", "gender", "address", "course", "enrollmentDate");
    private static final Set<String> SORT_FIELDS = Set.of("id", "firstName", "lastName", "email", "course", "enrollmentDate", "createdAt");

    private final StudentRepository repository;
    private final StudentMapper mapper;
    private final Validator validator;
    private final ObjectMapper objectMapper;

    public StudentServiceImpl(StudentRepository repository, StudentMapper mapper, Validator validator, ObjectMapper objectMapper) {
        this.repository = repository;
        this.mapper = mapper;
        this.validator = validator;
        this.objectMapper = objectMapper;
    }

    @Override
    public PageResponse<StudentResponse> getStudents(int page, int size, String search, String sortBy, String direction) {
        if (page < 0 || size < 1 || size > 100) throw new IllegalArgumentException("Page must be non-negative and size must be between 1 and 100.");
        if (!SORT_FIELDS.contains(sortBy)) throw new IllegalArgumentException("Unsupported sort field.");
        Sort.Direction sortDirection;
        try { sortDirection = Sort.Direction.fromString(direction); }
        catch (IllegalArgumentException exception) { throw new IllegalArgumentException("Direction must be 'asc' or 'desc'."); }
        Specification<Student> specification = StudentSpecifications.containsQuery(search);
        Page<Student> result = repository.findAll(specification, PageRequest.of(page, size, Sort.by(sortDirection, sortBy)));
        return new PageResponse<>(result.getContent().stream().map(mapper::toResponse).toList(), result.getNumber(),
                result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Override
    public StudentResponse getStudent(Long id) { return mapper.toResponse(findStudent(id)); }

    @Override
    @Transactional
    public StudentResponse createStudent(StudentRequest request) {
        ensureEmailAvailable(request.email(), null);
        Student student = mapper.toEntity(request);
        try {
            repository.saveAndFlush(student);
            student.setRegistrationNumber("STU-" + Year.now() + "-" + String.format("%06d", student.getId()));
            return mapper.toResponse(repository.save(student));
        } catch (DataIntegrityViolationException exception) {
            throw new DuplicateResourceException("A student with this email or registration number already exists.");
        }
    }

    @Override
    @Transactional
    public StudentResponse updateStudent(Long id, StudentRequest request) {
        Student student = findStudent(id);
        ensureEmailAvailable(request.email(), id);
        mapper.updateEntity(student, request);
        try { return mapper.toResponse(repository.saveAndFlush(student)); }
        catch (DataIntegrityViolationException exception) {
            throw new DuplicateResourceException("A student with this email or registration number already exists.");
        }
    }

    @Override
    @Transactional
    public StudentResponse patchStudent(Long id, JsonNode patch) {
        if (patch == null || !patch.isObject() || patch.isEmpty()) throw new IllegalArgumentException("PATCH body must be a non-empty JSON object.");
        patch.fieldNames().forEachRemaining(field -> {
            if (!PATCH_FIELDS.contains(field)) throw new IllegalArgumentException("Unsupported student field: " + field);
        });
        Student student = findStudent(id);
        ObjectNode merged = objectMapper.valueToTree(new StudentRequest(student.getFirstName(), student.getLastName(),
                student.getEmail(), student.getPhoneNumber(), student.getDateOfBirth(), student.getGender(),
                student.getAddress(), student.getCourse(), student.getEnrollmentDate()));
        patch.fields().forEachRemaining(entry -> ((ObjectNode) merged).set(entry.getKey(), entry.getValue()));
        StudentRequest request;
        try { request = objectMapper.treeToValue(merged, StudentRequest.class); }
        catch (Exception exception) { throw new IllegalArgumentException("PATCH contains an invalid field value."); }
        var violations = validator.validate(request);
        if (!violations.isEmpty()) {
            Map<String, String> errors = new LinkedHashMap<>();
            violations.forEach(violation -> errors.putIfAbsent(violation.getPropertyPath().toString(), violation.getMessage()));
            throw new FieldValidationException(errors);
        }
        ensureEmailAvailable(request.email(), id);
        mapper.updateEntity(student, request);
        try { return mapper.toResponse(repository.saveAndFlush(student)); }
        catch (DataIntegrityViolationException exception) {
            throw new DuplicateResourceException("A student with this email or registration number already exists.");
        }
    }

    @Override
    @Transactional
    public void deleteStudent(Long id) { repository.delete(findStudent(id)); }

    private Student findStudent(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Student with ID " + id + " was not found."));
    }

    private void ensureEmailAvailable(String email, Long currentId) {
        boolean exists = currentId == null ? repository.existsByEmailIgnoreCase(email)
                : repository.existsByEmailIgnoreCaseAndIdNot(email, currentId);
        if (exists) throw new DuplicateResourceException("A student with this email already exists.");
    }
}
