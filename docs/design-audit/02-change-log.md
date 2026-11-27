# Log de Mudanças e Fichas de Impacto (`02-change-log.md`)

> Toda edição em arquivo de produção é precedida por sua Ficha de Impacto conforme Seção 0.4.

---

## FASE 1 — Base (Tokens, Tema Escuro, Tipografia e Alvos de Toque)

```
FICHA DE IMPACTO #1
1. Ponto do projeto que será manipulado: frontend/src/app/globals.css e frontend/src/app/layout.tsx
2. O que exatamente muda: Definição dos tokens semânticos M3 (--avalia-*, @theme inline) para tema escuro "Grafite quente" (padrão) e claro "Papel quente" ([data-theme="light"]), 8 matizes determinísticos de salas (--avalia-room-0..7), remoção de Arial forçada e @media (prefers-color-scheme: dark), adição de color-scheme: dark e atributo estático data-theme="dark" em <html>.
3. Baseado em quê (evidência): before/login__desktop__default.png e before/teacher-rooms__desktop__1-room.png mostram fundo claro de alto brilho e fonte Arial sobrescrevendo Geist; globals.css:15-26.
4. Origem da mudança: Feedback banca #1 | Nielsen H4/H8 | M3 Color & Typography | Pedido do usuário (modo escuro/cores quentes)
5. Zona: VERDE (globals.css) e VERDE COM RESSALVA (layout.tsx: data-theme="dark")
6. Isto é APENAS VISUAL? sim
7. O que NÃO muda: rotas, hooks, services, textos, roles, aria-*, data-testid, metadata.
8. Como será verificado: scripts/check-contrast.mjs + npx eslint src tests + npx tsc --noEmit + Vitest + build + screenshots after/.
9. Risco e como reverter: commit isolado [visual-only], reversível via git revert.
```

```
FICHA DE IMPACTO #2
1. Ponto do projeto que será manipulado: frontend/src/components/ui/IconButton.tsx, PrimaryButton.tsx, LoginButton.tsx, Input.tsx, Toast.tsx, Avatar.tsx, ConfirmModal.tsx
2. O que exatamente muda: IconButton de w-8 h-8 (32px) para min-w-11 min-h-11 (44×44 px); PrimaryButton e LoginButton de #757DC3 (~3,7:1) para bg-primary text-on-primary (6,15:1) com rounded-2xl; Input, Toast, Avatar e ConfirmModal migrados para tokens semânticos escuros sem alterar props ou comportamento.
3. Baseado em quê (evidência): before/teacher-rooms__desktop__1-room.png (botões de 32px no card), before/login__desktop__default.png (CTA #757DC3 de baixo contraste).
4. Origem da mudança: Feedback banca #1/#7 | Nielsen H3/H4 | M3 Touch Targets & Contrast
5. Zona: VERDE
6. Isto é APENAS VISUAL? sim
7. O que NÃO muda: props, handlers onClick/onClose/onConfirm, textos, aria-label, role, autoFocus, lógica de Esc do ConfirmModal.
8. Como será verificado: npx eslint src tests + Vitest + build.
9. Risco e como reverter: commit isolado [visual-only], reversível via git revert.
```

---

## FASE 2 — Consistência, Paleta Determinística de Salas, Desktop (Classroom) e Feedback da Banca

```
FICHA DE IMPACTO #3
1. Ponto do projeto que será manipulado: frontend/src/utils/roomColor.ts (novo), RoomCard.tsx, StudentRoomCard.tsx, RoomList.tsx, teacher-rooms/page.tsx, student-rooms/page.tsx, BottomTabBar.tsx
2. O que exatamente muda:
   - Função pura determinística getRoomHueIndex(code) / getRoomHueBgClass(code) para 8 matizes sem gradiente.
   - RoomList e student-rooms com grade responsiva (grid-cols-1 md:grid-cols-2 xl:grid-cols-3) e max-width no desktop.
   - RoomCard e StudentRoomCard no padrão cabeçalho colorido + superfície escura, chip de código retangular (rounded-xl), remoção da linha divisória atravessando o avatar no StudentRoomCard, tipografia ≥ 14px.
   - BottomTabBar reposicionada por CSS como sidebar esquerda em lg: (estilo Classroom) e mantida como barra inferior no mobile, com rótulos ≥ 12px e indicador ativo 64×32 px (w-16 h-8).
3. Baseado em quê (evidência): before/teacher-rooms__desktop__1-room.png, before/teacher-rooms__desktop__12-rooms.png, before/student-rooms__desktop__1-room.png (cards 100% largura, linha atravessando avatar, BottomTabBar esticada em 1440px, labels de 10px/11px).
4. Origem da mudança: Feedback banca #1/#2/#3/#5 | Nielsen H4/H6/H8 | M3 Navigation & Layout
5. Zona: VERDE e VERDE COM RESSALVA (roomColor.ts)
6. Isto é APENAS VISUAL? sim
7. O que NÃO muda: props de RoomCard/StudentRoomCard/RoomList/BottomTabBar, handlers, links, textos, roles (listitem), aria-labels.
8. Como será verificado: Vitest (US02, US03, US04, US25 e suíte completa) + screenshots after/ em 390/768/1440/1920px com 1 e 12 salas.
9. Risco e como reverter: commit isolado [visual-only], reversível via git revert.
```

```
FICHA DE IMPACTO #4
1. Ponto do projeto que será manipulado: Login/Cadastro (src/app/page.tsx, LoginAuth.tsx, RegisterAuth.tsx, register/page.tsx), Modais (CreateRoomModal, EditRoomModal, EnterRoomModal, LeaveRoomModal, StudentTagsModal, AssignRoleModal, AttendanceStatusModal), Carômetro (PhotoRosterList.tsx, StudentCard.tsx), Problema/Disciplina (ProblemDetailsHeader.tsx, ReleaseEvaluationButton.tsx, DisciplineHeader.tsx, DisciplineTabBar.tsx, ProblemCard.tsx, SessionTitle.tsx) e demais arquivos com hex soltos em src/.
2. O que exatamente muda: Unificação da paleta escura quente em todas as telas e modais (eliminando hex soltos em src/); remoção de pílula em "Carômetro" e chips informativos de topo (rounded-xl); alvos de toque ≥ 44 px em ProblemDetailsHeader; contêineres tonais em StudentTagsModal; aplicação da regra de ícones em ReleaseEvaluationButton.
3. Baseado em quê (evidência): before/login__desktop__default.png, before/teacher-disciplines__desktop__default.png, before/teacher-problem__desktop__default.png, before/session__desktop__12-students.png, grep de 331 hex hardcoded em src/.
4. Origem da mudança: Feedback banca #1/#3/#4/#5/#6/#7 | Nielsen H3/H4/H8 | M3 Surfaces & Shapes
5. Zona: VERDE
6. Isto é APENAS VISUAL? sim
7. O que NÃO muda: comportamento de modais (Esc/backdrop), textos, roles, aria-labels, hooks, services, fluxos.
8. Como será verificado: grep de hex em src/ (alvo: 0 fora de globals.css), eslint, tsc, build, Vitest (143/143), screenshots after/.
9. Risco e como reverter: commit isolado [visual-only], reversível via git revert.
```

---

## FASE 3 — Exceção: Tela de Sessão com Mesa Redonda (≤ 12) e Lista (> 12)

```
FICHA DE IMPACTO #5
1. Ponto do projeto que será manipulado: frontend/src/components/features/attendance/AttendanceTableView.tsx (novo), AttendancePanel.tsx, AttendanceSessionView.tsx, AttendanceList.tsx, AttendanceStudentRow.tsx, e novo teste frontend/tests/design-refresh/AttendanceTableView.test.tsx.
2. O que exatamente muda:
   - Nova visualização em mesa redonda (vista de cima, palco aspect-square com posições percentuais, mesa central com 2 anéis concêntricos, N cadeiras <button> com encosto curvo SVG voltado para fora, navegação por setas, painel do aluno selecionado reutilizando os mesmos botões e modais de Papel, Tags e Presença).
   - Alternância automática em AttendancePanel: ≤ 12 alunos → mesa; > 12 alunos → lista atual (AttendanceList) com aviso discreto "Mais de 12 alunos: exibindo em lista", preservando aluno selecionado nas transições 12→13→12.
   - Polimento visual de AttendanceSessionView (modo foco desktop, chip retangular, tokens escuros) e AttendanceList/AttendanceStudentRow.
3. Baseado em quê (evidência): before/session__desktop__12-students.png, before/session__mobile__6-students.png e análise completa em docs/design-audit/04-mesa-analise.md.
4. Origem da mudança: Exceção mesa (Seção 7) | Nielsen H2/H7/H8 | Projeção em sala
5. Zona: MESA (AttendanceTableView, AttendancePanel, AttendanceSessionView, teste novo) e VERDE (AttendanceList, AttendanceStudentRow)
6. Isto é APENAS VISUAL? sim, exceto mesa (reaproveitando 100% dos hooks, dados, modais e handlers existentes)
7. O que NÃO muda: useSessionRoster, useAttendance, useSessionRoles, AssignRoleModal, AttendanceStatusModal, StudentTagsModal, handler onEndSession, nenhum teste existente em tests/US*/.
8. Como será verificado: novos testes RTL (12→mesa, 13→lista, 12→13→12 preserva seleção, mesmos handlers) + todos os 143 arquivos Vitest existentes + screenshots after/ com 6, 12, 13 e 20 alunos em 390 e 1440 px.
9. Risco e como reverter: commit isolado [mesa], reversível via git revert.
```

---

## FASE 4 — Auditoria Pós-Captura, Contraste Escuro 100% e Refino Mobile-First

```
FICHA DE IMPACTO #6
1. Ponto do projeto que será manipulado: 82+ componentes em frontend/src/ (varredura de classes residuais de modo claro e contraste bg-primary + text-white), AttendanceTableView.tsx, AttendanceStudentRow.tsx, EvaluationStudentRow.tsx, PhotoRoster/StudentCard.tsx, ProblemCard.tsx, SessionCard.tsx, ReleaseEvaluationButton.tsx, ReportExportPanel.tsx, ReportExportModal.tsx, ReportExportActions.tsx, CreateProblemModal.tsx, ReleaseEvaluationModal.tsx, EvaluationToggleCard.tsx, FeedbackFormModal.tsx, StudentFeedbacksModal.tsx, StudentFeedbacksPanel.tsx, StudentFeedbackList.tsx, AddMemberModal.tsx, CreateGroupModal.tsx, EditGroupModal.tsx, GroupCard.tsx, PresetCriterionCard.tsx, PresetToggleCard.tsx, EvaluationReviewList.tsx, SessionQuickTagsCard.tsx, CreateRoomModal.tsx, EditRoomModal.tsx, AttendanceStatusModal.tsx, DisciplineTabBar.tsx, teacher-rooms/[id]/disciplines/page.tsx, teacher-rooms/[id]/problems/[problemId]/page.tsx, student-rooms/[id]/page.tsx, profile/page.tsx, ProfilePanel.tsx, ProfileForm.tsx, ChangePasswordForm.tsx e scripts/audit-screenshots.ts.
2. O que exatamente muda:
   - Remoção de 713 ocorrências residuais de modo claro (bg-white, bg-gray-*, text-gray-900/800/700, border-gray-*) preservando classes de contrato de testes (text-green-*, text-red-*, bg-red-*).
   - Correção de 78 incompatibilidades de contraste/superfície: modais, listas de chamada (> 12 alunos), carômetro e cards de grupo/feedback/critérios que estavam pintados em bg-primary sólido (terracota) migrados para superfície escura elevada (bg-surface + border-outline + text-on-surface); botões primários atualizados para bg-primary hover:bg-primary-hover text-on-primary; switches de toggle diferenciando estado ligado (bg-primary) vs desligado (bg-surface-highest).
   - Refino Mobile-First (390 px): espaçamento dedicado para 12 cadeiras na mesa redonda (48×48 px, anel expandido, grid de ações 2 colunas); hierarquia de 1 CTA primário em Problema (Iniciar Sessão em terracota, Liberar Avaliações tonal, Enviar Feedback e Extrair Relatório contornados em 2 colunas no rodapé mobile); SessionCard e ProblemCard escuros elevados com acento lateral; DisciplineTabBar alinhada em max-w-5xl com aba Pessoas em min-h-11; remoção de erros TS1259/TS1343 em scripts/audit-screenshots.ts + 4 novas rotas capturadas (register, profile, student-room-detail, teacher-carometro).
3. Baseado em quê (evidência): Inspeção visual dos screenshots after/ (blocos brancos em teacher-disciplines, título invisível em teacher-problem, 12 cadeiras apertadas no mobile 390 px, modais/linhas em bg-primary sólido) e varredura automatizada de classes/contraste.
4. Origem da mudança: Auditoria crítica pós-implementação | Feedback do usuário (mobile-first e consistência total de cores) | WCAG AA | M3 Dark Elevation
5. Zona: VERDE e MESA (AttendanceTableView.tsx — apenas CSS/dimensões responsivas)
6. Isto é APENAS VISUAL? sim
7. O que NÃO muda: backend, hooks, services, types, mocks, textos, aria-labels, roles, data-testids, fluxos, testes existentes em tests/US*/.
8. Como será verificado: npx tsc --noEmit + npx eslint src tests + scripts/check-contrast.mjs + 0 hex/light-residual/contrast-mismatch + npm run build + Vitest 144/144 + 36 screenshots after/ reinspecionados.
9. Risco e como reverter: commit isolado [visual-only], reversível via git revert.
```

---

# Redesign Desktop (`design/desktop-redesign` — Artboards N1 a N9)

> Branch dedicada `design/desktop-redesign` (base `fa42239`). Alterações **estritamente visuais**, apenas no breakpoint desktop (`lg` ≥ 1024 px), apenas nas 9 telas `N1`–`N9`, com **diff de pixels mobile/tablet = 0**. Toda edição abaixo foi precedida pela sua Ficha de Impacto.

## FASE 1 — Shell Desktop (Opt-in por Rota)

```
FICHA DE IMPACTO #7
1. Ponto do projeto que será manipulado: frontend/src/app/globals.css, frontend/src/components/features/navigation/BottomTabBar.tsx, frontend/src/components/features/problem-details/ProblemDetailsHeader.tsx
2. O que exatamente muda:
   - globals.css: adição de 2 tokens semânticos faltantes sem redefinir nenhum token existente (--avalia-on-primary-subtle #F0DCCB escuro / #E8ECF8 claro para subtítulos de banner; --avalia-danger-outline #9E5B52 escuro / #C81E1E claro com contraste ≥ 3:1 para botão outline de perigo), expostos em @theme inline.
   - BottomTabBar.tsx: refinamento da sidebar desktop em lg: (264 px fixa à esquerda, bg-surface sólido sem backdrop-blur em lg, marca "Avalia" 40 px + 24/700, itens Professor/Aluno 48 px com aria-current="page" e foco visível, divisor 1 px, rodapé Perfil 56 px com avatar circular 36 px bg-primary); adição das props opcionais desktopOnly e mobileActionPaddingClass (default preserva 100% do mobile e dos testes). Lista "SUAS SALAS" omitida conforme Seção 7.1 (registrada em 03-backlog-fora-de-escopo.md).
   - ProblemDetailsHeader.tsx: extração de HeaderBackButton reutilizável (mesmo botão 44×44 + ArrowLeft) e prop opt-in desktopShell (default false, mantendo telas fora de escopo 100% intocadas): em lg:, cabeçalho full-width 64 px, chip retangular rounded-lg (13/700), espaçador flex-1 e botão compartilhar circular 44×44 em bg-primary-container.
3. Baseado em quê (evidência): before/teacher-rooms__desktop__default.png, before/teacher-problem__desktop__default.png, before/student-room-detail__desktop__default.png, before/profile__desktop__default.png + artboards N3–N9 + Seções 4.1–4.3, 7.1, 8 e 9.
4. Origem: problemas relatados #1, #2, #3, #4, #5 + especificação do shell desktop (Seção 4)
5. Zona: VERDE (globals.css) e VERDE COM RESSALVA (BottomTabBar.tsx, ProblemDetailsHeader.tsx)
6. É APENAS VISUAL? sim
7. O que NÃO muda: props existentes, handlers, textos, roles, aria-label existentes, data-testid, hooks, rotas, API, telas fora de escopo; layout e pixels abaixo de lg (390×844 e 768×1024).
8. Verificação: npx eslint src tests + npx tsc --noEmit + npm run build + Vitest (BottomTabBar + suíte) + git diff --name-only.
9. Risco e reversão: commit isolado [visual-only] na branch design/desktop-redesign, reversível via git revert.
```

