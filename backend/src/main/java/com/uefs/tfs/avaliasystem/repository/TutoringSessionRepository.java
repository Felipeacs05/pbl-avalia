package com.uefs.tfs.avaliasystem.repository;

import com.uefs.tfs.avaliasystem.model.TutoringSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface TutoringSessionRepository extends JpaRepository<TutoringSession, UUID> {
    boolean existsByIdAndProblemRoomTutorId(UUID sessionId, UUID tutorId);
    java.util.List<TutoringSession> findAllByProblemId(UUID problemId);

    @Query("""
            SELECT CASE WHEN COUNT(DISTINCT ts) > 0 THEN true ELSE false END
            FROM TutoringSession ts
            JOIN ts.problem p
            JOIN p.room r
            LEFT JOIN RoomMember rm ON rm.room = r
            WHERE ts.id = :sessionId
              AND (
                  r.tutor.id = :userId
                  OR (rm.user.id = :userId AND rm.active = true)
              )
            """)
    boolean existsByIdAndProblemRoomTutorOrActiveMember(
            @Param("sessionId") UUID sessionId,
            @Param("userId") UUID userId
    );
}
