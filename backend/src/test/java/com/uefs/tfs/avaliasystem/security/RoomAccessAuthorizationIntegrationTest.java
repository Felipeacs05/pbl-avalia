package com.uefs.tfs.avaliasystem.security;

import com.uefs.tfs.avaliasystem.TestConfig;
import com.uefs.tfs.avaliasystem.model.Criterion;
import com.uefs.tfs.avaliasystem.model.PerformanceTable;
import com.uefs.tfs.avaliasystem.model.Problem;
import com.uefs.tfs.avaliasystem.model.Role;
import com.uefs.tfs.avaliasystem.model.Room;
import com.uefs.tfs.avaliasystem.model.RoomMember;
import com.uefs.tfs.avaliasystem.model.TutoringSession;
import com.uefs.tfs.avaliasystem.model.User;
import com.uefs.tfs.avaliasystem.repository.PerformanceTableRepository;
import com.uefs.tfs.avaliasystem.repository.ProblemRepository;
import com.uefs.tfs.avaliasystem.repository.RoomRepository;
import com.uefs.tfs.avaliasystem.repository.TutoringSessionRepository;
import com.uefs.tfs.avaliasystem.repository.UserRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.UUID;

import static org.hamcrest.Matchers.nullValue;
import static org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase.Replace;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@TestConfig
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = Replace.ANY)
@Transactional
@DisplayName("Autorização de acesso a dados de sala, problemas e pré-set de critérios")
class RoomAccessAuthorizationIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private RoomRepository roomRepository;
    @Autowired private ProblemRepository problemRepository;
    @Autowired private PerformanceTableRepository performanceTableRepository;
    @Autowired private TutoringSessionRepository tutoringSessionRepository;
    @PersistenceContext private EntityManager entityManager;

    private User tutor;
    private User activeStudent;
    private User inactiveStudent;
    private User outsider;
    private Room room;
    private Problem problem;
    private PerformanceTable performanceTable;
    private TutoringSession session;

    @BeforeEach
    void setUp() {
        tutor = persistUser("Tutor Sala");
        activeStudent = persistUser("Aluno Ativo");
        inactiveStudent = persistUser("Ex Aluno");
        outsider = persistUser("Usuario Externo");

        room = new Room();
        room.setName("Sala Restrita");
        room.setAccessCode("47AC95");
        room.setInviteLink("app/join/47AC95");
        room.setTutor(tutor);
        room = roomRepository.save(room);

        persistMember(room, activeStudent, true, null);
        persistMember(room, inactiveStudent, false, Instant.now());

        problem = new Problem();
        problem.setTitle("Problema 1");
        problem.setRoom(room);
        problem.setCreatedAt(Instant.now());
        problem.setSelfAssessmentReleased(false);
        problem.setOrderIndex(1);
        problem = problemRepository.save(problem);

        performanceTable = new PerformanceTable();
        performanceTable.setName("Tabela - Problema 1");
        performanceTable.setProblem(problem);
        performanceTable.setCriteriaList(new ArrayList<>());
        Criterion criterion = new Criterion();
        criterion.setName("Papel");
        criterion.setWeight(1.0);
        criterion.setPerformanceTable(performanceTable);
        performanceTable.getCriteriaList().add(criterion);
        performanceTable = performanceTableRepository.save(performanceTable);

        session = new TutoringSession();
        session.setProblem(problem);
        session.setCreatedAt(Instant.now());
        session.setClosed(false);
        session = tutoringSessionRepository.save(session);

        entityManager.flush();
        entityManager.clear();
    }

    private RequestPostProcessor as(User user) {
        return jwt().jwt(j -> j.subject(user.getId().toString()));
    }

    @Test
    @DisplayName("Usuário externo autenticado recebe 403 em dados da sala, problemas, pré-set, tabela e sessões")
    void outsider_IsForbiddenFromReadingRoomResources() throws Exception {
        mockMvc.perform(get("/api/v1/rooms/{id}", room.getId()).with(as(outsider)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/rooms/{id}/problems", room.getId()).with(as(outsider)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/problems/{id}", problem.getId()).with(as(outsider)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/problems/{id}/criteria-preset", problem.getId()).with(as(outsider)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/problems/{id}/criteria-preset", room.getId()).with(as(outsider)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/performance-tables/{id}", performanceTable.getId()).with(as(outsider)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/problems/{id}/sessions", problem.getId()).with(as(outsider)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/sessions/{id}", session.getId()).with(as(outsider)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/sessions/{sessionId}/students/{studentId}/summary",
                        session.getId(), activeStudent.getId()).with(as(outsider)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Ex-membro (inativo) recebe 403 em dados da sala, problemas e pré-set")
    void inactiveMember_IsForbiddenFromReadingRoomResources() throws Exception {
        mockMvc.perform(get("/api/v1/rooms/{id}", room.getId()).with(as(inactiveStudent)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/rooms/{id}/problems", room.getId()).with(as(inactiveStudent)))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/problems/{id}/criteria-preset", problem.getId()).with(as(inactiveStudent)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Membro ativo acessa sala, problemas e pré-set com 200, mas sem receber code nem joinLink")
    void activeStudent_CanReadRoomResources_WithoutAccessCodeOrJoinLink() throws Exception {
        mockMvc.perform(get("/api/v1/rooms/{id}", room.getId()).with(as(activeStudent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Sala Restrita"))
                .andExpect(jsonPath("$.code").value(nullValue()))
                .andExpect(jsonPath("$.joinLink").value(nullValue()));

        mockMvc.perform(get("/api/v1/rooms").with(as(activeStudent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(room.getId().toString()))
                .andExpect(jsonPath("$[0].code").value(nullValue()))
                .andExpect(jsonPath("$[0].joinLink").value(nullValue()));

        mockMvc.perform(get("/api/v1/users/me/rooms").with(as(activeStudent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roomsAsStudent[0].id").value(room.getId().toString()))
                .andExpect(jsonPath("$.roomsAsStudent[0].accessCode").value(nullValue()));

        mockMvc.perform(get("/api/v1/rooms/{id}/problems", room.getId()).with(as(activeStudent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Problema 1"));

        mockMvc.perform(get("/api/v1/problems/{id}", problem.getId()).with(as(activeStudent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Problema 1"));

        mockMvc.perform(get("/api/v1/problems/{id}/criteria-preset", problem.getId()).with(as(activeStudent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Papel"));

        mockMvc.perform(get("/api/v1/performance-tables/{id}", performanceTable.getId()).with(as(activeStudent)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/sessions/{sessionId}/students/{studentId}/summary",
                        session.getId(), activeStudent.getId()).with(as(activeStudent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roomCode").value(nullValue()));
    }

    @Test
    @DisplayName("Tutor da sala acessa sala, problemas e pré-set com 200 e recebe code e joinLink")
    void tutor_CanReadRoomResources_WithAccessCodeAndJoinLink() throws Exception {
        mockMvc.perform(get("/api/v1/rooms/{id}", room.getId()).with(as(tutor)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Sala Restrita"))
                .andExpect(jsonPath("$.code").value("47AC95"))
                .andExpect(jsonPath("$.joinLink").value("app/join/47AC95"));

        mockMvc.perform(get("/api/v1/rooms").with(as(tutor)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].code").value("47AC95"))
                .andExpect(jsonPath("$[0].joinLink").value("app/join/47AC95"));

        mockMvc.perform(get("/api/v1/users/me/rooms").with(as(tutor)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roomsAsTutor[0].accessCode").value("47AC95"));

        mockMvc.perform(get("/api/v1/rooms/{id}/problems", room.getId()).with(as(tutor)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Problema 1"));

        mockMvc.perform(get("/api/v1/problems/{id}/criteria-preset", problem.getId()).with(as(tutor)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Papel"));

        mockMvc.perform(get("/api/v1/sessions/{sessionId}/students/{studentId}/summary",
                        session.getId(), activeStudent.getId()).with(as(tutor)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roomCode").value("47AC95"));
    }

    private User persistUser(String name) {
        User u = new User();
        u.setName(name);
        u.setEmail(name.toLowerCase().replaceAll("\\s+", "") + "_" + UUID.randomUUID().toString().substring(0, 6) + "@teste.com");
        u.setPassword("senha123");
        return userRepository.save(u);
    }

    private void persistMember(Room targetRoom, User user, boolean active, Instant unlinkedAt) {
        RoomMember member = new RoomMember();
        member.setRoom(targetRoom);
        member.setUser(user);
        member.setRole(Role.STUDENT);
        member.setActive(active);
        member.setUnlinkedAt(unlinkedAt);
        entityManager.persist(member);
    }
}
