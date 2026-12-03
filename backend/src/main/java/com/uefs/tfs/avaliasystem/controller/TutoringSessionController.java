package com.uefs.tfs.avaliasystem.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.uefs.tfs.avaliasystem.model.*;
import com.uefs.tfs.avaliasystem.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class TutoringSessionController {

    private final ProblemRepository problemRepository;
    private final TutoringSessionRepository tutoringSessionRepository;
    private final RoomMemberRepository roomMemberRepository;
    private final AttendanceRepository attendanceRepository;
    private final SessionRoleAssignmentRepository sessionRoleAssignmentRepository;
    private final AssessmentRepository assessmentRepository;
    private final BehaviorRecordRepository behaviorRecordRepository;
    private final SessionStudentEvaluationRepository sessionStudentEvaluationRepository;
    private final UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private SessionStudentEvaluation findOrCreateEvaluation(TutoringSession session, UUID studentId) {
        return sessionStudentEvaluationRepository.findBySessionIdAndStudentId(session.getId(), studentId)
                .orElseGet(() -> {
                    User student = userRepository.findById(studentId)
                            .orElseThrow(() -> new IllegalArgumentException("Student not found"));
                    SessionStudentEvaluation eval = new SessionStudentEvaluation();
                    eval.setSession(session);
                    eval.setStudent(student);
                    eval.setUpdatedAt(Instant.now());
                    return eval;
                });
    }

    private List<String> parseTags(String json) {
        if (json == null || json.isBlank()) return new ArrayList<>();
        try {
            return new ArrayList<>(objectMapper.readValue(json, new TypeReference<List<String>>() {}));
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    private Map<String, Object> parseCriteria(String json) {
        if (json == null || json.isBlank()) return new LinkedHashMap<>();
        try {
            return new LinkedHashMap<>(objectMapper.readValue(json, new TypeReference<Map<String, Object>>() {}));
        } catch (Exception e) {
            return new LinkedHashMap<>();
        }
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception e) {
            return null;
        }
    }

    @PostMapping("/problems/{problemId}/sessions")
    @Transactional
    public ResponseEntity<Map<String, Object>> startSession(
            @PathVariable UUID problemId,
            Principal principal
    ) {
        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new IllegalArgumentException("Problem not found"));

        UUID tutorId = UUID.fromString(principal.getName());
        if (problem.getRoom().getTutor() == null || !problem.getRoom().getTutor().getId().equals(tutorId)) {
            throw new SecurityException("Only the room tutor can start a tutoring session.");
        }

        TutoringSession session = new TutoringSession();
        session.setProblem(problem);
        session.setCreatedAt(Instant.now());
        session.setClosed(false);
        TutoringSession saved = tutoringSessionRepository.save(session);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "sessionId", saved.getId().toString(),
                "id", saved.getId().toString(),
                "problemId", problem.getId().toString()
        ));
    }

    @PostMapping("/sessions/{sessionId}/end")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    @Transactional
    public ResponseEntity<Map<String, Object>> endSession(@PathVariable UUID sessionId) {
        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        session.setClosed(true);
        tutoringSessionRepository.save(session);
        return ResponseEntity.ok(Map.of(
                "sessionId", sessionId.toString(),
                "status", "CLOSED",
                "isClosed", true
        ));
    }

    @PostMapping("/sessions/{sessionId}/close")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    @Transactional
    public ResponseEntity<Map<String, Object>> closeSession(@PathVariable UUID sessionId) {
        return endSession(sessionId);
    }

    @PutMapping("/sessions/{sessionId}/students/{studentId}/tags")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    @Transactional
    public ResponseEntity<Void> updateStudentTags(
            @PathVariable UUID sessionId,
            @PathVariable UUID studentId,
            @RequestBody List<String> tags
    ) {
        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        SessionStudentEvaluation eval = findOrCreateEvaluation(session, studentId);
        List<String> cleanTags = tags != null
                ? tags.stream().filter(Objects::nonNull).map(String::trim).filter(s -> !s.isEmpty()).distinct().toList()
                : List.of();
        eval.setTagsJson(toJson(cleanTags));
        eval.setUpdatedAt(Instant.now());
        sessionStudentEvaluationRepository.save(eval);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/problems/{problemId}/sessions")
    @PreAuthorize("@roomSecurity.isProblemRoomMemberOrOwner(#problemId, authentication)")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> listSessions(@PathVariable UUID problemId) {
        List<TutoringSession> sessions = tutoringSessionRepository.findAllByProblemId(problemId);
        List<Map<String, Object>> result = sessions.stream()
                .map(s -> Map.<String, Object>of(
                        "sessionId", s.getId().toString(),
                        "id", s.getId().toString(),
                        "problemId", s.getProblem().getId().toString(),
                        "date", (s.getCreatedAt() != null ? s.getCreatedAt() : Instant.now()).toString(),
                        "status", s.isClosed() ? "CLOSED" : "OPEN",
                        "isClosed", s.isClosed()
                ))
                .toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/sessions/{sessionId}")
    @PreAuthorize("@roomSecurity.isSessionRoomMemberOrOwner(#sessionId, authentication)")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getSession(@PathVariable UUID sessionId) {
        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        Problem problem = session.getProblem();
        Room room = problem.getRoom();
        List<RoomMember> members = roomMemberRepository.findByRoomIdAndActiveTrueAndRole(room.getId(), Role.STUDENT);

        Map<UUID, SessionStudentEvaluation> evalByStudent = new HashMap<>();
        for (SessionStudentEvaluation e : sessionStudentEvaluationRepository.findBySessionId(sessionId)) {
            if (e.getStudent() != null) {
                evalByStudent.put(e.getStudent().getId(), e);
            }
        }

        List<Map<String, Object>> students = new ArrayList<>();
        for (RoomMember rm : members) {
            User student = rm.getUser();
            Map<String, Object> sMap = new HashMap<>();
            sMap.put("id", student.getId().toString());
            sMap.put("name", student.getName());
            sMap.put("avatarUrl", student.getProfilePictureUrl());

            Optional<Attendance> att = attendanceRepository.findBySessionIdAndStudentId(sessionId, student.getId());
            if (att.isPresent()) {
                sMap.put("status", att.get().getStatus().name());
                sMap.put("recordedAt", att.get().getRecordedAt().toString());
            } else {
                sMap.put("status", null);
                sMap.put("recordedAt", null);
            }

            Optional<SessionRoleAssignment> roleOpt = sessionRoleAssignmentRepository.findBySessionIdAndStudentId(sessionId, student.getId());
            sMap.put("role", roleOpt.map(r -> r.getRole().name()).orElse(null));

            SessionStudentEvaluation eval = evalByStudent.get(student.getId());
            List<String> studentTags = eval != null ? parseTags(eval.getTagsJson()) : List.of();
            sMap.put("tags", studentTags);
            students.add(sMap);
        }

        Instant sessionDate = session.getCreatedAt() != null ? session.getCreatedAt() : Instant.now();
        Map<String, Object> resp = new HashMap<>();
        resp.put("sessionId", session.getId().toString());
        resp.put("id", session.getId().toString());
        resp.put("problemId", problem.getId().toString());
        resp.put("date", sessionDate.toString());
        resp.put("status", session.isClosed() ? "CLOSED" : "OPEN");
        resp.put("isClosed", session.isClosed());
        resp.put("students", students);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/sessions/{sessionId}/self-evaluations")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getSessionSelfEvaluations(@PathVariable UUID sessionId) {
        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        Problem problem = session.getProblem();
        Room room = problem.getRoom();
        List<RoomMember> members = roomMemberRepository.findByRoomIdAndActiveTrueAndRole(room.getId(), Role.STUDENT);

        Map<UUID, SessionStudentEvaluation> evalByStudent = new HashMap<>();
        for (SessionStudentEvaluation e : sessionStudentEvaluationRepository.findBySessionId(sessionId)) {
            if (e.getStudent() != null) {
                evalByStudent.put(e.getStudent().getId(), e);
            }
        }

        boolean isSelfReleased = Boolean.TRUE.equals(problem.getSelfAssessmentReleased());
        List<Map<String, Object>> result = new ArrayList<>();
        for (RoomMember rm : members) {
            User student = rm.getUser();
            Optional<Assessment> assessmentOpt = assessmentRepository.findByProblemIdAndEvaluatorIdAndTargetId(
                    problem.getId(), student.getId(), student.getId());

            SessionStudentEvaluation perfEval = evalByStudent.get(student.getId());
            Double perfCalculatedGrade = perfEval != null ? perfEval.getCalculatedGrade() : null;

            List<Assessment> targetAssessments = assessmentRepository.findByProblemIdAndTargetId(problem.getId(), student.getId());
            List<Map<String, Object>> peerEvals = new ArrayList<>();
            Map<String, Object> selfEval = null;
            for (Assessment a : targetAssessments) {
                if (a.getEvaluator().getId().equals(student.getId())) {
                    selfEval = Map.of(
                            "score", a.getScore(),
                            "comments", a.getComment() != null ? a.getComment() : "",
                            "submitted", true
                    );
                } else {
                    Map<String, Object> p = new HashMap<>();
                    p.put("evaluatorName", a.getEvaluator().getName());
                    p.put("score", a.getScore());
                    p.put("comments", a.getComment() != null ? a.getComment() : "");
                    peerEvals.add(p);
                }
            }

            Map<String, Object> item = new HashMap<>();
            item.put("sessionId", session.getId().toString());
            item.put("problemId", problem.getId().toString());
            item.put("studentId", student.getId().toString());
            item.put("studentName", student.getName());
            item.put("avatarUrl", student.getProfilePictureUrl());
            item.put("peerEvaluations", peerEvals);
            item.put("selfEvaluation", selfEval);
            item.put("studentComment", assessmentOpt.map(Assessment::getComment).orElse(""));

            if (isSelfReleased) {
                if (assessmentOpt.isPresent()) {
                    Assessment a = assessmentOpt.get();
                    item.put("id", a.getId().toString());
                    item.put("status", "submitted");

                    boolean isModified = Boolean.TRUE.equals(a.getModifiedByTutor()) && a.getAdjustedGrade() != null;
                    Double finalScore = isModified ? a.getAdjustedGrade() : a.getScore();
                    Double origScore = a.getOriginalGrade() != null ? a.getOriginalGrade() : a.getScore();

                    item.put("score", finalScore);
                    item.put("nota_original", origScore);
                    item.put("originalGrade", origScore);
                    item.put("adjustedGrade", a.getAdjustedGrade());
                    item.put("ajustado_por_tutor", isModified);
                    item.put("modifiedByTutor", isModified);
                    item.put("justification", a.getJustification());
                } else {
                    item.put("id", "pending-" + student.getId().toString());
                    item.put("status", "pending");
                    item.put("score", null);
                    item.put("nota_original", null);
                    item.put("originalGrade", null);
                    item.put("adjustedGrade", null);
                    item.put("ajustado_por_tutor", false);
                    item.put("modifiedByTutor", false);
                    item.put("justification", null);
                }
            } else {
                boolean hasPerf = perfCalculatedGrade != null;
                boolean isModified = assessmentOpt.isPresent() && Boolean.TRUE.equals(assessmentOpt.get().getModifiedByTutor()) && assessmentOpt.get().getAdjustedGrade() != null;
                Double finalScore = isModified
                        ? assessmentOpt.get().getAdjustedGrade()
                        : (hasPerf ? perfCalculatedGrade : assessmentOpt.map(Assessment::getScore).orElse(null));
                Double origScore = hasPerf ? perfCalculatedGrade : assessmentOpt.map(Assessment::getScore).orElse(null);

                item.put("id", assessmentOpt.map(a -> a.getId().toString()).orElse("pending-" + student.getId().toString()));
                item.put("status", finalScore != null ? "submitted" : "pending");
                item.put("score", finalScore);
                item.put("nota_original", origScore);
                item.put("originalGrade", origScore);
                item.put("adjustedGrade", isModified ? assessmentOpt.get().getAdjustedGrade() : null);
                item.put("ajustado_por_tutor", isModified);
                item.put("modifiedByTutor", isModified);
                item.put("justification", assessmentOpt.map(Assessment::getJustification).orElse(null));
            }
            result.add(item);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/sessions/{sessionId}/evaluations/{studentId}")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getStudentEvaluation(
            @PathVariable UUID sessionId,
            @PathVariable UUID studentId
    ) {
        Optional<SessionStudentEvaluation> evalOpt =
                sessionStudentEvaluationRepository.findBySessionIdAndStudentId(sessionId, studentId);

        Map<String, Object> data = new HashMap<>();
        data.put("sessionId", sessionId.toString());
        data.put("studentId", studentId.toString());

        if (evalOpt.isPresent()) {
            SessionStudentEvaluation eval = evalOpt.get();
            data.put("studentName", eval.getStudent() != null ? eval.getStudent().getName() : "Aluno");
            data.put("criteria", parseCriteria(eval.getCriteriaJson()));
            data.put("tags", parseTags(eval.getTagsJson()));
            data.put("message", eval.getMessage() != null ? eval.getMessage() : "");
            if (eval.getCalculatedGrade() != null) {
                data.put("calculatedGrade", eval.getCalculatedGrade());
            }
            data.put("updatedAt", (eval.getUpdatedAt() != null ? eval.getUpdatedAt() : Instant.now()).toString());
        } else {
            String studentName = userRepository.findById(studentId).map(User::getName).orElse("Aluno");
            data.put("studentName", studentName);
            data.put("criteria", Collections.emptyMap());
            data.put("tags", Collections.emptyList());
            data.put("message", "");
            data.put("updatedAt", Instant.now().toString());
        }

        TutoringSession session = tutoringSessionRepository.findById(sessionId).orElse(null);
        if (session != null) {
            Problem problem = session.getProblem();
            List<Assessment> targetAssessments = assessmentRepository.findByProblemIdAndTargetId(problem.getId(), studentId);
            List<Map<String, Object>> peerEvals = new ArrayList<>();
            Map<String, Object> selfEval = null;
            for (Assessment a : targetAssessments) {
                if (a.getEvaluator().getId().equals(studentId)) {
                    selfEval = Map.of(
                            "score", a.getScore(),
                            "comments", a.getComment() != null ? a.getComment() : "",
                            "submitted", true
                    );
                } else {
                    Map<String, Object> p = new HashMap<>();
                    p.put("evaluatorName", a.getEvaluator().getName());
                    p.put("score", a.getScore());
                    p.put("comments", a.getComment() != null ? a.getComment() : "");
                    peerEvals.add(p);
                }
            }
            data.put("selfEvaluation", selfEval);
            data.put("peerEvaluations", peerEvals);
        }

        return ResponseEntity.ok(data);
    }

    @PutMapping("/sessions/{sessionId}/evaluations/{studentId}")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    @Transactional
    public ResponseEntity<Map<String, Object>> saveStudentEvaluation(
            @PathVariable UUID sessionId,
            @PathVariable UUID studentId,
            @RequestBody Map<String, Object> body
    ) {
        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        SessionStudentEvaluation eval = findOrCreateEvaluation(session, studentId);

        Object criteriaObj = body.get("criteria");
        if (criteriaObj instanceof Map<?, ?> criteriaMap) {
            eval.setCriteriaJson(toJson(criteriaMap));
        }

        Double calculatedGrade = null;
        if (body.get("calculatedGrade") instanceof Number directGrade) {
            calculatedGrade = directGrade.doubleValue();
        } else if (criteriaObj instanceof Map<?, ?> criteriaMap && !criteriaMap.isEmpty()) {
            double totalScore = 0.0;
            int count = 0;
            for (Map.Entry<?, ?> entry : criteriaMap.entrySet()) {
                if (entry.getValue() instanceof Number num) {
                    totalScore += num.doubleValue();
                    count++;
                }
            }
            if (count > 0) {
                calculatedGrade = Math.round((totalScore / count / 10.0) * 10.0) / 10.0;
            }
        }
        if (calculatedGrade != null) {
            if (Double.isNaN(calculatedGrade) || Double.isInfinite(calculatedGrade) || calculatedGrade < 0.0 || calculatedGrade > 10.0) {
                throw new IllegalArgumentException("Calculated grade must be between 0 and 10");
            }
            eval.setCalculatedGrade(calculatedGrade);
        }

        if (body.get("message") instanceof String msg) {
            eval.setMessage(msg);
        }

        if (body.get("tags") instanceof List<?> tagList) {
            List<String> strTags = new ArrayList<>();
            for (Object t : tagList) {
                if (t != null && !t.toString().isBlank()) strTags.add(t.toString().trim());
            }
            if (!strTags.isEmpty()) {
                eval.setTagsJson(toJson(strTags));
            }
        }

        eval.setUpdatedAt(Instant.now());
        sessionStudentEvaluationRepository.save(eval);

        Map<String, Object> resp = new HashMap<>(body);
        resp.put("sessionId", sessionId.toString());
        resp.put("studentId", studentId.toString());
        if (eval.getCalculatedGrade() != null) {
            resp.put("calculatedGrade", eval.getCalculatedGrade());
        }
        resp.put("tags", parseTags(eval.getTagsJson()));
        resp.put("updatedAt", eval.getUpdatedAt().toString());
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/sessions/{sessionId}/grades/status")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getGradesStatus(@PathVariable UUID sessionId) {
        List<String> publishedIds = sessionStudentEvaluationRepository.findBySessionIdAndGradePublishedTrue(sessionId)
                .stream()
                .map(e -> e.getStudent().getId().toString())
                .toList();
        return ResponseEntity.ok(Map.of(
                "sessionId", sessionId.toString(),
                "publishedStudentIds", publishedIds
        ));
    }

    @PostMapping("/sessions/{sessionId}/grades/publish")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    @Transactional
    public ResponseEntity<Map<String, Object>> publishGrades(
            @PathVariable UUID sessionId,
            @RequestBody(required = false) Map<String, List<String>> body
    ) {
        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        List<String> studentIds = body != null && body.get("studentIds") != null ? body.get("studentIds") : List.of();
        for (String idStr : studentIds) {
            try {
                UUID studentId = UUID.fromString(idStr);
                SessionStudentEvaluation eval = findOrCreateEvaluation(session, studentId);
                eval.setGradePublished(true);
                eval.setUpdatedAt(Instant.now());
                sessionStudentEvaluationRepository.save(eval);
            } catch (Exception ignored) {}
        }
        List<String> publishedIds = sessionStudentEvaluationRepository.findBySessionIdAndGradePublishedTrue(sessionId)
                .stream()
                .map(e -> e.getStudent().getId().toString())
                .toList();
        return ResponseEntity.ok(Map.of(
                "sessionId", sessionId.toString(),
                "publishedStudentIds", publishedIds
        ));
    }

    @PostMapping("/sessions/{sessionId}/grades/unpublish")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    @Transactional
    public ResponseEntity<Map<String, Object>> unpublishGrades(
            @PathVariable UUID sessionId,
            @RequestBody(required = false) Map<String, List<String>> body
    ) {
        List<String> studentIds = body != null && body.get("studentIds") != null ? body.get("studentIds") : List.of();
        for (String idStr : studentIds) {
            try {
                UUID studentId = UUID.fromString(idStr);
                sessionStudentEvaluationRepository.findBySessionIdAndStudentId(sessionId, studentId)
                        .ifPresent(eval -> {
                            eval.setGradePublished(false);
                            eval.setUpdatedAt(Instant.now());
                            sessionStudentEvaluationRepository.save(eval);
                        });
            } catch (Exception ignored) {}
        }
        List<String> publishedIds = sessionStudentEvaluationRepository.findBySessionIdAndGradePublishedTrue(sessionId)
                .stream()
                .map(e -> e.getStudent().getId().toString())
                .toList();
        return ResponseEntity.ok(Map.of(
                "sessionId", sessionId.toString(),
                "publishedStudentIds", publishedIds
        ));
    }

    @GetMapping("/sessions/{sessionId}/students/{studentId}/summary")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication) or (@roomSecurity.isSessionRoomMemberOrOwner(#sessionId, authentication) and #studentId.toString().equals(authentication.name))")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getStudentSessionSummary(
            @PathVariable UUID sessionId,
            @PathVariable UUID studentId,
            Principal principal
    ) {
        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        Problem problem = session.getProblem();

        Optional<SessionStudentEvaluation> perfOpt =
                sessionStudentEvaluationRepository.findBySessionIdAndStudentId(sessionId, studentId);

        boolean isGradeReleased = perfOpt.map(SessionStudentEvaluation::isGradePublished).orElse(false);

        Optional<Assessment> assessmentOpt = assessmentRepository.findByProblemIdAndEvaluatorIdAndTargetId(
                problem.getId(), studentId, studentId);

        Optional<SessionRoleAssignment> roleOpt =
                sessionRoleAssignmentRepository.findBySessionIdAndStudentId(sessionId, studentId);
        double extraGrade = roleOpt.map(SessionRoleAssignment::getExtraGrade).orElse(0.0);

        Double perfCalculatedGrade = perfOpt.map(SessionStudentEvaluation::getCalculatedGrade).orElse(null);
        if (perfCalculatedGrade != null && extraGrade > 0) {
            perfCalculatedGrade = Math.min(10.0, Math.round((perfCalculatedGrade + extraGrade) * 10.0) / 10.0);
        }

        Double grade = null;
        Double originalGrade = null;
        Double adjustedGrade = null;
        boolean isModifiedByTutor = false;
        String justification = null;

        boolean isSelfReleased = Boolean.TRUE.equals(problem.getSelfAssessmentReleased());
        if (isSelfReleased && assessmentOpt.isPresent()) {
            Assessment a = assessmentOpt.get();
            if (Boolean.TRUE.equals(a.getModifiedByTutor()) && a.getAdjustedGrade() != null) {
                grade = a.getAdjustedGrade();
                adjustedGrade = a.getAdjustedGrade();
                isModifiedByTutor = true;
            } else if (perfCalculatedGrade != null) {
                grade = Math.min(10.0, Math.round((perfCalculatedGrade * 0.7 + a.getScore() * 0.3) * 10.0) / 10.0);
            } else {
                grade = a.getScore();
            }
            originalGrade = a.getOriginalGrade() != null ? a.getOriginalGrade() : a.getScore();
            justification = a.getJustification();
        } else if (assessmentOpt.isPresent() && Boolean.TRUE.equals(assessmentOpt.get().getModifiedByTutor()) && assessmentOpt.get().getAdjustedGrade() != null) {
            grade = assessmentOpt.get().getAdjustedGrade();
            adjustedGrade = assessmentOpt.get().getAdjustedGrade();
            isModifiedByTutor = true;
            originalGrade = perfCalculatedGrade != null ? perfCalculatedGrade : assessmentOpt.get().getOriginalGrade();
            justification = assessmentOpt.get().getJustification();
        } else if (perfCalculatedGrade != null) {
            grade = perfCalculatedGrade;
            originalGrade = perfCalculatedGrade;
        } else if (assessmentOpt.isPresent()) {
            grade = assessmentOpt.get().getScore();
            originalGrade = assessmentOpt.get().getScore();
        }

        List<BehaviorRecord> records = behaviorRecordRepository.findBySessionIdAndStudentId(sessionId, studentId);
        List<String> quickTags = new ArrayList<>();
        for (BehaviorRecord rec : records) {
            if (rec.getTag() != null && rec.getTag().getName() != null) {
                quickTags.add(rec.getTag().getName());
            } else if (rec.getText() != null && !rec.getText().isBlank()) {
                quickTags.add(rec.getText());
            }
        }

        if (perfOpt.isPresent()) {
            SessionStudentEvaluation eval = perfOpt.get();
            if (eval.getMessage() != null && !eval.getMessage().isBlank()) {
                quickTags.add(eval.getMessage().trim());
            }
            for (String t : parseTags(eval.getTagsJson())) {
                if (!quickTags.contains(t)) {
                    quickTags.add(t);
                }
            }
        }

        boolean isTutor = problem.getRoom().getTutor() != null
                && principal != null
                && problem.getRoom().getTutor().getId().toString().equals(principal.getName());
        boolean exposeGrades = isGradeReleased || isTutor;

        Instant sessionDate = session.getCreatedAt() != null ? session.getCreatedAt() : Instant.now();
        Map<String, Object> resp = new HashMap<>();
        resp.put("sessionId", sessionId.toString());
        resp.put("studentId", studentId.toString());
        resp.put("grade", exposeGrades ? grade : null);
        resp.put("originalGrade", exposeGrades ? originalGrade : null);
        resp.put("adjustedGrade", exposeGrades ? adjustedGrade : null);
        resp.put("isModifiedByTutor", exposeGrades && isModifiedByTutor);
        resp.put("justification", exposeGrades ? justification : null);
        resp.put("isGradeReleased", isGradeReleased);
        resp.put("quickTags", quickTags);
        resp.put("problemTitle", problem.getTitle());
        resp.put("sessionDate", sessionDate.toString());
        resp.put("roomCode", problem.getRoom().getAccessCode());
        resp.put("status", session.isClosed() ? "CLOSED" : "OPEN");
        resp.put("isClosed", session.isClosed());

        return ResponseEntity.ok(resp);
    }
}
