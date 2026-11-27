package com.uefs.tfs.avaliasystem.repository;

import com.uefs.tfs.avaliasystem.model.SessionStudentEvaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SessionStudentEvaluationRepository extends JpaRepository<SessionStudentEvaluation, UUID> {
    Optional<SessionStudentEvaluation> findBySessionIdAndStudentId(UUID sessionId, UUID studentId);
    List<SessionStudentEvaluation> findBySessionId(UUID sessionId);
    List<SessionStudentEvaluation> findBySessionIdAndGradePublishedTrue(UUID sessionId);
    List<SessionStudentEvaluation> findBySessionProblemId(UUID problemId);
}
