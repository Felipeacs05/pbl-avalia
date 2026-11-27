package com.uefs.tfs.avaliasystem.US22;

import com.uefs.tfs.avaliasystem.TestConfig;
import com.uefs.tfs.avaliasystem.config.SecurityConfig;
import com.uefs.tfs.avaliasystem.controller.EmailVerificationController;
import com.uefs.tfs.avaliasystem.controller.RoomController;
import com.uefs.tfs.avaliasystem.model.User;
import com.uefs.tfs.avaliasystem.repository.UserRepository;
import com.uefs.tfs.avaliasystem.security.EmailVerificationSecurity;
import com.uefs.tfs.avaliasystem.service.EmailVerificationService;
import com.uefs.tfs.avaliasystem.service.RoomService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;
import java.util.UUID;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Teste de contrato Backend <-> Frontend (US22) para blindar contra regressões:
 * 1) POST /api/v1/rooms por usuário com emailVerified=false retorna 403 com code="EMAIL_NOT_VERIFIED".
 * 2) POST /api/v1/auth/verify-email (alias chamado pelo frontend) aceita { email, code } e valida o token.
 * 3) POST /api/v1/auth/resend-verification (alias chamado pelo frontend) reenvia mantendo anti-enumeração.
 */
@WebMvcTest({EmailVerificationController.class, RoomController.class})
@Import({SecurityConfig.class, EmailVerificationSecurity.class})
@TestConfig
@DisplayName("[US22][Blindagem] Contrato Backend <-> Frontend de Verificação de E-mail")
class EmailVerificationContractTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private EmailVerificationService emailVerificationService;

    @MockitoBean
    private RoomService roomService;

    @Test
    @DisplayName("POST /api/v1/rooms com conta não verificada deve retornar 403 com code=EMAIL_NOT_VERIFIED")
    void createRoom_UnverifiedUser_Returns403WithEmailNotVerifiedCode() throws Exception {
        UUID userId = UUID.randomUUID();
        User unverified = new User();
        unverified.setId(userId);
        unverified.setEmail("pendente@uefs.br");
        unverified.setEmailVerified(false);

        when(userRepository.findById(userId)).thenReturn(Optional.of(unverified));

        mockMvc.perform(post("/api/v1/rooms")
                        .with(SecurityMockMvcRequestPostProcessors.jwt()
                                .jwt(jwt -> jwt.subject(userId.toString())))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Sala Bloqueada\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("EMAIL_NOT_VERIFIED"))
                .andExpect(jsonPath("$.message").exists());

        verifyNoInteractions(roomService);
    }

    @Test
    @DisplayName("POST /api/v1/auth/verify-email com { email, code } deve verificar com 200 OK")
    void verifyEmailAlias_WithCodeField_Returns200() throws Exception {
        mockMvc.perform(post("/api/v1/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"user@uefs.br\",\"code\":\"token-frontend-123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("E-mail verificado com sucesso."));

        verify(emailVerificationService, times(1)).verify("token-frontend-123");
    }

    @Test
    @DisplayName("POST /api/v1/auth/resend-verification deve retornar 200 OK com resposta anti-enumeração")
    void resendVerificationAlias_Returns200() throws Exception {
        when(userRepository.findByEmail("user@uefs.br")).thenReturn(Optional.empty());

        mockMvc.perform(post("/api/v1/auth/resend-verification")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"user@uefs.br\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").exists());
    }
}
