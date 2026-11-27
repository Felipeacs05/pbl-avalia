package com.uefs.tfs.avaliasystem.service;

import com.uefs.tfs.avaliasystem.dto.ClassReportResponse;
import com.uefs.tfs.avaliasystem.dto.ClassReportResponse.ProblemSummary;
import com.uefs.tfs.avaliasystem.dto.ClassReportResponse.ReportWarning;
import com.uefs.tfs.avaliasystem.dto.ClassReportResponse.StudentReportRow;
import com.uefs.tfs.avaliasystem.dto.ClassReportResponse.WithdrawnStudentRow;
import com.uefs.tfs.avaliasystem.dto.ProblemReportResponse;
import com.uefs.tfs.avaliasystem.dto.ProblemReportResponse.StudentGradeRow;
import com.uefs.tfs.avaliasystem.dto.SessionReportResponse;
import com.uefs.tfs.avaliasystem.dto.SessionReportResponse.SessionStudentRow;
import com.uefs.tfs.avaliasystem.exception.ResourceNotFoundException;
import com.uefs.tfs.avaliasystem.model.Assessment;
import com.uefs.tfs.avaliasystem.model.Attendance;
import com.uefs.tfs.avaliasystem.model.Feedback;
import com.uefs.tfs.avaliasystem.model.Problem;
import com.uefs.tfs.avaliasystem.model.Room;
import com.uefs.tfs.avaliasystem.model.RoomMember;
import com.uefs.tfs.avaliasystem.model.SessionRoleAssignment;
import com.uefs.tfs.avaliasystem.model.SessionStudentEvaluation;
import com.uefs.tfs.avaliasystem.model.TutoringSession;
import com.uefs.tfs.avaliasystem.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
public class ClassReportService {

    private static final int AVERAGE_SCALE = 2;

    private final RoomRepository roomRepository;
    private final ProblemRepository problemRepository;
    private final FeedbackRepository feedbackRepository;
    private final RoomMemberRepository roomMemberRepository;

    @Autowired(required = false)
    private TutoringSessionRepository tutoringSessionRepository;

    @Autowired(required = false)
    private AttendanceRepository attendanceRepository;

    @Autowired(required = false)
    private SessionRoleAssignmentRepository sessionRoleAssignmentRepository;

    @Autowired(required = false)
    private AssessmentRepository assessmentRepository;

    @Autowired(required = false)
    private SessionStudentEvaluationRepository sessionStudentEvaluationRepository;

    @Autowired
    public ClassReportService(
            RoomRepository roomRepository,
            ProblemRepository problemRepository,
            FeedbackRepository feedbackRepository,
            RoomMemberRepository roomMemberRepository
    ) {
        this.roomRepository = roomRepository;
        this.problemRepository = problemRepository;
        this.feedbackRepository = feedbackRepository;
        this.roomMemberRepository = roomMemberRepository;
    }

    @Transactional(readOnly = true)
    public ClassReportResponse generateClassReport(UUID roomId, UUID tutorId) {
        Room room = requireRoomOwnedByTutor(roomId, tutorId);

        List<RoomMember> members = roomMemberRepository.findAllRelevantStudentsByRoomId(roomId);
        List<Problem> problems = problemRepository.findAllByRoomIdOrderByCreatedAtAsc(roomId);

        List<ReportWarning> warnings = new ArrayList<>();
        List<ProblemSummary> problemSummaries = new ArrayList<>();
        Map<UUID, Double> validWeights = new LinkedHashMap<>();
        Map<UUID, Map<UUID, Double>> gradesByProblemAndStudent = new LinkedHashMap<>();
        List<UUID> openProblemIds = new ArrayList<>();

        Map<UUID, Map<UUID, Double>> roleExtrasBySession = loadRoleExtrasBySession(roomId);

        for (Problem problem : problems) {
            Double weight = problem.getWeight() != null ? problem.getWeight() : 1.0;
            problemSummaries.add(new ProblemSummary(problem.getId(), problem.getTitle(), weight));

            boolean weightValid = !Double.isNaN(weight) && !Double.isInfinite(weight) && weight >= 0.0;
            if (!weightValid) {
                warnings.add(new ReportWarning(
                        ReportWarning.INVALID_WEIGHT,
                        problem.getId(),
                        null,
                        "Peso inválido no " + problem.getTitle() + ": o problema foi desconsiderado no cálculo."
                ));
            } else {
                validWeights.put(problem.getId(), weight);
            }

            Map<UUID, Double> studentGrades = resolveProblemStudentGrades(problem, roleExtrasBySession, warnings);
            gradesByProblemAndStudent.put(problem.getId(), studentGrades);
            if (studentGrades.isEmpty()) {
                openProblemIds.add(problem.getId());
            }
        }

        List<RoomMember> sortedMembers = members.stream()
                .filter(m -> m.getUser() != null && m.getUser().getId() != null)
                .sorted(Comparator.comparing(
                        m -> m.getUser().getName() != null ? m.getUser().getName() : "",
                        String.CASE_INSENSITIVE_ORDER
                ))
                .toList();

        List<StudentReportRow> activeStudents = new ArrayList<>();
        List<WithdrawnStudentRow> withdrawnStudents = new ArrayList<>();

        for (RoomMember member : sortedMembers) {
            UUID studentId = member.getUser().getId();
            String studentName = member.getUser().getName();
            Map<UUID, Double> studentGrades = new LinkedHashMap<>();
            List<UUID> pendingProblemIds = new ArrayList<>();

            BigDecimal weightedSum = BigDecimal.ZERO;
            BigDecimal totalWeight = BigDecimal.ZERO;

            for (Problem problem : problems) {
                UUID problemId = problem.getId();
                Map<UUID, Double> problemGrades = gradesByProblemAndStudent.getOrDefault(problemId, Map.of());
                Double grade = problemGrades.get(studentId);
                if (grade != null) {
                    studentGrades.put(problemId, grade);
                    Double weight = validWeights.get(problemId);
                    if (weight != null && weight > 0.0) {
                        BigDecimal decimalWeight = BigDecimal.valueOf(weight);
                        weightedSum = weightedSum.add(BigDecimal.valueOf(grade).multiply(decimalWeight));
                        totalWeight = totalWeight.add(decimalWeight);
                    }
                } else if (!openProblemIds.contains(problemId)) {
                    pendingProblemIds.add(problemId);
                }
            }

            Double average = totalWeight.signum() > 0
                    ? weightedSum.divide(totalWeight, AVERAGE_SCALE, RoundingMode.HALF_UP).doubleValue()
                    : null;
            if (member.isActive()) {
                activeStudents.add(new StudentReportRow(
                        studentId,
                        studentName,
                        studentGrades,
                        average,
                        pendingProblemIds
                ));
            } else if (!studentGrades.isEmpty()) {
                withdrawnStudents.add(new WithdrawnStudentRow(
                        studentId,
                        studentName,
                        member.getUnlinkedAt(),
                        studentGrades,
                        average
                ));
            }
        }

        return new ClassReportResponse(
                room.getId(),
                room.getName(),
                problemSummaries,
                activeStudents,
                openProblemIds,
                withdrawnStudents,
                warnings
        );
    }

    @Transactional(readOnly = true)
    public ProblemReportResponse generateProblemReport(UUID roomId, UUID problemId, UUID tutorId) {
        Room room = requireRoomOwnedByTutor(roomId, tutorId);

        List<Problem> problems = problemRepository.findAllByRoomIdOrderByCreatedAtAsc(roomId);
        Problem target = problems.stream()
                .filter(p -> problemId.equals(p.getId()))
                .findFirst()
                .orElseGet(() -> problemRepository.findById(problemId)
                        .filter(p -> p.getRoom() != null && roomId.equals(p.getRoom().getId()))
                        .orElseThrow(() -> new ResourceNotFoundException("Problema não encontrado")));

        Double weight = target.getWeight() != null ? target.getWeight() : 1.0;
        ProblemSummary summary = new ProblemSummary(target.getId(), target.getTitle(), weight);
        List<ReportWarning> warnings = new ArrayList<>();

        if (Double.isNaN(weight) || Double.isInfinite(weight) || weight < 0.0) {
            warnings.add(new ReportWarning(
                    ReportWarning.INVALID_WEIGHT,
                    target.getId(),
                    null,
                    "Peso inválido no " + target.getTitle() + ": o problema foi desconsiderado no cálculo."
            ));
        }

        Map<UUID, Map<UUID, Double>> roleExtrasBySession = loadRoleExtrasBySession(roomId);
        Map<UUID, Double> gradesByStudent = resolveProblemStudentGrades(target, roleExtrasBySession, warnings);

        boolean open = gradesByStudent.isEmpty();
        List<RoomMember> members = roomMemberRepository.findAllRelevantStudentsByRoomId(roomId);
        List<StudentGradeRow> studentRows = new ArrayList<>();
        double sum = 0.0;
        int count = 0;

        for (RoomMember member : members) {
            if (!member.isActive() || member.getUser() == null) {
                continue;
            }
            UUID studentId = member.getUser().getId();
            Double grade = gradesByStudent.get(studentId);
            boolean pending = !open && grade == null;
            studentRows.add(new StudentGradeRow(studentId, member.getUser().getName(), grade, pending));
            if (grade != null) {
                sum += grade;
                count++;
            }
        }

        Double classAverage = count > 0
                ? BigDecimal.valueOf(sum / count).setScale(AVERAGE_SCALE, RoundingMode.HALF_UP).doubleValue()
                : null;
        return new ProblemReportResponse(
                room.getId(),
                room.getName(),
                summary,
                open,
                studentRows,
                classAverage,
                warnings
        );
    }

    @Transactional(readOnly = true)
    public SessionReportResponse generateSessionReport(UUID roomId, UUID sessionId, UUID tutorId) {
        Room room = requireRoomOwnedByTutor(roomId, tutorId);

        if (tutoringSessionRepository == null) {
            throw new ResourceNotFoundException("Sessão não encontrada");
        }

        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .filter(s -> s.getProblem() != null
                        && s.getProblem().getRoom() != null
                        && roomId.equals(s.getProblem().getRoom().getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada"));

        Problem problem = session.getProblem();
        Double weight = problem.getWeight() != null ? problem.getWeight() : 1.0;
        ProblemSummary summary = new ProblemSummary(problem.getId(), problem.getTitle(), weight);
        List<ReportWarning> warnings = new ArrayList<>();

        Map<UUID, Double> evalGrades = new LinkedHashMap<>();
        if (sessionStudentEvaluationRepository != null) {
            for (SessionStudentEvaluation eval : sessionStudentEvaluationRepository.findBySessionId(sessionId)) {
                if (eval.getStudent() != null && eval.getCalculatedGrade() != null) {
                    evalGrades.put(eval.getStudent().getId(), eval.getCalculatedGrade());
                }
            }
        }

        Map<UUID, Double> fallbackGrades = resolveProblemStudentGrades(problem, loadRoleExtrasBySession(roomId), warnings);

        List<RoomMember> members = roomMemberRepository.findAllRelevantStudentsByRoomId(roomId);
        List<SessionStudentRow> studentRows = new ArrayList<>();

        for (RoomMember member : members) {
            if (!member.isActive() || member.getUser() == null) {
                continue;
            }
            UUID studentId = member.getUser().getId();
            Optional<Attendance> attendanceOpt = attendanceRepository != null
                    ? attendanceRepository.findBySessionIdAndStudentId(sessionId, studentId)
                    : Optional.empty();

            Double sessionGrade = evalGrades.get(studentId);
            if (sessionGrade != null) {
                double extra = sessionRoleAssignmentRepository != null
                        ? sessionRoleAssignmentRepository.findBySessionIdAndStudentId(sessionId, studentId)
                                .map(SessionRoleAssignment::getExtraGrade)
                                .orElse(0.0)
                        : 0.0;
                sessionGrade = clampAndRound(sessionGrade + extra);
            } else {
                sessionGrade = fallbackGrades.get(studentId);
            }

            studentRows.add(new SessionStudentRow(
                    studentId,
                    member.getUser().getName(),
                    attendanceOpt.map(Attendance::getStatus).orElse(null),
                    attendanceOpt.map(Attendance::getRecordedAt).orElse(null),
                    sessionGrade
            ));
        }

        return new SessionReportResponse(
                room.getId(),
                room.getName(),
                session.getId(),
                summary,
                studentRows,
                warnings
        );
    }

    private Map<UUID, Map<UUID, Double>> loadRoleExtrasBySession(UUID roomId) {
        Map<UUID, Map<UUID, Double>> map = new LinkedHashMap<>();
        if (sessionRoleAssignmentRepository == null) {
            return map;
        }
        List<SessionRoleAssignment> assignments = sessionRoleAssignmentRepository.findAllInRoom(roomId);
        if (assignments == null) {
            return map;
        }
        for (SessionRoleAssignment a : assignments) {
            if (a.getSession() == null || a.getStudent() == null || a.getExtraGrade() == null) {
                continue;
            }
            map.computeIfAbsent(a.getSession().getId(), k -> new LinkedHashMap<>())
                    .put(a.getStudent().getId(), a.getExtraGrade());
        }
        return map;
    }

    /**
     * Resolve a nota final de cada aluno em um problema combinando:
     * 1. Avaliações de sessão (Tabela de Desempenho + nota extra de papel)
     * 2. Autoavaliação (respeitando ajuste moderado pelo tutor)
     * 3. Avaliação entre pares (média das notas recebidas dos colegas)
     * 4. Fallback para feedbacks registrados (priorizando feedback individual sobre lote da turma)
     */
    private Map<UUID, Double> resolveProblemStudentGrades(
            Problem problem,
            Map<UUID, Map<UUID, Double>> roleExtrasBySession,
            List<ReportWarning> warnings
    ) {
        Map<UUID, Double> feedbackIndividualGrades = new LinkedHashMap<>();
        Map<UUID, Double> feedbackClassGrades = new LinkedHashMap<>();
        List<Feedback> feedbacks = feedbackRepository.findByProblemId(problem.getId());
        if (feedbacks != null) {
            for (Feedback feedback : feedbacks) {
                if (feedback.getStudent() == null || feedback.getStudent().getId() == null) {
                    continue;
                }
                UUID studentId = feedback.getStudent().getId();
                Double grade = feedback.getGrade();
                if (grade == null) {
                    continue;
                }
                if (Double.isNaN(grade) || Double.isInfinite(grade) || grade < 0.0 || grade > 10.0) {
                    warnings.add(new ReportWarning(
                            ReportWarning.INVALID_GRADE,
                            problem.getId(),
                            studentId,
                            "Nota inválida para o aluno no " + problem.getTitle() + ": a nota foi desconsiderada no cálculo."
                    ));
                    continue;
                }
                if ("CLASS".equals(feedback.getTargetType())) {
                    feedbackClassGrades.put(studentId, grade);
                } else {
                    feedbackIndividualGrades.put(studentId, grade);
                }
            }
        }

        // Notas de tabela de desempenho por sessão + nota extra de papel
        Map<UUID, List<Double>> sessionPerfGrades = new LinkedHashMap<>();
        if (sessionStudentEvaluationRepository != null) {
            List<SessionStudentEvaluation> evals = sessionStudentEvaluationRepository.findBySessionProblemId(problem.getId());
            if (evals != null) {
                for (SessionStudentEvaluation eval : evals) {
                    if (eval.getStudent() == null || eval.getCalculatedGrade() == null) {
                        continue;
                    }
                    UUID studentId = eval.getStudent().getId();
                    UUID sessId = eval.getSession() != null ? eval.getSession().getId() : null;
                    double extra = sessId != null
                            ? roleExtrasBySession.getOrDefault(sessId, Map.of()).getOrDefault(studentId, 0.0)
                            : 0.0;
                    double effective = clampAndRound(eval.getCalculatedGrade() + extra);
                    sessionPerfGrades.computeIfAbsent(studentId, k -> new ArrayList<>()).add(effective);
                }
            }
        }

        // Autoavaliações e avaliações entre pares
        Map<UUID, Double> selfGrades = new LinkedHashMap<>();
        Map<UUID, List<Double>> peerGrades = new LinkedHashMap<>();
        if (assessmentRepository != null) {
            List<Assessment> problemAssessments = assessmentRepository.findByProblemId(problem.getId());
            if (problemAssessments != null) {
                for (Assessment a : problemAssessments) {
                    if (a.getEvaluator() == null || a.getTarget() == null) {
                        continue;
                    }
                    UUID evalId = a.getEvaluator().getId();
                    UUID targetId = a.getTarget().getId();
                    if (evalId.equals(targetId)) {
                        Double score = Boolean.TRUE.equals(a.getModifiedByTutor()) && a.getAdjustedGrade() != null
                                ? a.getAdjustedGrade()
                                : a.getScore();
                        if (score != null) {
                            selfGrades.put(targetId, score);
                        }
                    } else if (a.getScore() != null) {
                        peerGrades.computeIfAbsent(targetId, k -> new ArrayList<>()).add(a.getScore());
                    }
                }
            }
        }

        Set<UUID> allStudentIds = new LinkedHashSet<>();
        allStudentIds.addAll(sessionPerfGrades.keySet());
        allStudentIds.addAll(selfGrades.keySet());
        allStudentIds.addAll(peerGrades.keySet());
        allStudentIds.addAll(feedbackIndividualGrades.keySet());
        allStudentIds.addAll(feedbackClassGrades.keySet());

        Map<UUID, Double> finalGrades = new LinkedHashMap<>();
        for (UUID studentId : allStudentIds) {
            Double perfAvg = averageOf(sessionPerfGrades.get(studentId));
            Double selfScore = selfGrades.get(studentId);
            Double peerAvg = averageOf(peerGrades.get(studentId));

            Double computed;
            if (perfAvg != null) {
                if (selfScore != null && peerAvg != null) {
                    computed = clampAndRound(perfAvg * 0.60 + selfScore * 0.20 + peerAvg * 0.20);
                } else if (selfScore != null) {
                    computed = clampAndRound(perfAvg * 0.70 + selfScore * 0.30);
                } else if (peerAvg != null) {
                    computed = clampAndRound(perfAvg * 0.80 + peerAvg * 0.20);
                } else {
                    computed = clampAndRound(perfAvg);
                }
            } else if (selfScore != null) {
                computed = peerAvg != null
                        ? clampAndRound(selfScore * 0.70 + peerAvg * 0.30)
                        : clampAndRound(selfScore);
            } else if (peerAvg != null) {
                computed = clampAndRound(peerAvg);
            } else if (feedbackIndividualGrades.containsKey(studentId)) {
                computed = feedbackIndividualGrades.get(studentId);
            } else {
                computed = feedbackClassGrades.get(studentId);
            }

            if (computed != null) {
                finalGrades.put(studentId, computed);
            }
        }
        return finalGrades;
    }

    private Double averageOf(List<Double> values) {
        if (values == null || values.isEmpty()) {
            return null;
        }
        double sum = 0.0;
        for (Double v : values) {
            sum += v;
        }
        return sum / values.size();
    }

    private double clampAndRound(double value) {
        double clamped = Math.max(0.0, Math.min(10.0, value));
        return BigDecimal.valueOf(clamped).setScale(AVERAGE_SCALE, RoundingMode.HALF_UP).doubleValue();
    }

    private Room requireRoomOwnedByTutor(UUID roomId, UUID tutorId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Sala não encontrada"));
        if (room.getTutor() == null || room.getTutor().getId() == null || !room.getTutor().getId().equals(tutorId)) {
            throw new AccessDeniedException("Apenas o tutor responsável pela sala pode emitir o relatório.");
        }
        return room;
    }
}
