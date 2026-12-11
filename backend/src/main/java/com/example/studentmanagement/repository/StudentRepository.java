package com.example.studentmanagement.repository;

import com.example.studentmanagement.entity.Student;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

public interface StudentRepository extends JpaRepository<Student, Long>, JpaSpecificationExecutor<Student> {
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
    Optional<Student> findByEmailIgnoreCase(String email);

    List<Student> findAllByOrderByCreatedAtDesc(Pageable pageable);

    @Query("select count(distinct lower(s.course)) from Student s")
    long countDistinctCourses();

    @Query("select s.course as course, count(s) as studentCount from Student s group by s.course order by count(s) desc")
    List<CourseCount> getCourseCounts();

    interface CourseCount {
        String getCourse();
        Long getStudentCount();
    }
}
