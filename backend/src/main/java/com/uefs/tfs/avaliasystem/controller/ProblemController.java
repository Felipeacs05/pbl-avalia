package com.uefs.tfs.avaliasystem.controller;

import com.uefs.tfs.avaliasystem.dto.ProblemRequest;
import com.uefs.tfs.avaliasystem.dto.ProblemResponse;
import com.uefs.tfs.avaliasystem.service.ProblemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class ProblemController {

    private final ProblemService problemService;

    public ProblemController(ProblemService problemService) {
        this.problemService = problemService;
    }

    @PreAuthorize("@roomSecurity.isOwner(#roomId, authentication)")
    @PostMapping({"/rooms/{roomId}/problems", "/disciplines/{roomId}/problems"})
    public ResponseEntity<ProblemResponse> createProblem(
            @PathVariable UUID roomId,
            @Valid @RequestBody ProblemRequest request,
            Principal principal) {
        UUID userId = UUID.fromString(principal.getName());
        ProblemResponse response = problemService.createProblem(roomId, request, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PreAuthorize("@roomSecurity.isProblemRoomMemberOrOwner(#id, authentication)")
    @GetMapping("/problems/{id}")
    public ResponseEntity<ProblemResponse> getProblem(@PathVariable UUID id, Principal principal) {
        UUID userId = principal != null ? UUID.fromString(principal.getName()) : null;
        ProblemResponse response = problemService.getProblem(id, userId);
        return ResponseEntity.ok(response);
    }
        
    @PutMapping("/problems/{id}")
    public ResponseEntity<ProblemResponse> updateProblem(
            @PathVariable UUID id,
            @Valid @RequestBody ProblemRequest request,
            Principal principal) {
        UUID userId = UUID.fromString(principal.getName());
        ProblemResponse response = problemService.updateProblem(id, request, userId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/problems/{id}")
    public ResponseEntity<Void> deleteProblem(
            @PathVariable UUID id,
            Principal principal) {
        UUID userId = UUID.fromString(principal.getName());
        problemService.deleteProblem(id, userId);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("@roomSecurity.isRoomMemberOrOwner(#roomId, authentication)")
    @GetMapping({"/rooms/{roomId}/problems", "/disciplines/{roomId}/problems"})
    public ResponseEntity<List<ProblemResponse>> listProblems(@PathVariable UUID roomId, Principal principal) {
        UUID userId = principal != null ? UUID.fromString(principal.getName()) : null;
        List<ProblemResponse> response = problemService.listProblems(roomId, userId);
        return ResponseEntity.ok(response);
    }
}