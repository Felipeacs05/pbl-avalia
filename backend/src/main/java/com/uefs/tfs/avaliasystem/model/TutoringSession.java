package com.uefs.tfs.avaliasystem.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "tutoring_sessions")
public class TutoringSession {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    @Column(name = "created_at")
    private Instant createdAt = Instant.now();

    @Column(name = "closed", nullable = false, columnDefinition = "boolean default false")
    private boolean closed = false;

    public TutoringSession(UUID id, Problem problem) {
        this.id = id;
        this.problem = problem;
        this.createdAt = Instant.now();
        this.closed = false;
    }
}
