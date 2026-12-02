package com.uefs.tfs.avaliasystem.security;

import com.uefs.tfs.avaliasystem.TestConfig;
import com.uefs.tfs.avaliasystem.dto.ProblemRequest;
import com.uefs.tfs.avaliasystem.dto.RegisterUserRequest;
import com.uefs.tfs.avaliasystem.model.Problem;
import com.uefs.tfs.avaliasystem.model.Room;
import com.uefs.tfs.avaliasystem.model.User;
import com.uefs.tfs.avaliasystem.repository.ProblemRepository;
import com.uefs.tfs.avaliasystem.repository.RoomRepository;
import com.uefs.tfs.avaliasystem.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.UUID;

import static org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase.Replace;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@TestConfig
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = Replace.ANY)
@Transactional
@DisplayName("Validação de e-mail duplicado (409) e textos longos (400)")
class InputValidationAndConflictIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private RoomRepository roomRepository;
    @Autowired private ProblemRepository problemRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private User tutor;
    private Room room;
    private Problem problem;

    @BeforeEach
    void setUp() {
        tutor = new User();
        tutor.setName("Tutor Teste");
        tutor.setEmail("existente." + UUID.randomUUID() + "@uefs.br");
        tutor.setPassword(passwordEncoder.encode("SenhaForte123"));
        tutor.setTokenVersion(1);
        tutor = userRepository.save(tutor);

        room = new Room();
        room.setName("Sala Validacao");
        room.setAccessCode("VAL" + UUID.randomUUID().toString().substring(0, 3).toUpperCase());
        room.setInviteLink("app/join/" + room.getAccessCode());
        room.setTutor(tutor);
        room = roomRepository.save(room);

        problem = new Problem();
        problem.setTitle("Problema Existente");
        problem.setRoom(room);
        problem.setCreatedAt(Instant.now());
        problem.setSelfAssessmentReleased(false);
        problem.setOrderIndex(1);
        problem = problemRepository.save(problem);
    }

    @Test
    @DisplayName("POST /api/v1/auth/register com e-mail já existente retorna 409 Conflict com mensagem em português")
    void register_WithDuplicateEmail_Returns409Conflict() throws Exception {
        RegisterUserRequest request = new RegisterUserRequest("Outro Nome", tutor.getEmail(), "SenhaForte123");
        MockMultipartFile dataPart = new MockMultipartFile(
                "data", "", MediaType.APPLICATION_JSON_VALUE, objectMapper.writeValueAsBytes(request));

        mockMvc.perform(multipart("/api/v1/auth/register").file(dataPart))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Este e-mail já está cadastrado."));
    }

    @Test
    @DisplayName("POST /api/v1/auth/register com e-mail duplicado em maiúsculas também retorna 409 Conflict")
    void register_WithDuplicateEmailUpperCase_Returns409Conflict() throws Exception {
        RegisterUserRequest request = new RegisterUserRequest(
                "Outro Nome", tutor.getEmail().toUpperCase(), "SenhaForte123");
        MockMultipartFile dataPart = new MockMultipartFile(
                "data", "", MediaType.APPLICATION_JSON_VALUE, objectMapper.writeValueAsBytes(request));

        mockMvc.perform(multipart("/api/v1/auth/register").file(dataPart))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Este e-mail já está cadastrado."));
    }

    @Test
    @DisplayName("PUT /api/v1/users/me/profile com nome de 300 caracteres retorna 400 em vez de 500")
    void updateProfile_With300CharName_Returns400() throws Exception {
        String longName = "A".repeat(300);
        String payload = "{\"name\":\"" + longName + "\"}";
        MockMultipartFile dataPart = new MockMultipartFile(
                "data", "", MediaType.APPLICATION_JSON_VALUE, payload.getBytes(StandardCharsets.UTF_8));

        mockMvc.perform(multipart(HttpMethod.PUT, "/api/v1/users/me/profile")
                        .file(dataPart)
                        .with(jwt().jwt(j -> j.subject(tutor.getId().toString()))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").value("O nome deve ter no máximo 100 caracteres."));
    }

    @Test
    @DisplayName("POST /api/v1/disciplines/{id}/problems com título de 300 caracteres retorna 400 em vez de 500")
    void createProblem_With300CharTitle_Returns400() throws Exception {
        ProblemRequest request = new ProblemRequest("P".repeat(300));

        mockMvc.perform(post("/api/v1/disciplines/{id}/problems", room.getId())
                        .with(jwt().jwt(j -> j.subject(tutor.getId().toString())))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.title").value("O título deve ter no máximo 100 caracteres."));
    }

    @Test
    @DisplayName("PUT /api/v1/problems/{id} com título de 300 caracteres retorna 400 em vez de 500")
    void updateProblem_With300CharTitle_Returns400() throws Exception {
        ProblemRequest request = new ProblemRequest("P".repeat(300));

        mockMvc.perform(put("/api/v1/problems/{id}", problem.getId())
                        .with(jwt().jwt(j -> j.subject(tutor.getId().toString())))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.title").value("O título deve ter no máximo 100 caracteres."));
    }

    @Test
    @DisplayName("POST /api/v1/auth/register com nome de 300 caracteres retorna 400 em vez de 500")
    void register_With300CharName_Returns400() throws Exception {
        RegisterUserRequest request = new RegisterUserRequest(
                "N".repeat(300), "novo." + UUID.randomUUID() + "@uefs.br", "SenhaForte123");
        MockMultipartFile dataPart = new MockMultipartFile(
                "data", "", MediaType.APPLICATION_JSON_VALUE, objectMapper.writeValueAsBytes(request));

        mockMvc.perform(multipart("/api/v1/auth/register").file(dataPart))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").value("O nome deve ter no máximo 100 caracteres."));
    }
}
