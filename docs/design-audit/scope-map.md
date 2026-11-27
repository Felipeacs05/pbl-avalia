# Mapa de Rotas e Escopo — Redesign Desktop (`design/desktop-redesign`)

> Branch: `design/desktop-redesign` (criada a partir de `design/visual-refresh` em `fa42239`).
> Escopo estrito: **apenas visual, apenas desktop (`lg` ≥ 1024 px), apenas as 9 telas `N1`–`N9`**. Mobile (`390×844` e `768×1024`) deve permanecer com **diff de pixels = 0**.
> O shell desktop **não é aplicado em `src/app/layout.tsx`** — é **opt-in por rota** apenas nas telas cobertas.

---

## 1. Mapa das 9 Telas Cobertas (Protótipo → Rota Real → Arquivo Real)

Descoberta validada via `Get-ChildItem src/app -Recurse -Filter page.tsx` e verificação ao vivo no navegador:

| Artboard | Slug | Rota Real Confirmada | Arquivo(s) da Rota | Perfil | Observação |
|---|---|---|---|---|---|
| **N1 Login** | `login` | `/` *(não existe `/login`)* | `frontend/src/app/page.tsx`, `src/components/features/auth/LoginAuth.tsx` | Público | Título real atual: `"Acessar Conta"` (usado em `tests/US02/e2e/login.e2e.spec.ts`) |
| **N2 Register** | `register` | `/register` | `frontend/src/app/register/page.tsx`, `src/components/features/auth/RegisterAuth.tsx` | Público | Mantém `<input type="file">` nativo estilizado com `file:` |
| **N3 Salas (Professor)** | `teacher-rooms` | `/teacher-rooms` | `frontend/src/app/teacher-rooms/page.tsx`, `RoomList.tsx`, `RoomCard.tsx` | Professor | Título real atual: `"Avalia - Suas Salas"` (usado em `tests/US02/fixtures.ts`) |
| **N4 Salas (Aluno)** | `student-rooms` | `/student-rooms` | `frontend/src/app/student-rooms/page.tsx`, `StudentRoomCard.tsx` | Aluno | Preserva `LEGACY_CARD_TONES` e avatar/campos testados em `US04` |
| **N5 Disciplina (Professor)** | `teacher-disciplines` | `/teacher-rooms/[id]/disciplines` *(nota: `/teacher-rooms/[id]` redireciona para cá)* | `frontend/src/app/teacher-rooms/[id]/disciplines/page.tsx`, `DisciplineHeader.tsx`, `ProblemCard.tsx`, `DisciplineTabBar.tsx`, `ReportExportPanel.tsx`, `ReportExportActions.tsx` | Professor | `ProblemCard` mantém `<h3>` filho direto do card (`US05` `cardOf()` usa `.parentElement`) |
| **N6 Problema (Professor)** | `teacher-problem` | `/teacher-rooms/[id]/problems/[problemId]` | `frontend/src/app/teacher-rooms/[id]/problems/[problemId]/page.tsx`, `ProblemDetailsHeader.tsx`, `ProblemInfoCard.tsx`, `PastSessionsList.tsx`, `SessionCard.tsx`, `ReleaseEvaluationButton.tsx` | Professor | Preserva botão `"Critérios e Pesos"` e layout `md` (`768×1024`) intocado |
| **N7 Carômetro (Professor)** | `teacher-carometro` | `/teacher-rooms/[id]/disciplines?tab=people` | `frontend/src/app/teacher-rooms/[id]/disciplines/page.tsx`, `PhotoRosterList.tsx`, `StudentCard.tsx`, `DisciplineTabBar.tsx` | Professor | Grade `auto-fill minmax(220px, 1fr)` e card vertical centralizado apenas em `lg:` |
| **N8 Sala (Aluno)** | `student-room-detail` | `/student-rooms/[id]` | `frontend/src/app/student-rooms/[id]/page.tsx`, `ProblemDetailsHeader.tsx` | Aluno | Mantém nome e descrição da sala e botão `"Sair da Sala"` com mesmo handler |
| **N9 Perfil** | `profile` | `/profile` | `frontend/src/app/profile/page.tsx`, `ProfilePanel.tsx`, `ProfileForm.tsx`, `ProfilePhotoUpload.tsx`, `ChangePasswordForm.tsx`, `ThemeSelector.tsx` | Ambos | Reutiliza botão de voltar (`router.back()`) em cabeçalho `lg:`; preserva `ThemeSelector` existente |

---

## 2. Arquivos que Serão Tocados e Classificação de Zona

| Fase | Arquivo | Zona | O que muda (somente em `lg:` ≥ 1024 px) |
|---|---|---|---|
| 1 | `frontend/src/app/globals.css` | **VERDE** | Conferir/complementar token semântico se faltar (sem redefinir tokens existentes) |
| 1 | `frontend/src/components/features/navigation/BottomTabBar.tsx` | **VERDE COM RESSALVA** | Refinar sidebar desktop 264 px (`lg:w-[264px]`), marca `"Avalia"` 40 px + 24/700, itens 48 px com `aria-current="page"`, divisor, rodapé Perfil 56 px com avatar 36 px; prop opcional `dockedActionGap?: "teacher" \| "student"` para manter mobile 100% idêntico quando a ação principal move para o cabeçalho em `lg:` |
| 1 | `frontend/src/components/features/problem-details/ProblemDetailsHeader.tsx` | **VERDE COM RESSALVA** | Prop opcional `desktopShell?: boolean` (opt-in para N6 e N8, mantendo telas fora de escopo 100% intocadas): cabeçalho 64 px em `lg:`, botão voltar 44×44, chip retangular `rounded-lg`, botão compartilhar 44×44 em `primary-container`, `onShare` opcional |
| 2 | `frontend/src/components/features/disciplines/DisciplineTabBar.tsx` | **VERDE COM RESSALVA** | Prop opcional `desktopMode?: "top-tabs"` (opt-in para N5 e N7, deixando `/groups` fora de escopo 100% intocada): em `lg:` vira linha de abas de 48 px no topo, sem ícones, sublinhado 3 px `accent` e `aria-current="page"` |
| 2 | `frontend/src/components/features/disciplines/DisciplineHeader.tsx` | **VERDE COM RESSALVA** | Prop opcional `bannerHueClass?: string` para virar banner colorido full-width em `lg:` (`min-h-[148px]`, `rounded-3xl`, título 32/700 `on-primary` à esquerda, descrição `#F0DCCB`) |
| 2 | `frontend/src/components/features/disciplines/ProblemCard.tsx` | **VERDE** | Em `lg:` layout CSS Grid em 2 colunas (título+descrição à esquerda, 3 ícones 44×44 centralizados verticalmente à direita, sem divisor), mantendo `<h3>` filho direto da raiz |
| 2 | `frontend/src/components/features/problem-details/SessionCard.tsx` | **VERDE** | Em `lg:` linha única horizontal (data 32/700 + tag verde retangular `rounded-lg` + espaçador + 2 botões circulares 44×44 em `primary-container`), sem alterar `< lg` |
| 2 | `frontend/src/components/features/problem-details/PastSessionsList.tsx` | **VERDE** | Em `lg:` título `18/700` com `mb-3.5` e espaçamento de lista de 16 px |
| 2 | `frontend/src/components/features/problem-details/ProblemInfoCard.tsx` | **VERDE COM RESSALVA** | Prop opcional `desktopBannerHueClass?: string` + modo `lg:contents` para separar banner colorido (título+descrição) e CTA `"Iniciar Sessão"` (pílula 48 px sem ícone em `lg:`) mantendo único DOM e `< lg` intocado |
| 2 | `frontend/src/components/features/problem-details/ReleaseEvaluationButton.tsx` | **VERDE** | Prop opcional `desktopOutline?: boolean` para estilo outline pílula 48 px em `lg:` no painel N6 mantendo `< lg` intocado |
| 2 | `frontend/src/components/features/reports/ReportExportPanel.tsx` e `ReportExportActions.tsx` | **VERDE COM RESSALVA** | Prop opcional `desktopStacked?: boolean` (opt-in para coluna 340 px em N5, deixando `/reports/final` e `EvaluationSessionView` intocados): botões tonais pílula 48 px empilhados em largura total em `lg:` |
| 2 | `frontend/src/components/ui/IconButton.tsx`, `PrimaryButton.tsx`, `LoginButton.tsx` | **VERDE** | Ajustes estritamente `lg:` ou via prop opcional `className` preservando 0 diff abaixo de `lg` e preservando telas fora de escopo |
| 3 | `frontend/src/app/page.tsx`, `LoginAuth.tsx`, `frontend/src/app/register/page.tsx`, `RegisterAuth.tsx` | **VERDE COM RESSALVA** | Layout dividido `lg:` (painel marca 44% + formulário 440 px com marca 32 px), inputs 48 px `bg-bg`, CTA pílula 48 px, 2 colunas de senha + `file:` em Register |
| 4 | `frontend/src/app/teacher-rooms/page.tsx`, `RoomList.tsx`, `RoomCard.tsx`, `frontend/src/app/student-rooms/page.tsx`, `StudentRoomCard.tsx` | **VERDE COM RESSALVA** | Cabeçalho inline `lg:` com botão principal reposicionado (único DOM), grade `auto-fill minmax(320px,1fr)` `gap-6`, cartões desktop N3/N4 |
| 5 | `frontend/src/app/teacher-rooms/[id]/disciplines/page.tsx`, `PhotoRosterList.tsx`, `StudentCard.tsx` | **VERDE COM RESSALVA** | Shell N5/N7 (sidebar 264 px + header 64 px + abas 48 px + banner + 2 colunas `minmax(0,1fr) 340px` + carômetro `auto-fill minmax(220px,1fr)` com card vertical 80 px avatar) |
| 5 | `frontend/src/app/teacher-rooms/[id]/problems/[problemId]/page.tsx` | **VERDE COM RESSALVA** | Shell N6 (sidebar 264 px + header 64 px + banner + 2 colunas: sessões à esquerda, painel 340 px à direita) |
| 5 | `frontend/src/app/student-rooms/[id]/page.tsx` | **VERDE COM RESSALVA** | Shell N8 (sidebar 264 px + header 64 px + banner + 2 colunas: problemas à esquerda, botão perigo outline `"Sair da Sala"` à direita) |
| 5 | `frontend/src/app/profile/page.tsx`, `ProfilePanel.tsx`, `ProfileForm.tsx`, `ProfilePhotoUpload.tsx`, `ChangePasswordForm.tsx`, `ThemeSelector.tsx` | **VERDE COM RESSALVA** | Shell N9 (sidebar 264 px + header 64 px com botão voltar reutilizado e `h1` "Meu perfil" + 2 colunas iguais para Dados do perfil e Alterar senha, mantendo `ThemeSelector`) |
| 0/6 | `scripts/audit-screenshots.ts`, `scripts/check-contrast.mjs`, `docs/design-audit/*` | **AUDITORIA (fora de produção)** | Scripts de captura/contraste e documentação de auditoria |

---

## 3. Telas Fora de Escopo (Intocadas — Próximas Telas a Receber o Shell)

Nenhuma destas rotas será alterada neste redesign (o shell desktop é opt-in por rota e **não** é aplicado em `layout.tsx`):

- `/teacher-rooms/[id]/groups` (aba Grupos)
- `/teacher-rooms/[id]/problems/[problemId]/preset` (Pré-set de Critérios e Pesos)
- `/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]` (Sessão / Chamada e Mesa Redonda)
- `/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]/evaluate` (Avaliação da Sessão)
- `/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]/evaluate/[studentId]` (Tabela de Desempenho do Aluno)
- `/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]/evaluation`
- `/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]/review` (Revisão de Notas da Sessão)
- `/teacher-rooms/[id]/reports/final` (Relatório Final da Turma)
- `/student-rooms/[id]/problems/[problemId]` (Problema do Aluno — Autoavaliação / Pares)
- `/student-rooms/[id]/problems/[problemId]/sessions/[sessionId]` (Sessão do Aluno)
- `/students/[studentId]/feedbacks` e `/problems/[problemId]/feedbacks`
- `/forgot-password`, `/reset-password`, `/verify-email`
- `/join/[code]` e `/app/join/[code]`
- `/selfevaluation`, `/peerevaluation`, `/assessments/[assessmentId]`, `/assessments/[assessmentId]/grade-adjustment`, `/performance-tables/[tableId]/weights`, `/sessions/[sessionId]/attendance`, `/sessions/[sessionId]/behavior`, `/sessions/[sessionId]/roles`

---

## 4. Zona Vermelha (Estritamente Proibida)

- `backend/**`
- `frontend/src/hooks/**`, `frontend/src/services/**`, `frontend/src/types/**`, `frontend/src/mocks/**`
- `frontend/src/app/layout.tsx` (evita vazar shell desktop para telas fora de escopo)
- `frontend/tests/**` (nenhum teste existente alterado)
- `frontend/package.json`, `frontend/next.config.ts`, `frontend/eslint.config.mjs`, `frontend/tsconfig.json`, `frontend/vitest.config.mts`, `frontend/playwright.config.ts`
- `.env*`, `.github/**`, `docker-compose*`, `frontend/Dockerfile`
