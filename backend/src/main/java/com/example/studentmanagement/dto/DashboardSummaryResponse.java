package com.example.studentmanagement.dto;

import java.util.List;

public record DashboardSummaryResponse(
        long totalStudents,
        long totalCourses,
        List<CourseStatistic> courseStatistics,
        List<StudentResponse> recentStudents) {
}
