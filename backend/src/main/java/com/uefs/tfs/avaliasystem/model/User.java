package com.uefs.tfs.avaliasystem.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false, columnDefinition = "boolean default false")
    @JsonIgnore
    private boolean emailVerified = false; // marca o usuario como verificado

    @JsonIgnore
    @Column(nullable = false)
    private String password;



    @JsonIgnore
    @Column(nullable = false, columnDefinition = "integer default 0")
    private int tokenVersion; //garante que , se um usuário trocar a sua senha, todas as sessões dele se tornem inválidas
    //(padrão de mercado aparentemnete, é basicamente obrigatório)

    private String profilePictureUrl;


    public User(String name, String email, String password, String profilePictureUrl) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.profilePictureUrl = profilePictureUrl;
        this.emailVerified = false;
    }

    public User(UUID id, String name, String email, String password, String profilePictureUrl) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.profilePictureUrl = profilePictureUrl;
        this.emailVerified = false;
    }

}
