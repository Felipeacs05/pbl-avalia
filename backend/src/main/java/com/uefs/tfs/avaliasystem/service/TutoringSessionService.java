package com.uefs.tfs.avaliasystem.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.uefs.tfs.avaliasystem.model.*;
import com.uefs.tfs.avaliasystem.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class TutoringSessionService {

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

    @Transactional
    public Map<String, Object> startSession(UUID problemId, UUID tutorId) {
        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new IllegalArgumentException("Problem not found"));

        if (problem.getRoom().getTutor() == null || !problem.getRoom().getTutor().getId().equals(tutorId)) {
            throw new SecurityException("Only the room tutor can start a tutoring session.");
        }

        TutoringSession session = new TutoringSession();
        session.setProblem(problem);
        session.setCreatedAt(Instant.now());
        session.setClosed(false);
        TutoringSession saved = tutoringSessionRepository.save(session);

        return Map.of(
                "sessionId", saved.getId().toString(),
                "id", saved.getId().toString(),
                "problemId", problem.getId().toString()
        );
    }

    @Transactional
    public Map<String, Object> endSession(UUID sessionId) {
        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        session.setClosed(true);
        tutoringSessionRepository.save(session);
        return Map.of(
                "sessionId", sessionId.toString(),
                "status", "CLOSED",
                "isClosed", true
        );
    }

    @Transactional
    public void updateStudentTags(UUID sessionId, UUID studentId, List<String> tags) {
        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        SessionStudentEvaluation eval = findOrCreateEvaluation(session, studentId);
        List<String> cleanTags = tags != null
                ? tags.stream().filter(Objects::nonNull).map(String::trim).filter(s -> !s.isEmpty()).distinct().toList()
                : List.of();
        eval.setTagsJson(toJson(cleanTags));
        eval.setUpdatedAt(Instant.now());
        sessionStudentEvaluationRepository.save(eval);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listSessions(UUID problemId) {
        List<TutoringSession> sessions = tutoringSessionRepository.findAllByProblemId(problemId);
        return sessions.stream()
                .map(s -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("sessionId", s.getId().toString());
                    item.put("id", s.getId().toString());
                    item.put("problemId", s.getProblem().getId().toString());
                    item.put("date", s.getCreatedAt() != null ? s.getCreatedAt().toString() : null);
                    item.put("status", s.isClosed() ? "CLOSED" : "OPEN");
                    item.put("isClosed", s.isClosed());
                    return item;
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getSession(UUID sessionId) {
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

        Map<String, Object> resp = new HashMap<>();
        resp.put("sessionId", session.getId().toString());
        resp.put("id", session.getId().toString());
        resp.put("problemId", problem.getId().toString());
        resp.put("date", session.getCreatedAt() != null ? session.getCreatedAt().toString() : null);
        resp.put("status", session.isClosed() ? "CLOSED" : "OPEN");
        resp.put("isClosed", session.isClosed());
        resp.put("students", students);
        return resp;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getSessionSelfEvaluations(UUID sessionId) {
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
        return result;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getStudentEvaluation(UUID sessionId, UUID studentId) {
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

        return data;
    }

    @Transactional
    public Map<String, Object> saveStudentEvaluation(UUID sessionId, UUID studentId, Map<String, Object> body) {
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
        return resp;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getGradesStatus(UUID sessionId) {
        List<String> publishedIds = sessionStudentEvaluationRepository.findBySessionIdAndGradePublishedTrue(sessionId)
                .stream()
                .map(e -> e.getStudent().getId().toString())
                .toList();
        return Map.of(
                "sessionId", sessionId.toString(),
                "publishedStudentIds", publishedIds
        );
    }

    @Transactional
    public Map<String, Object> publishGrades(UUID sessionId, Map<String, List<String>> body) {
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
        return Map.of(
                "sessionId", sessionId.toString(),
                "publishedStudentIds", publishedIds
        );
    }

    @Transactional
    public Map<String, Object> unpublishGrades(UUID sessionId, Map<String, List<String>> body) {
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
        return Map.of(
                "sessionId", sessionId.toString(),
                "publishedStudentIds", publishedIds
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getStudentSessionSummary(UUID sessionId, UUID studentId, String requesterName) {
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
                && requesterName != null
                && problem.getRoom().getTutor().getId().toString().equals(requesterName);
        boolean exposeGrades = isGradeReleased || isTutor;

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
        resp.put("sessionDate", session.getCreatedAt() != null ? session.getCreatedAt().toString() : null);
        resp.put("roomCode", isTutor ? problem.getRoom().getAccessCode() : null);
        resp.put("status", session.isClosed() ? "CLOSED" : "OPEN");
        resp.put("isClosed", session.isClosed());

        return resp;
    }
}
