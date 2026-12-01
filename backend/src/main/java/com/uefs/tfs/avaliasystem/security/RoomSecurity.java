package com.uefs.tfs.avaliasystem.security;

import com.uefs.tfs.avaliasystem.repository.ProblemRepository;
import com.uefs.tfs.avaliasystem.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component("roomSecurity")
@RequiredArgsConstructor
public class RoomSecurity {

    private final RoomRepository roomRepository;
    private final ProblemRepository problemRepository;

    public boolean isOwner(UUID roomId, Authentication authentication) {
        //pega o subject to jwt(o qual contem o id do usuario)
        UUID userId = UUID.fromString(authentication.getName());
        //retorna se a sala existe, e se o id do usuário e o mesmo id q ta em tutor_id, na sala.
        return roomRepository.existsByIdAndTutorId(roomId, userId);
    }

    public boolean isRoomMemberOrOwner(UUID roomId, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());
        return roomRepository.existsByIdAndTutorOrActiveMember(roomId, userId);
    }

    public boolean isProblemRoomMemberOrOwner(UUID problemId, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());
        return problemRepository.existsByIdAndRoomTutorOrActiveMember(problemId, userId);
    }

    public boolean isProblemOrRoomMemberOrOwner(UUID targetId, Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());
        return roomRepository.existsByIdAndTutorOrActiveMember(targetId, userId)
                || problemRepository.existsByIdAndRoomTutorOrActiveMember(targetId, userId);
    }

}
