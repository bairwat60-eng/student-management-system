package com.example.studentmanagement.repository;

import com.example.studentmanagement.entity.Student;
import org.springframework.data.jpa.domain.Specification;

public final class StudentSpecifications {
    private StudentSpecifications() { }

    public static Specification<Student> containsQuery(String query) {
        return (root, criteriaQuery, builder) -> {
            if (query == null || query.isBlank()) return builder.conjunction();
            String pattern = "%" + query.trim().toLowerCase() + "%";
            return builder.or(
                    builder.like(builder.lower(root.get("firstName")), pattern),
                    builder.like(builder.lower(root.get("lastName")), pattern),
                    builder.like(builder.concat(builder.lower(root.get("firstName")), builder.concat(" ", builder.lower(root.get("lastName")))), pattern),
                    builder.like(builder.concat(builder.lower(root.get("lastName")), builder.concat(" ", builder.lower(root.get("firstName")))), pattern),
                    builder.like(builder.lower(root.get("email")), pattern),
                    builder.like(builder.lower(root.get("registrationNumber")), pattern),
                    builder.like(builder.lower(root.get("course")), pattern));
        };
    }
}
