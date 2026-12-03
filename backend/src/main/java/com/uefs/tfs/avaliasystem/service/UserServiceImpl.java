package com.uefs.tfs.avaliasystem.service;

import com.uefs.tfs.avaliasystem.dto.RegisterUserRequest;
import com.uefs.tfs.avaliasystem.dto.DashboardResponse;
import com.uefs.tfs.avaliasystem.dto.LoginResponse;
import com.uefs.tfs.avaliasystem.dto.UserResponse;
import com.uefs.tfs.avaliasystem.exception.EmailNotVerifiedException;
import com.uefs.tfs.avaliasystem.exception.InvalidCredentialsException;
import com.uefs.tfs.avaliasystem.exception.InvalidRegisterException;
import com.uefs.tfs.avaliasystem.exception.ResourceConflictException;
import com.uefs.tfs.avaliasystem.exception.UserNotFoundException;
import com.uefs.tfs.avaliasystem.model.EmailVerificationToken;
import com.uefs.tfs.avaliasystem.model.User;
import com.uefs.tfs.avaliasystem.repository.UserRepository;
import jakarta.mail.MessagingException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.mail.MailException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
public class UserServiceImpl implements UserService {


    private final EmailVerificationService emailVerificationService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private final JwtService jwtService;
    private final Path uploadDir;

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/jpg",
            "image/png"
    );

    @Autowired
    public UserServiceImpl(
            EmailVerificationService emailVerificationService, UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${app.storage.upload-dir:uploads/fotosPerfil}") String uploadDir
    ) {
        this.emailVerificationService = emailVerificationService;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService, EmailVerificationService emailVerificationService) {
        this(emailVerificationService, userRepository, passwordEncoder, jwtService, "uploads/fotosPerfil");
    }

    //pra um teste funcionar
    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder, EmailVerificationService emailVerificationService) {
        this(emailVerificationService, userRepository, passwordEncoder, null, "uploads/fotosPerfil");
    }

    private static final int MIN_PASSWORD_LENGTH = 8;
    private static final int MAX_NAME_LENGTH = 100;
    private static final int MAX_EMAIL_LENGTH = 255;
    private static final String MIN_PASSWORD_MESSAGE = "A senha deve ter no mínimo 8 caracteres.";
    private static final String EMAIL_ALREADY_REGISTERED_MESSAGE = "Este e-mail já está cadastrado.";

    @Override
    public User register(RegisterUserRequest request, MultipartFile photo) throws MessagingException {
        if (request == null || request.getPassword() == null || request.getPassword().isBlank()
                || request.getPassword().length() < MIN_PASSWORD_LENGTH) {
            throw new IllegalArgumentException(MIN_PASSWORD_MESSAGE);
        }

        if (request.getName() != null && request.getName().trim().length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException("O nome deve ter no máximo 100 caracteres.");
        }

        String normalizedEmail = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : null;
        if (normalizedEmail != null && normalizedEmail.length() > MAX_EMAIL_LENGTH) {
            throw new IllegalArgumentException("O e-mail deve ter no máximo 255 caracteres.");
        }

        if (normalizedEmail != null && userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResourceConflictException(EMAIL_ALREADY_REGISTERED_MESSAGE);
        }

        String profilePictureUrl = null;
        Path savedPhotoPath = null;

        if (photo != null && !photo.isEmpty()) {
            if (photo.getSize() > MAX_FILE_SIZE) {
                throw new IllegalArgumentException("arquivos acima de 5MB devem ser rejeitados antes de qualquer persistência");
            }

            String contentType = photo.getContentType() != null
                    ? photo.getContentType().toLowerCase()
                    : "";

            if (photo.getContentType() != null) {
                if (!contentType.equals("image/jpeg") && !contentType.equals("image/jpg") && !contentType.equals("image/png")) {
                    throw new IllegalArgumentException("arquivos que não sejam JPG, PNG ou JPEG devem ser rejeitados");
                }
            }

            String extension = "image/png".equals(contentType) ? ".png" : ".jpg";
            String filename = UUID.randomUUID() + extension;

            try {
                Files.createDirectories(this.uploadDir);
                Path targetPath = this.uploadDir.resolve(filename).normalize();
                try (InputStream inputStream = photo.getInputStream()) {
                    Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
                }
                savedPhotoPath = targetPath;
            } catch (IOException e) {
                throw new IllegalStateException("Falha ao armazenar a foto de perfil no storage", e);
            }

            if (RequestContextHolder.getRequestAttributes() != null) {
                profilePictureUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                        .path("/fotosPerfil/")
                        .path(filename)
                        .toUriString();
            } else {
                profilePictureUrl = "/fotosPerfil/" + filename;
            }
        }

        String encodedPassword = passwordEncoder.encode(request.getPassword());

        User user = new User(request.getName(), normalizedEmail, encodedPassword, profilePictureUrl);

        User savedUser;
        try {
            savedUser = userRepository.save(user);
        } catch (DataIntegrityViolationException ex) {
            if (savedPhotoPath != null) {
                try {
                    Files.deleteIfExists(savedPhotoPath);
                } catch (IOException ignored) {
                }
            }
            throw new ResourceConflictException(EMAIL_ALREADY_REGISTERED_MESSAGE);
        }

        try {
            emailVerificationService.requestEmailVerification(savedUser);
        } catch (MessagingException | MailException ex) {
            log.error("Falha ao enviar e-mail de verificação após cadastro do usuário {}: {}", savedUser.getEmail(), ex.getMessage());
        }

        return savedUser;
    }

    /**
     * TODO (US02 — sprint de implementação): Buscar usuário pelo e-mail,
     * verificar senha com BCrypt, gerar token JWT assinado com expiração de 24 h
     * e retornar {@link LoginResponse}. Lançar
     * {@link com.uefs.tfs.avaliasystem.exception.InvalidCredentialsException}
     * com mensagem genérica em caso de falha (nunca revelar se o e-mail existe).
     */
    @Override
    public LoginResponse login(String email, String password) {
       String cleanEmail = email != null ? email.trim() : "";
       // Tenta busca direta (compatível com mocks/testes existentes) e depois case-insensitive
       User user = userRepository.findByEmail(cleanEmail)
               .or(() -> userRepository.findByEmailIgnoreCase(cleanEmail))
               .orElseThrow(InvalidCredentialsException::new);

        //verifica a senha
       if(!passwordEncoder.matches(password, user.getPassword())) {
           throw new InvalidCredentialsException();
       }

       //agora sim começa o login
       String token = jwtService.generateToken(user.getId(), user.getName(), user.getEmail(), user.getTokenVersion());
       long expiresAt = System.currentTimeMillis() + jwtService.getExpirationTime();

       return new LoginResponse(token, expiresAt, UserResponse.fromUser(user));
    }

    @Override
    @Transactional
    public UserResponse changeEmail(UUID userId, String newEmail) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException("Usuário não encontrado."));

        if (user.isEmailVerified()) {
            throw new ResourceConflictException(
                    "Não é possível alterar o e-mail de uma conta já verificada."
            );
        }

        String normalizedEmail = newEmail == null ? "" : newEmail.trim().toLowerCase();

        if (normalizedEmail.isBlank()) {
            throw new IllegalArgumentException("O e-mail é obrigatório.");
        }

        if (normalizedEmail.length() > MAX_EMAIL_LENGTH) {
            throw new IllegalArgumentException("O e-mail deve ter no máximo 255 caracteres.");
        }

        boolean emailChanged = !normalizedEmail.equalsIgnoreCase(user.getEmail());

        if (emailChanged && userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResourceConflictException("Este e-mail já está em uso.");
        }

        user.setEmail(normalizedEmail);
        user.setEmailVerified(false);

        if (emailChanged && emailVerificationService != null) {
            emailVerificationService.invalidateLatestValidToken(userId);
        }

        return UserResponse.fromUser(userRepository.save(user));
    }

    /**
     * TODO (US02 — sprint de implementação): Buscar o usuário pelo ID,
     * consultar as salas onde ele é Tutor (criador) e as salas onde é Aluno
     * (inscrito via código) e retornar um {@link DashboardResponse} com as
     * duas listas separadas. Lançar
     * {@link com.uefs.tfs.avaliasystem.exception.UserNotFoundException}
     * se o ID não existir.
     */

}
