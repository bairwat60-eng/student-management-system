package com.example.studentmanagement;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import com.example.studentmanagement.repository.StudentRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentApiIntegrationTest {
    @Autowired private MockMvc mvc;
    @Autowired private StudentRepository repository;
    @Autowired private ObjectMapper objectMapper;

    @BeforeEach
    void clearStudents() { repository.deleteAll(); }

    @Test
    void supportsStudentCrudAndDashboardSummary() throws Exception {
        MvcResult createdResult = mvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON).content(studentJson("asha@example.com", "Computer Science")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.registrationNumber").isNotEmpty())
                .andReturn();
        JsonNode created = objectMapper.readTree(createdResult.getResponse().getContentAsString());
        long id = created.get("id").asLong();
        String registrationNumber = created.get("registrationNumber").asText();
        MvcResult secondCreated = mvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON).content(studentJson("second@example.com", "Biology")))
                .andExpect(status().isCreated()).andReturn();
        assertNotEquals(registrationNumber,
                objectMapper.readTree(secondCreated.getResponse().getContentAsString()).get("registrationNumber").asText());

        mvc.perform(get("/api/students").param("search", "asha@example.com").param("page", "0").param("size", "5"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(1));
        mvc.perform(get("/api/students/{id}", id)).andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("asha@example.com"));

        mvc.perform(put("/api/students/{id}", id).contentType(MediaType.APPLICATION_JSON)
                        .content(studentJson("asha@example.com", "Mathematics")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.course").value("Mathematics"));
        mvc.perform(patch("/api/students/{id}", id).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phoneNumber\":null,\"course\":\"Physics\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.phoneNumber").isEmpty())
                .andExpect(jsonPath("$.course").value("Physics"));
        mvc.perform(get("/api/dashboard/summary")).andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents").value(2)).andExpect(jsonPath("$.totalCourses").value(2))
                .andExpect(jsonPath("$.recentStudents[0].course").value("Biology"));
        mvc.perform(delete("/api/students/{id}", id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/students/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void rejectsInvalidAndDuplicateStudentsWithStructuredErrors() throws Exception {
        mvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"\",\"email\":\"bad\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.firstName").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists());
        mvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON)
                        .content(studentJson("duplicate@example.com", "Biology")))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON)
                        .content(studentJson("duplicate@example.com", "Chemistry")))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.status").value(409));
        mvc.perform(patch("/api/students/99999").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"course\":\"Art\"}"))
                .andExpect(status().isNotFound());
        long id = repository.findByEmailIgnoreCase("duplicate@example.com").orElseThrow().getId();
        mvc.perform(patch("/api/students/{id}", id).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"not-an-email\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.email").exists());
    }

    private String studentJson(String email, String course) throws Exception {
        return objectMapper.writeValueAsString(new StudentInput("Asha", "Patel", email, "+91 98765 43210",
                "2005-04-12", "Female", "Pune", course, "2025-08-01"));
    }

    private record StudentInput(String firstName, String lastName, String email, String phoneNumber,
                                String dateOfBirth, String gender, String address, String course, String enrollmentDate) { }
}
