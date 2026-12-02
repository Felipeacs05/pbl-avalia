package com.uefs.tfs.avaliasystem.repository;

import com.uefs.tfs.avaliasystem.model.Problem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProblemRepository extends JpaRepository<Problem, UUID> {

    List<Problem> findAllByRoomIdOrderByCreatedAtAsc(UUID roomId);

    @Query("""
            SELECT CASE WHEN COUNT(DISTINCT p) > 0 THEN true ELSE false END
            FROM Problem p
            JOIN p.room r
            LEFT JOIN RoomMember rm ON rm.room = r
            WHERE p.id = :problemId
              AND (
                  r.tutor.id = :userId
                  OR (rm.user.id = :userId AND rm.active = true)
              )
            """)
    boolean existsByIdAndRoomTutorOrActiveMember(
            @Param("problemId") UUID problemId,
            @Param("userId") UUID userId
    );

}
