package com.uefs.tfs.avaliasystem.service;

import com.uefs.tfs.avaliasystem.dto.BehaviorRecordRequest;
import com.uefs.tfs.avaliasystem.dto.BehaviorRecordResponse;
import com.uefs.tfs.avaliasystem.dto.BehaviorTagResponse;
import com.uefs.tfs.avaliasystem.exception.ResourceNotFoundException;
import com.uefs.tfs.avaliasystem.model.BehaviorRecord;
import com.uefs.tfs.avaliasystem.model.BehaviorTag;
import com.uefs.tfs.avaliasystem.model.Room;
import com.uefs.tfs.avaliasystem.model.TutoringSession;
import com.uefs.tfs.avaliasystem.model.User;
import com.uefs.tfs.avaliasystem.repository.BehaviorRecordRepository;
import com.uefs.tfs.avaliasystem.repository.BehaviorTagRepository;
import com.uefs.tfs.avaliasystem.repository.RoomMemberRepository;
import com.uefs.tfs.avaliasystem.repository.RoomRepository;
import com.uefs.tfs.avaliasystem.repository.TutoringSessionRepository;
import com.uefs.tfs.avaliasystem.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BehaviorRecordService {

    private final BehaviorRecordRepository behaviorRecordRepository;
    private final BehaviorTagRepository behaviorTagRepository;
    private final TutoringSessionRepository tutoringSessionRepository;
    private final RoomMemberRepository roomMemberRepository;
    private final UserRepository userRepository;
    private final Clock clock;

    @Autowired(required = false)
    private RoomRepository roomRepository;

    private static final List<String> DEFAULT_BEHAVIOR_TAGS = List.of(
            "Uso de celular/notebook fora de contexto",
            "Atraso",
            "Não participação",
            "Participativo",
            "Boa argumentação",
            "Liderança colaborativa"
    );

    @Transactional
    public List<BehaviorTagResponse> listBehaviorTags(UUID roomId) {
        List<BehaviorTag> tags = behaviorTagRepository.findAllByRoomIdOrderByNameAsc(roomId);
        if (tags.isEmpty() && roomRepository != null) {
            roomRepository.findById(roomId).ifPresent(room -> {
                List<BehaviorTag> defaults = DEFAULT_BEHAVIOR_TAGS.stream()
                        .map(tagName -> {
                            BehaviorTag bt = new BehaviorTag();
                            bt.setRoom(room);
                            bt.setName(tagName);
                            return bt;
                        })
                        .toList();
                behaviorTagRepository.saveAll(defaults);
            });
            tags = behaviorTagRepository.findAllByRoomIdOrderByNameAsc(roomId);
        }
        return tags.stream()
                .map(tag -> new BehaviorTagResponse(tag.getId(), tag.getName()))
                .toList();
    }

    @Transactional
    public BehaviorTagResponse createBehaviorTag(UUID roomId, String name, UUID requesterId) {
        String trimmed = name != null ? name.trim() : "";
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("O nome da marcação não pode ser vazio.");
        }
        if (roomRepository == null) {
            throw new IllegalStateException("RoomRepository não disponível.");
        }
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Sala não encontrada."));
        if (room.getTutor() == null || !room.getTutor().getId().equals(requesterId)) {
            throw new AccessDeniedException("Apenas o tutor responsável pela sala pode criar marcações.");
        }
        for (BehaviorTag existing : behaviorTagRepository.findAllByRoomIdOrderByNameAsc(roomId)) {
            if (existing.getName() != null && existing.getName().equalsIgnoreCase(trimmed)) {
                return new BehaviorTagResponse(existing.getId(), existing.getName());
            }
        }
        BehaviorTag tag = new BehaviorTag();
        tag.setRoom(room);
        tag.setName(trimmed);
        BehaviorTag saved = behaviorTagRepository.save(tag);
        return new BehaviorTagResponse(saved.getId(), saved.getName());
    }

    @Transactional(readOnly = true)
    public List<BehaviorTagResponse> listAllBehaviorTags() {
        return behaviorTagRepository.findAll().stream()
                .map(tag -> new BehaviorTagResponse(tag.getId(), tag.getName()))
                .distinct()
                .toList();
    }

    @Transactional
    @PreAuthorize("@tutoringSessionSecurity.requireTutor(#sessionId, #requesterId)")
    public BehaviorRecordResponse createBehaviorRecord(
            UUID sessionId,
            UUID studentId,
            BehaviorRecordRequest request,
            UUID requesterId
    ) {
        TutoringSession session = tutoringSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada."));

        Room room = session.getProblem().getRoom();
        validateContent(request);

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Aluno não encontrado."));

        if (!roomMemberRepository.existsByRoomIdAndUserIdAndActiveTrue(room.getId(), studentId)) {
            throw new IllegalArgumentException("O aluno não possui vínculo ativo com a sala da sessão.");
        }

        BehaviorTag tag = findAndValidateTag(request.getTagId(), room);

        BehaviorRecord record = new BehaviorRecord();
        record.setSession(session);
        record.setStudent(student);
        record.setTag(tag);
        record.setText(request.getText());
        record.setRecordedAt(clock.instant());

        return toResponse(behaviorRecordRepository.save(record));
    }

    private void validateContent(BehaviorRecordRequest request) {
        if (request.getTagId() == null && (request.getText() == null || request.getText().isBlank())) {
            throw new IllegalArgumentException("Informe uma tag ou um texto.");
        }
    }

    private BehaviorTag findAndValidateTag(UUID tagId, Room room) {
        if (tagId == null) {
            return null;
        }

        BehaviorTag tag = behaviorTagRepository.findById(tagId)
                .orElseThrow(() -> new ResourceNotFoundException("Tag de comportamento não encontrada."));

        if (!tag.getRoom().getId().equals(room.getId())) {
            throw new IllegalArgumentException("A tag informada não pertence à sala da sessão.");
        }

        return tag;
    }

    private BehaviorRecordResponse toResponse(BehaviorRecord record) {
        return BehaviorRecordResponse.from(record);
    }
}
