package com.uefs.tfs.avaliasystem.controller;

import com.uefs.tfs.avaliasystem.service.TutoringSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class TutoringSessionController {

    private final TutoringSessionService tutoringSessionService;

    @PostMapping("/problems/{problemId}/sessions")
    public ResponseEntity<Map<String, Object>> startSession(
            @PathVariable UUID problemId,
            Principal principal
    ) {
        UUID tutorId = UUID.fromString(principal.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(tutoringSessionService.startSession(problemId, tutorId));
    }

    @PostMapping("/sessions/{sessionId}/end")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    public ResponseEntity<Map<String, Object>> endSession(@PathVariable UUID sessionId) {
        return ResponseEntity.ok(tutoringSessionService.endSession(sessionId));
    }

    @PostMapping("/sessions/{sessionId}/close")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    public ResponseEntity<Map<String, Object>> closeSession(@PathVariable UUID sessionId) {
        return ResponseEntity.ok(tutoringSessionService.endSession(sessionId));
    }

    @PutMapping("/sessions/{sessionId}/students/{studentId}/tags")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    public ResponseEntity<Void> updateStudentTags(
            @PathVariable UUID sessionId,
            @PathVariable UUID studentId,
            @RequestBody List<String> tags
    ) {
        tutoringSessionService.updateStudentTags(sessionId, studentId, tags);
        return ResponseEntity.ok().build();
    }

    private void requireRoomMemberOrOwner(UUID roomId, Principal principal) {
        UUID requesterId = UUID.fromString(principal.getName());
        if (!roomRepository.existsByIdAndTutorOrActiveMember(roomId, requesterId)) {
            throw new SecurityException("Apenas o tutor ou membros ativos da sala podem visualizar os dados desta sessão.");
        }
    }

    @GetMapping("/problems/{problemId}/sessions")
    @PreAuthorize("@roomSecurity.isProblemRoomMemberOrOwner(#problemId, authentication)")
    public ResponseEntity<List<Map<String, Object>>> listSessions(@PathVariable UUID problemId) {
        return ResponseEntity.ok(tutoringSessionService.listSessions(problemId));
    }

    @GetMapping("/sessions/{sessionId}")
    @PreAuthorize("@roomSecurity.isSessionRoomMemberOrOwner(#sessionId, authentication)")
    public ResponseEntity<Map<String, Object>> getSession(@PathVariable UUID sessionId) {
        return ResponseEntity.ok(tutoringSessionService.getSession(sessionId));
    }

    @GetMapping("/sessions/{sessionId}/self-evaluations")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    public ResponseEntity<List<Map<String, Object>>> getSessionSelfEvaluations(@PathVariable UUID sessionId) {
        return ResponseEntity.ok(tutoringSessionService.getSessionSelfEvaluations(sessionId));
    }

    @GetMapping("/sessions/{sessionId}/evaluations/{studentId}")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    public ResponseEntity<Map<String, Object>> getStudentEvaluation(
            @PathVariable UUID sessionId,
            @PathVariable UUID studentId
    ) {
        return ResponseEntity.ok(tutoringSessionService.getStudentEvaluation(sessionId, studentId));
    }

    @PutMapping("/sessions/{sessionId}/evaluations/{studentId}")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    public ResponseEntity<Map<String, Object>> saveStudentEvaluation(
            @PathVariable UUID sessionId,
            @PathVariable UUID studentId,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.ok(tutoringSessionService.saveStudentEvaluation(sessionId, studentId, body));
    }

    @GetMapping("/sessions/{sessionId}/grades/status")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    public ResponseEntity<Map<String, Object>> getGradesStatus(@PathVariable UUID sessionId) {
        return ResponseEntity.ok(tutoringSessionService.getGradesStatus(sessionId));
    }

    @PostMapping("/sessions/{sessionId}/grades/publish")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    public ResponseEntity<Map<String, Object>> publishGrades(
            @PathVariable UUID sessionId,
            @RequestBody(required = false) Map<String, List<String>> body
    ) {
        return ResponseEntity.ok(tutoringSessionService.publishGrades(sessionId, body));
    }

    @PostMapping("/sessions/{sessionId}/grades/unpublish")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication)")
    public ResponseEntity<Map<String, Object>> unpublishGrades(
            @PathVariable UUID sessionId,
            @RequestBody(required = false) Map<String, List<String>> body
    ) {
        return ResponseEntity.ok(tutoringSessionService.unpublishGrades(sessionId, body));
    }

    @GetMapping("/sessions/{sessionId}/students/{studentId}/summary")
    @PreAuthorize("@roomSecurity.isSessionRoomOwner(#sessionId, authentication) or (@roomSecurity.isSessionRoomMemberOrOwner(#sessionId, authentication) and #studentId.toString().equals(authentication.name))")
    public ResponseEntity<Map<String, Object>> getStudentSessionSummary(
            @PathVariable UUID sessionId,
            @PathVariable UUID studentId,
            Principal principal
    ) {
        String requesterName = principal != null ? principal.getName() : null;
        return ResponseEntity.ok(tutoringSessionService.getStudentSessionSummary(sessionId, studentId, requesterName));
    }
}
