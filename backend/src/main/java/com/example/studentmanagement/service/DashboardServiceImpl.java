package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.CourseStatistic;
import com.example.studentmanagement.dto.DashboardSummaryResponse;
import com.example.studentmanagement.mapper.StudentMapper;
import com.example.studentmanagement.repository.StudentRepository;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {
    private final StudentRepository repository;
    private final StudentMapper mapper;

    public DashboardServiceImpl(StudentRepository repository, StudentMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Override
    public DashboardSummaryResponse getSummary() {
        List<CourseStatistic> courses = repository.getCourseCounts().stream()
                .map(course -> new CourseStatistic(course.getCourse(), course.getStudentCount())).toList();
        var recent = repository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 5)).stream().map(mapper::toResponse).toList();
        return new DashboardSummaryResponse(repository.count(), repository.countDistinctCourses(), courses, recent);
    }
}
