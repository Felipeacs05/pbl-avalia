package com.uefs.tfs.avaliasystem.dto;

import com.uefs.tfs.avaliasystem.model.Role;

import java.util.UUID;

public record RoomMemberResponse(
        UUID id,
        String name,
        Role role,
        String avatarUrl
) {
    public RoomMemberResponse(UUID id, String name, Role role) {
        this(id, name, role, null);
    }
}
