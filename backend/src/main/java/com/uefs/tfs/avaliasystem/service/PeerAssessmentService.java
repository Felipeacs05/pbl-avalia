package com.uefs.tfs.avaliasystem.service;

import com.uefs.tfs.avaliasystem.dto.AssessmentRequest;
import com.uefs.tfs.avaliasystem.model.Assessment;
import com.uefs.tfs.avaliasystem.model.GroupMember;
import com.uefs.tfs.avaliasystem.model.Problem;
import com.uefs.tfs.avaliasystem.model.RoomMember;
import com.uefs.tfs.avaliasystem.model.User;
import com.uefs.tfs.avaliasystem.repository.AssessmentRepository;
import com.uefs.tfs.avaliasystem.repository.GroupMemberRepository;
import com.uefs.tfs.avaliasystem.repository.ProblemRepository;
import com.uefs.tfs.avaliasystem.repository.RoomMemberRepository;
import com.uefs.tfs.avaliasystem.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PeerAssessmentService {
    private final ProblemRepository problemRepository;
    private final AssessmentRepository assessmentRepository;
    private final UserRepository userRepository;
    private final RoomMemberRepository roomMemberRepository;

    @Autowired(required = false)
    private GroupMemberRepository groupMemberRepository;

    @Transactional
    public void submitPeerAssessments(UUID problemId, UUID evaluatorId, List<AssessmentRequest> requests) {
        Problem p = problemRepository.findById(problemId)
                .orElseThrow(() -> new IllegalArgumentException("Problem not found"));
        if (!Boolean.TRUE.equals(p.getPeerAssessmentReleased())) {
            throw new AccessDeniedException("A avaliação por pares está fechada no momento.");
        }

        UUID roomId = p.getRoom().getId();
        RoomMember evaluatorMember = roomMemberRepository.findByRoomIdAndUserId(roomId, evaluatorId)
            .orElseThrow(() -> new AccessDeniedException("Evaluator not in room"));

        if (!evaluatorMember.isActive()) {
            throw new AccessDeniedException("O avaliador não está ativo na sala.");
        }

        Optional<GroupMember> evaluatorGroup = groupMemberRepository != null
                ? groupMemberRepository.findByGroupRoomIdAndUserId(roomId, evaluatorId)
                : Optional.empty();

        User evaluator = userRepository.findById(evaluatorId)
                .orElseThrow(() -> new IllegalArgumentException("Evaluator not found"));

        for (AssessmentRequest req : requests) {
            if (req == null || req.targetId() == null) {
                throw new IllegalArgumentException("Target student is required");
            }
            if (req.targetId().equals(evaluatorId)) {
                throw new IllegalArgumentException("Não é possível fazer avaliação por pares de si mesmo.");
            }

            RoomMember targetMember = roomMemberRepository.findByRoomIdAndUserId(roomId, req.targetId())
                .orElseThrow(() -> new AccessDeniedException("Target not in room"));

            if (!targetMember.isActive()) {
                throw new AccessDeniedException("Target is not active");
            }

            if (groupMemberRepository != null) {
                Optional<GroupMember> targetGroup = groupMemberRepository.findByGroupRoomIdAndUserId(roomId, req.targetId());
                if (evaluatorGroup.isPresent() || targetGroup.isPresent()) {
                    if (evaluatorGroup.isEmpty() || targetGroup.isEmpty()
                            || !evaluatorGroup.get().getGroup().getId().equals(targetGroup.get().getGroup().getId())) {
                        throw new AccessDeniedException("Target is not in the same group");
                    }
                }
            }

            if (evaluatorMember.getTeam() != null &&
                (targetMember.getTeam() == null || !targetMember.getTeam().getId().equals(evaluatorMember.getTeam().getId()))) {
                throw new AccessDeniedException("O aluno avaliado não pertence ao mesmo grupo.");
            }

            User target = userRepository.findById(req.targetId())
                    .orElseThrow(() -> new IllegalArgumentException("Target not found"));

            Assessment a = assessmentRepository.findByProblemIdAndEvaluatorIdAndTargetId(problemId, evaluatorId, req.targetId())
                .orElse(new Assessment());
            if (Boolean.TRUE.equals(a.getModifiedByTutor())) {
                throw new AccessDeniedException("Avaliação já ajustada pelo tutor não pode ser alterada");
            }

            a.setProblem(p);
            a.setEvaluator(evaluator);
            a.setTarget(target);
            a.setScore(req.score());
            a.setComment(req.comment());
            assessmentRepository.save(a);
        }
    }
}
