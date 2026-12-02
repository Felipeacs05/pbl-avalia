package com.uefs.tfs.avaliasystem.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Contrato assumido (US23):
 * DTO para atualização de perfil do usuário.
 * Qualquer campo de identificação (como userId ou email) eventualmente enviado
 * no corpo deve ser sumariamente ignorado pelo Controller/Service, garantindo
 * que a identidade seja resolvida unicamente a partir do token JWT.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record UpdateProfileRequest(
        @NotBlank(message = "O nome é obrigatório.")
        @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres.")
        @Pattern(regexp = "^[^<>]*$", message = "O nome contém caracteres inválidos.")
        String name
) {
    public String getName() {
        return name;
    }
}
