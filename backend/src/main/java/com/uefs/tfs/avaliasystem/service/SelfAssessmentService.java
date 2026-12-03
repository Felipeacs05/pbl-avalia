package com.uefs.tfs.avaliasystem.service;

import com.uefs.tfs.avaliasystem.dto.AssessmentRequest;
import com.uefs.tfs.avaliasystem.model.Assessment;
import com.uefs.tfs.avaliasystem.model.Problem;
import com.uefs.tfs.avaliasystem.model.RoomMember;
import com.uefs.tfs.avaliasystem.model.User;
import com.uefs.tfs.avaliasystem.repository.AssessmentRepository;
import com.uefs.tfs.avaliasystem.repository.ProblemRepository;
import com.uefs.tfs.avaliasystem.repository.RoomMemberRepository;
import com.uefs.tfs.avaliasystem.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SelfAssessmentService {
    private final ProblemRepository problemRepository;
    private final AssessmentRepository assessmentRepository;
    private final UserRepository userRepository;

    @Autowired(required = false)
    private RoomMemberRepository roomMemberRepository;

    @Transactional
    public void submitSelfAssessment(UUID problemId, UUID studentId, AssessmentRequest request) {
        Problem p = problemRepository.findById(problemId)
                .orElseThrow(() -> new IllegalArgumentException("Problem not found"));
        if (!Boolean.TRUE.equals(p.getSelfAssessmentReleased())) {
            throw new AccessDeniedException("A autoavaliação está fechada no momento.");
        }
        if (roomMemberRepository != null && p.getRoom() != null && p.getRoom().getId() != null) {
            boolean isActiveMember = roomMemberRepository.findByRoomIdAndUserId(p.getRoom().getId(), studentId)
                    .map(RoomMember::isActive)
                    .orElse(false);
            if (!isActiveMember) {
                throw new AccessDeniedException("Aluno não possui vínculo ativo com a sala");
            }
        }
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));

        Assessment a = assessmentRepository.findByProblemIdAndEvaluatorIdAndTargetId(problemId, studentId, studentId)
            .orElse(new Assessment());
        if (Boolean.TRUE.equals(a.getModifiedByTutor())) {
            throw new AccessDeniedException("Avaliação já ajustada pelo tutor não pode ser alterada");
        }

        a.setProblem(p);
        a.setEvaluator(student);
        a.setTarget(student);
        a.setScore(request.score());
        a.setComment(request.comment());
        assessmentRepository.save(a);
    }
}
