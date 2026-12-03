package com.uefs.tfs.avaliasystem.service;

import com.uefs.tfs.avaliasystem.dto.EvaluationReleaseRequest;
import com.uefs.tfs.avaliasystem.dto.EvaluationStatusResponse;
import com.uefs.tfs.avaliasystem.exception.ProblemNotFoundException;
import com.uefs.tfs.avaliasystem.model.Problem;
import com.uefs.tfs.avaliasystem.repository.PerformanceTableRepository;
import com.uefs.tfs.avaliasystem.repository.ProblemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AssessmentReleaseService {
    private final ProblemRepository problemRepository;

    @Autowired(required = false)
    private PerformanceTableRepository performanceTableRepository;

    @Transactional(readOnly = true)
    public EvaluationStatusResponse getEvaluationStatus(UUID problemId) {
        Problem p = problemRepository.findById(problemId)
                .orElseThrow(() -> new IllegalArgumentException("Problema não encontrado."));

        boolean selfReleased = Boolean.TRUE.equals(p.getSelfAssessmentReleased());
        boolean peerReleased = Boolean.TRUE.equals(p.getPeerAssessmentReleased());

        List<String> activeTypes = new ArrayList<>();
        if (selfReleased) activeTypes.add("self_evaluation");
        if (peerReleased) activeTypes.add("peer_evaluation");

        String activeType = activeTypes.isEmpty() ? null : activeTypes.get(0);
        boolean isReleased = !activeTypes.isEmpty();

        return new EvaluationStatusResponse(
                p.getId(),
                activeType,
                activeTypes,
                isReleased,
                selfReleased,
                peerReleased
        );
    }

    @Transactional
    public EvaluationStatusResponse releaseEvaluation(UUID problemId, UUID tutorId, EvaluationReleaseRequest request) {
        Problem p = problemRepository.findById(problemId)
                .orElseThrow(() -> new IllegalArgumentException("Problema não encontrado."));

        if (!p.getRoom().getTutor().getId().equals(tutorId)) {
            throw new AccessDeniedException("Apenas o tutor pode alterar a liberação das avaliações.");
        }

        String type = request.getType();
        boolean keepOthers = Boolean.TRUE.equals(request.getKeepOthers());

        if (type == null) {
            if (!keepOthers) {
                p.setSelfAssessmentReleased(false);
                p.setPeerAssessmentReleased(false);
            }
        } else if ("self_evaluation".equalsIgnoreCase(type) || "SELF".equalsIgnoreCase(type)) {
            p.setSelfAssessmentReleased(true);
            if (!keepOthers) {
                p.setPeerAssessmentReleased(false);
            }
        } else if ("peer_evaluation".equalsIgnoreCase(type) || "PEER".equalsIgnoreCase(type)) {
            p.setPeerAssessmentReleased(true);
            if (!keepOthers) {
                p.setSelfAssessmentReleased(false);
            }
        }

        problemRepository.save(p);
        syncPerformanceTableFlags(problemId, Boolean.TRUE.equals(p.getSelfAssessmentReleased()), Boolean.TRUE.equals(p.getPeerAssessmentReleased()));
        return getEvaluationStatus(problemId);
    }

    @Transactional
    public Problem toggleSelfAssessment(UUID problemId, UUID tutorId) {
        Problem p = problemRepository.findById(problemId)
                .orElseThrow(() -> new ProblemNotFoundException("Problem not found"));
        if (!p.getRoom().getTutor().getId().equals(tutorId)) {
            throw new AccessDeniedException("Apenas o tutor pode alterar a liberação da autoavaliação.");
        }
        boolean isCurrentlyReleased = Boolean.TRUE.equals(p.getSelfAssessmentReleased());
        p.setSelfAssessmentReleased(!isCurrentlyReleased);
        Problem saved = problemRepository.save(p);
        if (Boolean.TRUE.equals(saved.getSelfAssessmentReleased())) {
            syncPerformanceTableFlags(problemId, true, null);
        }
        return saved;
    }

    @Transactional
    public Problem togglePeerAssessment(UUID problemId, UUID tutorId) {
        Problem p = problemRepository.findById(problemId)
                .orElseThrow(() -> new ProblemNotFoundException("Problem not found"));
        if (!p.getRoom().getTutor().getId().equals(tutorId)) {
            throw new AccessDeniedException("Apenas o tutor pode alterar a liberação da avaliação por pares.");
        }
        boolean isCurrentlyReleased = Boolean.TRUE.equals(p.getPeerAssessmentReleased());
        p.setPeerAssessmentReleased(!isCurrentlyReleased);
        Problem saved = problemRepository.save(p);
        if (Boolean.TRUE.equals(saved.getPeerAssessmentReleased())) {
            syncPerformanceTableFlags(problemId, null, true);
        }
        return saved;
    }

    /**
     * Quando o tutor libera explicitamente autoavaliação ou pares no problema,
     * mantém o pré-set da tabela de desempenho sincronizado para não contradizer a liberação manual.
     */
    private void syncPerformanceTableFlags(UUID problemId, Boolean selfReleased, Boolean peerReleased) {
        if (performanceTableRepository == null) return;
        performanceTableRepository.findFirstByProblemId(problemId).ifPresent(table -> {
            boolean changed = false;
            if (Boolean.TRUE.equals(selfReleased) && Boolean.FALSE.equals(table.getSelfAssessmentEnabled())) {
                table.setSelfAssessmentEnabled(true);
                changed = true;
            }
            if (Boolean.TRUE.equals(peerReleased) && Boolean.FALSE.equals(table.getPeerAssessmentEnabled())) {
                table.setPeerAssessmentEnabled(true);
                changed = true;
            }
            if (changed) {
                performanceTableRepository.save(table);
            }
        });
    }
}
