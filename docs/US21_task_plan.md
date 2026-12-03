# US21 — Plano de Execução (ordenado por dependência)

**User Story:** Recuperação de senha por e-mail (token de uso único, resposta sem enumeração, invalidação de sessões).
**Teste que define o contrato:** `backend/src/test/java/com/uefs/tfs/avaliasystem/US21/PasswordRecoveryIntegrationTest.java`
**Escopo:** backend apenas. Frontend fora.

---

## Como usar este documento

As tarefas estão numeradas **na ordem em que devem ser executadas**, não por importância.
Cada uma só depende de tarefas com número menor. Se travar em algo, o bloqueio está apontado na linha.
Marque o checkbox ao concluir — a ordem abaixo já é a ordem segura.

| Fase | Objetivo | Você consegue verificar algo no fim? |
|---|---|---|
| 0 | Destravar o build | Sim: `test-compile` compila `src/main` |
| 1 | Criar a superfície de compilação | Sim: `test-compile` verde |
| 2 | Lógica de serviço | Não (ainda sem rota) |
| 3 | Rota HTTP + segurança | Sim: US21 verde |
| 4 | Invalidação real de sessão | Sim, com regressão de outro fluxo |
| 5 | Documentação e fechamento | Sim: suíte completa |

---

## Fase 0 — Destravar o build

Nada é executável hoje. O build está vermelho por motivos **não relacionados à US21**.

- [ ] **T01 — Remover o BOM UTF-8 de dois arquivos de `src/main`.**
  `dto/AssessmentRequest.java` e `repository/TeamRepository.java` começam com `EF BB BF`; o `javac` recusa com `illegal character: '\ufeff'`.
  *Pronto quando:* `./mvnw test-compile` avança além da compilação de `src/main`.

- [ ] **T02 — Corrigir o pacote de `@AutoConfigureMockMvc` em 9 arquivos.**
  No Boot 4.1.1 a classe é `org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc` (e não `...boot.test.autoconfigure.web.servlet...`).
  O padrão correto já existe em `US05/ProblemIntegrationTest.java` — copie de lá.
  Afetados: US12/`AssessmentReleaseIntegrationTest`, US13/`SelfAssessmentControllerIntegrationTest`, US13/`SelfAssessmentIntegrationTest`, US14/`PeerAssessmentIntegrationTest`, US15/`GradeAdjustmentIntegrationTest`, US16/`FeedbackIntegrationTest`, US17/`Feedbackretrievalintegrationtest`, US18/`Classrosterintegrationtest`, US21/`PasswordRecoveryIntegrationTest`.

- [ ] **T03 — Corrigir o pacote de `ObjectMapper` em 9 arquivos.**
  O Boot 4 usa Jackson 3: `tools.jackson.databind.ObjectMapper`. O `com.fasterxml.jackson.databind.ObjectMapper` (Jackson 2) ainda está no classpath só como dependência transitiva — **não existe bean desse tipo**, então o contexto falha ao injetar.
  14 arquivos de teste já usam o import certo; use um deles como referência.
  Afetados: US13/`SelfAssessmentControllerTest`, US13/`SelfAssessmentIntegrationTest`, US14/`PeerAssessmentControllerTest`, US14/`PeerAssessmentIntegrationTest`, US17/`Feedbackretrievalcontrollertest`, US17/`Feedbackretrievalintegrationtest`, US18/`Classrostercontrollertest`, US18/`Classrosterintegrationtest`, US21/`PasswordRecoveryIntegrationTest`.

> T02 e T03 se sobrepõem parcialmente (13 arquivos distintos no total, 5 deles com os dois problemas). Faça os dois juntos por arquivo, não em duas varreduras.

- [ ] **T04 — Dar configuração de teste à classe US21.**
  Ela é a única de integração sem `@TestConfig`. Sem isso, `${SPRING_DATASOURCE_URL}` (obrigatório em `application.properties`) não resolve e o contexto não sobe.
  Adicione `@TestConfig` — a anotação já existe em `backend/src/test/java/com/uefs/tfs/avaliasystem/TestConfig.java`.

**Não espere build verde ao terminar a Fase 0.** O teste US21 ainda não compila: ele importa `PasswordRecoveryRequest`, `PasswordResetRequest` e `PasswordResetTokenRepository`, que não existem. Isso é a Fase 1.

---

## Fase 1 — Superfície de compilação (sem behavior novo)

Só adiciona tipos e acessores. Nada de lógica ainda.

- [ ] **T05 — `model/User.java`: adicionar `private int tokenVersion;`**
  Deixe como `int` primitivo (o teste compara `assertEquals(2, getTokenVersion())`).
  Atenção: `ddl-auto=update` em tabela já populada. `int` puro vira `not null` sem default e o Postgres recusa. Use `columnDefinition = "integer default 0"` (ou `Integer` nulo com fallback 0 na leitura).
  O construtor manual de 4 argumentos continua existindo; o Lombok gera o resto. Não mexa nos construtores.

- [ ] **T06 — `model/PasswordResetToken.java`: adicionar getters/setters.**
  A entidade está com os acessores só como comentário. O teste usa `getId()`, `getToken()`, `isUsed()`, `setUsed(...)`.
  Use `@Getter @Setter` do Lombok, como no resto do projeto.

- [ ] **T07 — Criar `dto/PasswordRecoveryRequest.java`** — campo `email` com `setEmail`.

- [ ] **T08 — Criar `dto/PasswordResetRequest.java`** — campos `token` e `newPassword`, com `setToken` e `setNewPassword`.

- [ ] **T09 — Criar `repository/PasswordResetTokenRepository.java`**
  `JpaRepository<PasswordResetToken, Long>`, com `Optional<PasswordResetToken> findByToken(String)`.

- [ ] **T10 — Criar a exceção de token inválido.**
  Sugestão: `exception/InvalidResetTokenException`, mensagem padrão `"Token inválido ou expirado."`
  Não anote com `@ResponseStatus` sem conferir o handler da T17 — o corpo de erro aqui é diferente do padrão do projeto.

- [ ] **T11 — Criar o DTO de resposta de sucesso** com um único campo `message` (usado pelas duas rotas).

*Pronto quando:* `./mvnw test-compile` passa limpo.

---

## Fase 2 — Lógica de serviço

- [ ] **T12 — `service/PasswordRecoveryService`: método `recover(email)`.**
  Decide o token, mas **nunca revela existência**: e-mail ausente não lança nada, não loga em nível de aviso e não muda o retorno.

- [ ] **T13 — `service/PasswordRecoveryService`: método `reset(token, newPassword)`.**
  Token inexistente, já usado ou expirado lançam a exceção da T10. Caminho felizes: senha nova com `PasswordEncoder`, `used = true`, `tokenVersion + 1`, tudo na mesma transação.

- [ ] **T14 — Seam de e-mail.**
  Não há dependência de mail no `pom.xml`. Crie uma interface (ex.: `PasswordRecoveryNotifier`) com implementação de log. Sem `spring-boot-starter-mail` por enquanto: um SMTP não configurado faria `/recover` estourar e quebraria o critério de resposta idêntica.

> **Armadilha de fuso:** a entidade usa `LocalDateTime` e o teste cria tokens com `LocalDateTime.now()`. A máquina está em `America/Sao_Paulo` e o bean `Clock` é UTC — `LocalDateTime.now(clock)` fica **3h à frente**. Se usar o `Clock` para calcular a expiração, todo token nasce expirado e o caminho felizes falha. Use `LocalDateTime.now()` puro, coerente com a entidade.

---

## Fase 3 — Rota HTTP (é aqui que a US21 fica verde)

- [ ] **T15 — Criar o controller em `/api/auth/password`.**
  Não é `/api/v1/auth` como o `AuthController` existente. O teste chama o caminho literal:
  `POST /api/auth/password/recover` e `POST /api/auth/password/reset`.
  Sucesso: `200` com `message`. Não invente `204` nem `201`.

- [ ] **T16 — `config/SecurityConfig.java`: liberar as duas rotas em `permitAll()`.**
  Sem isso o resultado é `401`, não `200`.

- [ ] **T17 — `exception/GlobalExceptionHandler.java`: handler do token inválido.**
  O `buildResponse` atual coloca a *reason phrase* em `error` (`"Bad Request"`) e a mensagem em `message`. O teste espera `$.error == "Token inválido ou expirado."`. Precisa de corpo próprio: `400` com a mensagem em `error`.

- [ ] **T18 — Rodar só a US21:** `./mvnw test -Dtest=PasswordRecoveryIntegrationTest`
  *Pronto quando:* 4 testes verdes.

> **Leia antes de comemorar:** verde na US21 **não** significa critério de aceite cumprido. O teste só verifica `tokenVersion == 2` no banco. Ele não emite nem revalida JWT. A invalidação de sessão de verdade é a Fase 4.

---

## Fase 4 — Invalidação real de sessão (risco alto, isolado de propósito)

Mexe em `JwtService` e no `JwtDecoder`, que são compartilhados por todas as rotas autenticadas. Faça **depois** da US21 verde, para que uma regressão não se misture com a feature.

- [ ] **T19 — `JwtService`: incluir a claim `ver` (versão).**
  Adicione uma **sobrecarga** `generateToken(UUID, int)`. **Não altere a assinatura de `generateToken(UUID)`** — vários testes e2e dependem dela.

- [ ] **T20 — Criar um `OAuth2TokenValidator<Jwt>`** que carrega o usuário e compara a claim `ver` com `user.getTokenVersion()`.
  Trate claim ausente como `0`; caso contrário todo token já emitido vira inválido no deploy e derruba todos os logados.

- [ ] **T21 — `SecurityConfig`: combinar o validador novo com `JwtValidators.createDefault()`** via `DelegatingOAuth2TokenValidator`.

- [ ] **T22 — `UserServiceImpl.login`: emitir o token com a versão atual do usuário.**

- [ ] **T23 — Verificar regressão:** rode um fluxo autenticado real que emite token (ex.: `US02/JwtTokenValidationTest`) e um teste de sala autenticada.
  Testes que usam `SecurityMockMvcRequestPostProcessors.jwt()` não passam pelo decoder e não detectam erro aqui — não confie só neles.

---

## Fase 5 — Fechamento

- [ ] **T24 — Documentação OpenAPI das duas rotas, em português** (`@Operation`, `@Tag`), seguindo o springdoc já presente no `pom.xml`. Nenhum controller do projeto tem anotação springdoc ainda: você está inaugurando o padrão, não seguindo um.

- [ ] **T25 — Externalizar configuração:** TTL do token (30 min) e a URL base do link de redefinição em `application.properties`, em vez de constantes no código.

- [ ] **T26 — Rodar a suíte do backend** e comparar com o estado anterior à sua mudança. Se algo não relacionado quebrar, investigue o acoplamento antes de mexer no teste.

---

## Decisões em aberto (não bloqueiam as fases 0–3)

1. **Envio de e-mail real.** Fachada + log agora, `spring-boot-starter-mail` depois. Inclui decidir envio síncrono vs. assíncrono, porque SMTP lento altera o tempo de resposta entre e-mail existente e inexistente.
2. **Formato do link.** `.../reset-password?token=...` contra URL base configurável. Defina antes de escrever o e-mail.
3. **Revogar tokens pendentes** do mesmo usuário ao gerar um novo (higiene, não testado).
4. **Rate limit no `/recover`.** Já existe `RateLimitingService` no projeto; não é exigido pela história.

## Fora de escopo

Frontend, alteração de migrations/scripts (`database/schema.sql`, `docs/schema.sql` — ambos desatualizados e sem tabela de reset), e qualquer refatoração fora do fluxo de recuperação.
