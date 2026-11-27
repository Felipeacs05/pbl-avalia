# Análise Técnica da Exceção: Tela de Sessão em Mesa Redonda (`04-mesa-analise.md`)

> Regra (Seção 7): **≤ 12 alunos → visualização em mesa redonda**; **> 12 alunos (13+) → visualização em lista atual**, com alternância automática nos dois sentidos (`12→13` e `13→12`) preservando o aluno selecionado.

---

## 1. Componentes e Hooks Atuais (Mapeamento Real no Código)

| Camada | Arquivo | Papel atual |
|---|---|---|
| Rota Next.js | `frontend/src/app/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]/page.tsx` | Lê `id`, `problemId`, `sessionId` via `useParams()`, chama `POST /api/v1/sessions/{sessionId}/end` no `handleEndSession` e renderiza `<AttendanceSessionView />`. |
| Shell da sessão | `frontend/src/components/features/attendance/AttendanceSessionView.tsx` | Carrega `useRooms()` (para tag da sala) e `useSessionRoster(sessionId)` (`roster`, `dateLabel`, `isLoading`, `error`). Em `SessionContent`, instancia `useSessionRoles(roster.id, initialRoleStudents)` e repassa `roles` + `onSaveRole` ao `<AttendancePanel />`. |
| Orquestrador de presença | `frontend/src/components/features/attendance/AttendancePanel.tsx` | Instancia `useAttendance(sessionId, students)` obtendo `{ students: rows, error, changeStatus, updateTags }` e renderiza `<AttendanceList />`. |
| Visualização atual (lista) | `frontend/src/components/features/attendance/AttendanceList.tsx` | Calcula `occupiedRoles` (mapa `SessionRole -> { studentId, studentName }`), exibe erro e lista `<AttendanceStudentRow />` em `<ul role="list">`. |
| Item de aluno | `frontend/src/components/features/attendance/AttendanceStudentRow.tsx` | Renderiza retângulo/pílula com `Avatar`, nome, papel (`Coordenador`, `Sec. Quadro`, `Sec. Mesa` ou `Membro`), horário de registro (`recordedAt`) ou `Salvando…`, e 3 botões de ação (cada um abre seu modal já existente). |

---

## 2. O que cada aluno mostra e permite HOJE (a preservar 100% na Mesa)

1. **Dados exibidos**:
   - `student.avatarUrl` e iniciais via `<Avatar />` (esmaecido quando ausente/não presente).
   - `student.name`.
   - `student.status` (`PRESENT`, `LATE`, `ABSENT`, `JUSTIFIED` ou `null`), via `ATTENDANCE_STATUS_OPTIONS` / `PRESENT_LIKE_STATUSES`.
   - `student.recordedAt` (horário formatado `às HH:mm` quando sem papel).
   - `roleState?.role` (`COORDINATOR`, `BOARD_SECRETARY`, `TABLE_SECRETARY` ou `null`) + `roleState?.extraGrade` + `isSaving` (`student.isSaving || roleState?.isSaving`).
   - `student.tags` (tags pedagógicas aplicadas na sessão).
2. **Ações / Handlers existentes (reaproveitados sem alteração)**:
   - **Papel (`AssignRoleModal`)**: botão `aria-label="Papel de <nome>"`, desabilitado quando `!isPresentLike && role === null`, chama `onSaveRole(student.id, newRole, extraGrade)`.
   - **Tags (`StudentTagsModal`)**: botão `aria-label="Tags de <nome>"`, exibe indicador quando `effectiveTags.length > 0`, chama `onUpdateTags(student.id, newTags)`.
   - **Presença (`AttendanceStatusModal`)**: botão `aria-label="Presença de <nome>: <label ou não registrada>"`, chama `onChangeStatus(student.id, status)`.
   - **Encerrar Sessão**: botão `"Encerrar Sessão"` no `AttendanceSessionView`, chama `onEndSession` (mesmo texto, mesmo handler).

---

## 3. Como a Mesa (`AttendanceTableView.tsx`) se integra sem quebrar nenhum teste

- **Ponto de decisão**: dentro de `AttendancePanel.tsx` (que recebe `students` e chama `useAttendance`), manter `selectedStudentId` (estado puramente de UI para preservar a seleção durante trocas `12→13→12`).
- **Regra exata**:
  - `rows.length > 0 && rows.length <= 12` → renderiza `<AttendanceTableView />` (palco quadrado `aspect-square`, mesa central com dois anéis concêntricos, `N` cadeiras `<button>` posicionadas em `-90° + i * 360° / N` em `%` com encosto curvo SVG voltado para fora, navegação por setas do teclado, e painel lateral/inferior do aluno selecionado contendo exatamente os 3 botões e modais existentes: Papel, Tags e Presença).
  - `rows.length > 12` → renderiza aviso discreto não modal `"Mais de 12 alunos: exibindo em lista"` + `<AttendanceList />` atual (com os mesmos handlers e estrutura).
  - `rows.length === 0` → mantém exatamente `"Nenhum aluno nesta sessão."`.
- **Atenção crítica de compatibilidade com testes existentes**:
  - Verificar se algum teste existente de `US09` / `US10` renderiza `<AttendancePanel>` com `<= 12` alunos esperando `getByRole("button", { name: /Papel de .../ })` ou `getByRole("button", { name: /Presença de .../ })` para **qualquer** aluno da lista sem antes clicar na cadeira!
  - **Solução segura**: na arquitetura da mesa, manter o painel do aluno selecionado com os controles completos **e** garantir que todos os testes existentes de `US09`/`US10` sejam rodados imediatamente após a implementação (se algum teste de `US09`/`US10` testar diretamente `AttendancePanel` assumindo todos os botões visíveis simultaneamente, verificar se `AttendancePanel` ou `AttendanceSessionView` é o ponto de renderização da mesa).

---

## 4. O que NÃO será inventado (Backlog)
- Botões `+/-` de pontuação, ranking de participação, arrastar/trocar lugares, persistência de assento no banco, desfazer, capacidade configurável, busca/ordenação/filtros na lista. Tudo registrado em `docs/design-audit/03-backlog-fora-de-escopo.md`.
