# Diagramas C4 v2 — AvaliaPBL

Esta pasta contém os diagramas de **Containers (C4 Nível 2)** e **Componentes da API Backend (C4 Nível 3)** do **AvaliaPBL**, elaborados estritamente a partir do código-fonte e do `docker-compose.yml` atuais, seguindo as regras de *Software Architecture for Developers* (Simon Brown).

Os arquivos anteriores em `diagrama/` não foram alterados.

---

## Arquivos

- **Nível 2 — Containers:**
  - Código editável: `01-conteineres-avaliapbl.mmd`
  - Vetorial: `01-conteineres-avaliapbl.svg`
  - Imagem PNG (2x): `01-conteineres-avaliapbl.png`
- **Nível 3 — Componentes (`API Backend`):**
  - Código editável: `02-componentes-api-backend.mmd`
  - Vetorial: `02-componentes-api-backend.svg`
  - Imagem PNG (2x): `02-componentes-api-backend.png`

---

## Como editar ou remover as notas

As caixas de **Notas** estão desconexas do fluxo real em ambos os arquivos `.mmd`, dentro do bloco `subgraph NOTES[...]`.

- **Para remover uma nota específica:** apague a definição do nó (`NOTE_UNUSED`, `NOTE_E2E` ou `NOTE_ENV`) e remova seu identificador da linha `class ... note`.
- **Para remover todas as notas:** apague o bloco `subgraph NOTES ... end`, a linha `class ... note` (mantendo apenas `L5`/`L7` na legenda se quiser) e a linha `style NOTES ...`.
- **Para re-renderizar:** cole o conteúdo do `.mmd` em https://mermaid.live ou execute com `@mermaid-js/mermaid-cli` (`mmdc -b white -s 2 -i <arquivo>.mmd -o <arquivo>.png`).

---

## Divergências corrigidas em relação aos diagramas anteriores (`diagrama/`)

1. **Swagger UI / OpenAPI não é sistema externo:** roda dentro do próprio `avalia_backend` via `springdoc-openapi-starter-webmvc-ui` (`/swagger-ui.html` e `/v3/api-docs`).
2. **Google Fonts não é dependência de runtime:** `next/font/google` baixa as fontes Geist no *build* (`next build`) e as serve localmente pelo `avalia_frontend`, sem requisições externas do navegador.
3. **Dois caminhos reais entre navegador e backend:** a maioria dos serviços chama `/api/*` pelo proxy do Next.js (`next.config.ts` rewrites), mas `authService.ts`, `registrationService.ts` e `emailVerificationService.ts` usam `api.ts` (Axios com `NEXT_PUBLIC_API_URL`, padrão `http://localhost:8080/api/v1`) diretamente do navegador com CORS.
4. **Escopo do Nível 3:** separado exclusivamente para o container `API Backend`, evitando misturar componentes internos de dois containers diferentes em um mesmo diagrama.
5. **Contagens e mapeamentos reais do backend:** 23 controllers ativos (excluindo `E2eSeedController`, exclusivo do perfil `e2e`), 20 repositórios em uso (excluindo `TeamRepository`, sem chamadores), `CriteriaPresetController` acessando repositórios diretamente sem Service, e `NotificationService` / `JoinAttemptLimiter` / `TeamRepository` registrados em nota removível por não terem chamadores em produção.
6. **Dependência real de `SessionRoleAssignmentService`:** chama `PerformanceTableService` para calcular a nota final pela fórmula configurada.
7. **Exportação de relatórios:** `PdfReportGenerator` e `SpreadsheetReportGenerator` geram PDF e XLSX em código próprio (sem biblioteca externa de PDF/Excel), com bloqueio em memória de 60 segundos por `(roomId, tutorId)` em `ReportExportService`.
