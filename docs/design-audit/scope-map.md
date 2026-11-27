# Mapa de Rotas e Escopo (`scope-map.md`)

> Branch: `design/visual-refresh` (criada a partir de `develop` em `5e00d17`).
> Qualquer arquivo fora deste mapa **não será tocado**.

## 1. Inventário de Rotas (`frontend/src/app/**/page.tsx`)

| Rota | Perfil | Componente principal |
|---|---|---|
| `/` | Público | `LoginAuth` (`src/app/page.tsx`) |
| `/register` | Público | `RegisterAuth` |
| `/forgot-password` | Público | `ForgotPasswordPanel` |
| `/reset-password` | Público | `ResetPasswordPanel` |
| `/verify-email` | Autenticado | `VerifyEmailPanel` |
| `/profile` | Autenticado | `ProfilePanel` |
| `/join/[code]` e `/app/join/[code]` | Aluno | Redirecionamento / ingresso por código |
| `/student-rooms` | Aluno | `StudentRoomCard`, `BottomTabBar`, `EnterRoomModal` |
| `/student-rooms/[id]` | Aluno | `ProblemDetailsHeader`, `LeaveRoomModal` |
| `/student-rooms/[id]/problems/[problemId]` | Aluno | `ProblemDetailsHeader`, `StudentSelfEvaluationModal`, `StudentPeerEvaluationModal` |
| `/student-rooms/[id]/problems/[problemId]/sessions/[sessionId]` | Aluno | `SelfAssessmentGrade`, `SessionQuickTagsCard`, `StudentFeedbacksModal` |
| `/students/[studentId]/feedbacks` | Aluno / Professor | `StudentFeedbacksModal` / lista de feedbacks |
| `/teacher-rooms` | Professor | `RoomList`, `RoomCard`, `BottomTabBar`, `CreateRoomModal`, `EditRoomModal` |
| `/teacher-rooms/[id]` | Professor | Redirecionamento / visão da sala |
| `/teacher-rooms/[id]/disciplines` | Professor | `DisciplineHeader`, `ProblemCard`, `PhotoRosterList`, `TutorGroupsPanel`, `DisciplineTabBar` |
| `/teacher-rooms/[id]/groups` | Professor | `TutorGroupsPanel` |
| `/teacher-rooms/[id]/problems/[problemId]` | Professor | `ProblemDetailsHeader`, `ProblemInfoCard`, `ReleaseEvaluationButton`, `PastSessionsList` |
| `/teacher-rooms/[id]/problems/[problemId]/preset` | Professor | `CriteriaPresetPage` |
| `/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]` | Professor | `AttendanceSessionView` → `AttendancePanel` → `AttendanceList` / **Mesa (≤ 12)** |
| `/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]/evaluate` | Professor | `EvaluationSessionView` |
| `/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]/evaluate/[studentId]` | Professor | `StudentPerformanceTable` |
| `/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]/evaluation` | Professor | Tela de avaliação da sessão |
| `/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]/review` | Professor | `EvaluationReviewView` |
| `/teacher-rooms/[id]/reports/final` | Professor | `ClassReportPanel`, `ClassReportTable`, `WithdrawnStudentsTable` |
| `/selfevaluation`, `/peerevaluation`, `/assessments/[assessmentId]`, `/assessments/[assessmentId]/grade-adjustment`, `/performance-tables/[tableId]/weights`, `/problems/[problemId]/feedbacks`, `/sessions/[sessionId]/attendance`, `/sessions/[sessionId]/behavior`, `/sessions/[sessionId]/roles` | Professor / Aluno (rotas diretas) | Componentes de avaliação, pesos, feedbacks, presença, comportamento e papéis |

---

## 2. Arquivos Permitidos por Zona

### Fase 1 — Base (Tokens, Tema Escuro e Alvos de Toque)
| Arquivo | Zona | Motivo |
|---|---|---|
| `frontend/src/app/globals.css` | VERDE | Tokens semânticos M3 (`--avalia-*`, `@theme inline`), tema escuro padrão + claro pronto, remoção de Arial forçada e `@media (prefers-color-scheme: dark)`, `color-scheme: dark`, `dialog:modal` |
| `frontend/src/app/layout.tsx` | VERDE COM RESSALVA | Adicionar atributo estático `data-theme="dark"` no `<html>` e meta `color-scheme` |
| `frontend/src/components/ui/IconButton.tsx` | VERDE | Aumentar alvo de toque para ≥ 44×44 px (`min-w-11 min-h-11`) e usar tokens |
| `frontend/src/components/ui/PrimaryButton.tsx` | VERDE | Migrar `#757DC3` para `bg-primary text-on-primary` (contraste AA ≥ 4,5:1), forma `rounded-2xl` |
| `frontend/src/components/ui/LoginButton.tsx` | VERDE | Migrar hex solto para tokens semânticos |
| `frontend/src/components/ui/Input.tsx` | VERDE | Migrar cores para tokens semânticos (`surface`, `outline-strong`, `on-surface`) |
| `frontend/src/components/ui/Toast.tsx` | VERDE | Migrar cores para tokens semânticos |
| `frontend/src/components/ui/Avatar.tsx` | VERDE | Migrar hex soltos para tokens semânticos |
| `frontend/src/components/ui/ConfirmModal.tsx` | VERDE | Unificar superfície de modal com tokens semânticos (sem alterar comportamento Esc/foco) |

### Fase 2 — Consistência, Paleta Determinística, Desktop (Classroom) e Feedback da Banca
| Arquivo | Zona | Motivo |
|---|---|---|
| `frontend/src/utils/roomColor.ts` (novo) | VERDE COM RESSALVA | Função pura determinística que mapeia `room.code` → uma das 8 classes de cor de disciplina (`room-hue-0`..`7`) |
| `frontend/src/components/features/navigation/BottomTabBar.tsx` | VERDE | Tema escuro + responsividade desktop (sidebar esquerda estilo Classroom em `lg:` + barra inferior no mobile) + rótulos ≥ 12 px + indicador ativo 64×32 px |
| `frontend/src/components/features/rooms/RoomList.tsx` | VERDE | Grade responsiva `grid-cols-1 md:grid-cols-2 xl:grid-cols-3` (equivalente a `auto-fill minmax(300px, 1fr)`) |
| `frontend/src/components/features/rooms/RoomCard.tsx` | VERDE | Cabeçalho com cor determinística da disciplina, chip retangular (`rounded-xl`), remoção de divisória sobreposta, alvos ≥ 44 px, sem hex solto |
| `frontend/src/components/features/rooms-student/StudentRoomCard.tsx` | VERDE | Cabeçalho com cor determinística da disciplina, avatar limpo sem linha atravessando, chip informativo retangular (`rounded-xl`), texto ≥ 14 px, sem hex solto |
| `frontend/src/app/teacher-rooms/page.tsx` | VERDE | Fundo `bg-bg`, layout com espaço para sidebar desktop (`lg:pl-64`), cabeçalho com `max-w` e sem hex solto |
| `frontend/src/app/student-rooms/page.tsx` | VERDE | Fundo `bg-bg`, grade de cards responsiva, espaço para sidebar desktop (`lg:pl-64`), sem hex solto |
| `frontend/src/app/page.tsx` e `frontend/src/components/features/auth/LoginAuth.tsx`, `RegisterAuth.tsx`, `src/app/register/page.tsx` | VERDE | Unificar login/cadastro na mesma paleta do resto do app (Feedback #1) |
| `frontend/src/components/features/rooms/CreateRoomModal.tsx`, `EditRoomModal.tsx`, `rooms-student/EnterRoomModal.tsx`, `LeaveRoomModal.tsx` | VERDE | Unificar família visual de modais para superfície do tema |
| `frontend/src/components/PhotoRoster/PhotoRosterList.tsx`, `StudentCard.tsx` | VERDE | Remover pílula do título informativo `"Carômetro"` (Feedback #5), aplicar tokens |
| `frontend/src/components/features/problem-details/ProblemDetailsHeader.tsx`, `ReleaseEvaluationButton.tsx`, `ProblemInfoCard.tsx`, `PastSessionsList.tsx`, `SessionCard.tsx` | VERDE | Tag do topo retangular (`rounded-xl`, Feedback #3 e #5), botão CTA sem ícone ou ícone de destravar coerente (Feedback #6 e #7), alvos ≥ 44 px, tokens |
| `frontend/src/components/features/disciplines/DisciplineHeader.tsx`, `DisciplineTabBar.tsx`, `ProblemCard.tsx`, `CreateProblemModal.tsx` | VERDE | Tokens semânticos, formas padronizadas, sem hex solto |
| `frontend/src/components/features/attendance/StudentTagsModal.tsx`, `AssignRoleModal.tsx`, `AttendanceStatusModal.tsx`, `SessionTitle.tsx` | VERDE | Corrigir contraste e contêineres tonais de tags (Feedback #4), unificar modais, sem preto/branco puro |
| Demais páginas/componentes com hex solto em `frontend/src/` | VERDE | Migração estrita de `className` para eliminar hex soltos (`#[0-9A-Fa-f]`) fora de `globals.css` (Feedback #1) |

### Fase 3 — Exceção: Sessão em Mesa Redonda (≤ 12) e Lista (> 12)
| Arquivo | Zona | Motivo |
|---|---|---|
| `frontend/src/components/features/attendance/AttendanceTableView.tsx` (novo) | MESA | Nova visualização em mesa redonda (vista de cima, cadeiras ao redor, painel do aluno selecionado) reutilizando 100% dos dados, modais e handlers existentes |
| `frontend/src/components/features/attendance/AttendancePanel.tsx` | MESA | Alternância automática `students.length <= 12` (mesa) vs `> 12` (lista atual `AttendanceList`), preservando aluno selecionado e exibindo aviso discreto quando `> 12` |
| `frontend/src/components/features/attendance/AttendanceSessionView.tsx` | MESA | Layout modo foco no desktop (sem sidebar), cabeçalho mínimo com chip retangular, tokens escuros |
| `frontend/src/components/features/attendance/AttendanceList.tsx` e `AttendanceStudentRow.tsx` | VERDE | Polimento visual com tokens semânticos mantendo 100% da estrutura e handlers |
| `frontend/tests/design-refresh/AttendanceTableView.test.tsx` (novo) | MESA | Novos testes RTL obrigatórios (≤ 12 mesa, > 12 lista, 12→13→12 preserva seleção, mesmos handlers) |

---

## 3. Zona Vermelha (Intocável)
- `backend/**`
- `frontend/src/hooks/**`, `frontend/src/services/**`, `frontend/src/types/**`, `frontend/src/mocks/**`
- `frontend/tests/US*/**` (nenhum teste existente alterado)
- `frontend/package.json`, `frontend/next.config.ts`, `frontend/eslint.config.mjs`, `frontend/tsconfig.json`, `frontend/vitest.config.mts`, `frontend/playwright.config.ts`
- `.github/**`, `docker-compose*`
