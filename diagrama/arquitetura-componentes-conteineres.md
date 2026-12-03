# Diagrama de Contêineres e Componentes — Avalia PBL (Fase 3: Consolidação)

Este documento consolida a arquitetura final do sistema **Avalia PBL** no padrão **C4 Model (Nível 2 — Contêineres e Nível 3 — Componentes)**, refletindo fielmente o código em produção, a orquestração Docker Compose e todas as integrações externas.

---

## 1. O que é o Diagrama de Contêineres / Componentes?

Na Fase 3 (Consolidação), o objetivo deste artefato é mostrar **como todas as peças executáveis do sistema final se conectam**:

1. **Diagrama de Contêineres (C4 Nível 2):** visão macro das unidades implantáveis/executáveis (`avalia_frontend`, `avalia_backend`, `avalia_postgres`, armazenamento local de fotos) e serviços externos (`SMTP Gmail`, `Swagger/OpenAPI`, `Google Fonts`), detalhando protocolos, portas e fluxos de dados.
   - Arquivos prontos para entrega/apresentação:
     - `01-diagrama-conteineres-c4.png` (alta resolução para Classroom / slides)
     - `01-diagrama-conteineres-c4.svg` (vetorial para zoom na apresentação)
2. **Diagrama de Componentes (C4 Nível 3):** visão interna dos módulos do Frontend (App Router, Guards, Hooks, Services, Rewrites) e do Backend (Segurança/JWT, 5 módulos de domínio, adaptadores de infra e camada Spring Data JPA).
   - Arquivos prontos para entrega/apresentação:
     - `02-diagrama-componentes-c4.png` (alta resolução para Classroom / slides)
     - `02-diagrama-componentes-c4.svg` (vetorial para zoom na apresentação)

---

## 2. Diagrama de Contêineres (Mermaid — Fonte Editável)

```mermaid
flowchart TB
    Tutor["Tutor (Professor)\n[Pessoa]"]
    Student["Estudante (Aluno)\n[Pessoa]"]

    subgraph System["Fronteira do Sistema: Avalia PBL (Docker Compose)"]
        FE["Aplicação Web Frontend (avalia_frontend)\nNext.js 16.3.5 · React 19 · TypeScript · Tailwind v4\nPorta :3000 · Rewrites /api/* e /fotosPerfil/*"]
        BE["API REST Backend (avalia_backend)\nJava 21 · Spring Boot 4.1.1 · Security JWT (HS256)\n23 Controllers · 31 Services · 21 Repositories · Porta :8080"]
        DB[("PostgreSQL 16 (avalia_postgres)\nVolume postgres_data · docs/schema.sql\nPorta :5432")]
        FS["Armazenamento Local (uploads/fotosPerfil)\nFotos JPG/PNG <= 5 MB\nWebConfig GET /fotosPerfil/**"]
    end

    SMTP["Servidor SMTP (Gmail)\nsmtp.gmail.com:587 (STARTTLS)\nVerificação US22 e Reset US21"]
    SWAGGER["Swagger UI / OpenAPI 3\nSpringDoc 3.1.1\n/swagger-ui.html · /v3/api-docs"]
    FONTS["Google Fonts (next/font)\nGeist & Geist Mono"]

    Tutor -->|HTTPS/HTTP :3000| FE
    Student -->|HTTPS/HTTP :3000| FE
    FE -->|REST/JSON + Bearer JWT\nProxy /api/* e /fotosPerfil/*| BE
    BE -->|JDBC / HikariCP :5432| DB
    BE -->|Leitura/Escrita Filesystem| FS
    BE -->|SMTP STARTTLS :587| SMTP
    BE -.->|Expõe especificação| SWAGGER
    FE -.->|Carrega tipografia| FONTS
```

---

## 3. Diagrama de Componentes (Mermaid — Fonte Editável)

```mermaid
flowchart LR
    subgraph Frontend["Contêiner Frontend (Next.js 16)"]
        UI["Páginas App Router & UI\nLogin, Cadastro, Salas, Sessões,\nMesa Redonda, Avaliações, Relatórios"]
        Guard["RouteAuthGuard & ThemeProvider\nProteção de rotas + Tema Claro/Escuro"]
        Hooks["Custom Hooks (33)\nuseAuth, useRooms, useAttendance,\nuseEvaluations, useClassReport, useLeaveRoom"]
        Services["HTTP Services (26)\napi.ts (Axios) · authFetch.ts · *Service.ts"]
        Proxy["Next.js Rewrites\n/api/* & /fotosPerfil/* -> backend:8080"]
        UI --> Guard --> Hooks --> Services --> Proxy
    end

    subgraph Backend["Contêiner Backend (Spring Boot 4.1.1)"]
        Sec["Segurança & Exceções\nSecurityConfig · JwtService · UserTokenVersionValidator\n@PreAuthorize Guards · GlobalExceptionHandler"]
        ModAuth["1. Identidade & Acesso\nAuth, User, UserProfile, EmailVerification\nPasswordReset, SingleUsageToken"]
        ModRoom["2. Salas, Grupos & Carômetro\nRoom, Dashboard, Group, ClassRoster\nRateLimiting, Notification"]
        ModPBL["3. Problemas & Sessões\nProblem, TutoringSession, Attendance\nSessionRoleAssignment, BehaviorRecord"]
        ModEval["4. Avaliações & Feedbacks\nPerformanceTable, CriteriaPreset, Release\nSelf/PeerAssessment, GradeAdjustment, Feedback"]
        ModRep["5. Relatórios & Exportação\nReportController, ClassReportService\nReportExportService (PDF / XLSX)"]
        Infra["6. Adaptadores de Infra\nEmailService, EmailTemplateService\nWebConfig, SpringDoc OpenAPI, ClockConfig"]
        Repo["Spring Data JPA (21 Repositories)\nHibernate 7 · HikariCP · Batch=50"]

        Sec --> ModAuth & ModRoom & ModPBL & ModEval & ModRep
        ModAuth & ModRoom & ModPBL & ModEval & ModRep --> Repo
        ModAuth --> Infra
        ModRep --> Infra
    end

    DB[("PostgreSQL 16\n:5432")]
    SMTP["SMTP Gmail\n:587 TLS"]
    FS["uploads/fotosPerfil"]

    Proxy -->|HTTP REST/JSON + JWT| Sec
    Repo -->|JDBC| DB
    Infra -->|SMTP TLS| SMTP
    Infra -->|Filesystem| FS
```

---

## 4. Inventário Técnico do Sistema Final

| Contêiner / Serviço | Tecnologia | Porta / Endereço | Responsabilidade |
| :--- | :--- | :--- | :--- |
| `avalia_frontend` | Next.js 16.3.5, React 19, TypeScript, Tailwind CSS v4, Node 20 Alpine | `:3000` | Interface web responsiva (mobile + desktop), proteção de rotas, tema claro/escuro e proxy `/api/*` e `/fotosPerfil/*`. |
| `avalia_backend` | Java 21, Spring Boot 4.1.1, Spring Security OAuth2 Resource Server, JPA/Hibernate 7 | `:8080` | API REST `/api/v1/**`, regras de negócio PBL, autenticação JWT HS256, autorização `@PreAuthorize`, geração de PDF/XLSX e Swagger UI. |
| `avalia_postgres` | PostgreSQL 16 Alpine (`postgres_data`) | `:5432` | Persistência relacional de todas as 21 entidades do domínio, inicializada por `docs/schema.sql`. |
| Storage Local | Filesystem (`uploads/fotosPerfil`) + `WebConfig` | `/fotosPerfil/**` | Armazenamento de fotos de perfil (JPG/JPEG/PNG até 5 MB). |
| SMTP Gmail | `spring-boot-starter-mail` (`JavaMailSender`) | `smtp.gmail.com:587` | Envio de e-mails de verificação de conta (US22) e recuperação de senha (US21), com fallback em log se sem credenciais. |
| Swagger / OpenAPI | SpringDoc OpenAPI 3.1.1 | `/swagger-ui.html`, `/v3/api-docs` | Documentação interativa e navegável da API REST. |
| CI / Qualidade (fora do runtime) | GitHub Actions (`backend-ci.yml`, `frontend-ci.yml`), Qodana | GitHub | Execução contínua de testes JUnit (com Postgres 16), Vitest, ESLint e build Next.js a cada PR/push. |

---

## 5. Pontos de Comparação para a Apresentação ao Tutor (Fase 2 → Fase 3)

Ao apresentar ao tutor comparando com a arquitetura inicialmente prometida na Fase 2, destaque os seguintes pontos reais consolidados no sistema final:

1. **Separação clara Frontend / Backend / Banco em contêineres isolados (Docker Compose):** build multi-stage no backend (Maven → Temurin JRE 21) e build de produção no frontend (`next build` + `next start`), com `healthcheck` no PostgreSQL antes da subida da API.
2. **Proxy transparente no Next.js (`next.config.ts`):** rewrites de `/api/*` e `/fotosPerfil/*` para `BACKEND_URL` eliminam acoplamento de URLs absolutas no cliente e simplificam CORS/deploy.
3. **Evolução de Segurança além do MVP:** além do JWT HS256, o sistema consolidou `UserTokenVersionValidator` (invalidação imediata de sessões após troca de senha), verificação de e-mail (`EmailVerificationSecurity`), `RouteAuthGuard` no frontend, e guards granulares `@PreAuthorize` (`RoomSecurity`, `PerformanceTableSecurity`, `FeedbackSecurity`, `TutoringSessionSecurity`).
4. **Integridade Histórica (Soft-Delete):** remoção pelo tutor (US24) e saída voluntária (US25) preservam notas, presenças e feedbacks históricos via `active` + `unlinked_at` em `room_members`, refletindo automaticamente em `withdrawnStudents` no relatório final (US20) e limpando vínculos de grupo (`GroupMember`).
5. **Serviços Externos e Resiliência:** integração SMTP real (Gmail STARTTLS) com `SingleUsageToken` (uso único + expiração + cooldown de reenvio) e degradação graciosa em ambiente local sem credenciais SMTP.
