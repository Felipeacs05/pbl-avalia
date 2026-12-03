package com.uefs.tfs.avaliasystem.security;

import com.uefs.tfs.avaliasystem.TestConfig;
import com.uefs.tfs.avaliasystem.dto.ChangePasswordRequest;
import com.uefs.tfs.avaliasystem.dto.PasswordResetRequest;
import com.uefs.tfs.avaliasystem.dto.RegisterUserRequest;
import com.uefs.tfs.avaliasystem.model.PasswordResetToken;
import com.uefs.tfs.avaliasystem.model.SingleUsageToken;
import com.uefs.tfs.avaliasystem.model.User;
import com.uefs.tfs.avaliasystem.repository.PasswordResetTokenRepository;
import com.uefs.tfs.avaliasystem.repository.SingleUsageTokenRepository;
import com.uefs.tfs.avaliasystem.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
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
@DisplayName("Política mínima de senha (8 caracteres) em cadastro, troca e redefinição")
class PasswordPolicyIntegrationTest {

    private static final String MIN_PASSWORD_MESSAGE = "A senha deve ter no mínimo 8 caracteres.";

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordResetTokenRepository passwordResetTokenRepository;
    @Autowired private SingleUsageTokenRepository singleUsageTokenRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private User existingUser;

    @BeforeEach
    void setUp() {
        existingUser = new User();
        existingUser.setName("Usuario Politica");
        existingUser.setEmail("politica." + UUID.randomUUID() + "@uefs.br");
        existingUser.setPassword(passwordEncoder.encode("SenhaAtual123"));
        existingUser.setTokenVersion(1);
        existingUser = userRepository.save(existingUser);
    }

    @Test
    @DisplayName("POST /api/v1/auth/register rejeita senha com menos de 8 caracteres (ex: '1')")
    void register_WithShortPassword_Returns400AndDoesNotPersist() throws Exception {
        String email = "curta." + UUID.randomUUID() + "@uefs.br";
        RegisterUserRequest request = new RegisterUserRequest("Novo Usuario", email, "1");
        MockMultipartFile dataPart = new MockMultipartFile(
                "data", "", MediaType.APPLICATION_JSON_VALUE, objectMapper.writeValueAsBytes(request));

        mockMvc.perform(multipart("/api/v1/auth/register").file(dataPart))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.password").value(MIN_PASSWORD_MESSAGE));

        assertFalse(userRepository.existsByEmailIgnoreCase(email));
    }

    @Test
    @DisplayName("PUT /api/v1/users/me/password rejeita nova senha com menos de 8 caracteres")
    void changePassword_WithShortPassword_Returns400AndKeepsOldPassword() throws Exception {
        ChangePasswordRequest request = new ChangePasswordRequest("SenhaAtual123", "1");

        mockMvc.perform(put("/api/v1/users/me/password")
                        .with(jwt().jwt(j -> j.subject(existingUser.getId().toString())))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.newPassword").value(MIN_PASSWORD_MESSAGE));

        User reloaded = userRepository.findById(existingUser.getId()).orElseThrow();
        assertTrue(passwordEncoder.matches("SenhaAtual123", reloaded.getPassword()));
    }

    @Test
    @DisplayName("POST /api/v1/auth/password/reset rejeita nova senha com menos de 8 caracteres sem consumir o token")
    void resetPassword_WithShortPassword_Returns400AndPreservesToken() throws Exception {
        SingleUsageToken singleToken = singleUsageTokenRepository.save(
                new SingleUsageToken(UUID.randomUUID().toString(), Instant.now().plusSeconds(900)));
        PasswordResetToken resetToken = passwordResetTokenRepository.save(
                new PasswordResetToken(existingUser, singleToken));

        PasswordResetRequest request = new PasswordResetRequest(singleToken.getToken(), "1");

        mockMvc.perform(post("/api/v1/auth/password/reset")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.newPassword").value(MIN_PASSWORD_MESSAGE));

        PasswordResetToken reloadedToken = passwordResetTokenRepository.findById(resetToken.getId()).orElseThrow();
        assertFalse(reloadedToken.isUsed());
        User reloadedUser = userRepository.findById(existingUser.getId()).orElseThrow();
        assertTrue(passwordEncoder.matches("SenhaAtual123", reloadedUser.getPassword()));
    }
}
