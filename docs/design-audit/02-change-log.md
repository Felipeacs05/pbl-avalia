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

## FASE 2 — Peças Compartilhadas (Apenas em `lg:` e/ou Opt-in)

```
FICHA DE IMPACTO #8
1. Ponto do projeto que será manipulado: frontend/src/utils/roomColor.ts, ui/PrimaryButton.tsx, ui/LoginButton.tsx, ui/IconButton.tsx, disciplines/DisciplineTabBar.tsx, disciplines/DisciplineHeader.tsx, disciplines/ProblemCard.tsx, problem-details/SessionCard.tsx, problem-details/PastSessionsList.tsx, problem-details/ReleaseEvaluationButton.tsx, reports/ReportExportPanel.tsx, reports/ReportExportActions.tsx
2. O que exatamente muda:
   - roomColor.ts: adição de helper puro getRoomHueLgBgClass() retornando classes estáticas lg:bg-room-0..7 para aplicar a cor da disciplina apenas em lg: sem afetar mobile/tablet.
   - PrimaryButton.tsx, LoginButton.tsx, IconButton.tsx: suporte a className opcional e prop opt-in desktopTonal (em lg:, 44×44 circular bg-primary-container text-on-primary-container), preservando base < lg e telas fora de escopo.
   - DisciplineTabBar.tsx: wrapper semântico <nav aria-label="Abas da turma">, aria-current="page" na aba ativa e prop opt-in desktopMode="top-tabs" (deixando /groups fora de escopo intocada): em lg:, linha fixa de 48 px no topo abaixo do header, sem ícones, sublinhado 3 px accent.
   - DisciplineHeader.tsx: prop opt-in bannerLgBgClass para renderizar o banner colorido full-width (min-h-148, rounded-3xl, 32/700 on-primary à esquerda, descrição on-primary-subtle) apenas em lg:.
   - ProblemCard.tsx: layout CSS Grid em 2 colunas apenas em lg: (título+descrição à esquerda, 3 ícones 44×44 centralizados à direita, sem divisor), mantendo <h3> filho direto da raiz (contrato US05).
   - SessionCard.tsx e PastSessionsList.tsx: linha única horizontal em lg: (data 32/700, tag retangular verde rounded-lg, espaçador e 2 botões circulares 44×44 em bg-primary-container) e título 18/700 com mb-3.5.
   - ReleaseEvaluationButton.tsx: prop opt-in desktopOutline para botão outline pílula 48 px em lg: no painel N6.
   - ReportExportPanel.tsx e ReportExportActions.tsx: prop opt-in desktopSidebar (deixando /reports/final e EvaluationSessionView intocados) para empilhar botões tonais pílula 48 px em largura total na coluna de 340 px da N5.
3. Baseado em quê (evidência): before/teacher-disciplines__desktop__default.png (barra inferior cobrindo exportação, cards em coluna única), before/teacher-problem__desktop__default.png (sessão com divisor vertical), before/teacher-carometro__desktop__default.png + artboards N5, N6, N7 + Seções 4.4–4.6 e 5.
4. Origem: problemas relatados #1, #4, #5 + especificação das peças compartilhadas (Seções 4.4, 4.5, 5)
5. Zona: VERDE e VERDE COM RESSALVA (helpers de classe estática e props opt-in sem alterar comportamento/handlers)
6. É APENAS VISUAL? sim
7. O que NÃO muda: assinaturas existentes, props obrigatórias, handlers, textos, roles, aria-label existentes, data-testid, hooks, services, rotas, telas fora de escopo (/groups, /reports/final, /evaluate, etc.) e 0 pixels abaixo de lg.
8. Verificação: npx eslint src tests + npx tsc --noEmit + npm run build + Vitest (144/144) + git diff --name-only.
9. Risco e reversão: commit isolado [visual-only] na branch design/desktop-redesign, reversível via git revert.
```

## FASE 3 — Autenticação (`N1` Login e `N2` Cadastro)

```
FICHA DE IMPACTO #9
1. Ponto do projeto que será manipulado: frontend/src/app/page.tsx, frontend/src/components/features/auth/LoginAuth.tsx, frontend/src/app/register/page.tsx, frontend/src/components/features/auth/RegisterAuth.tsx
2. O que exatamente muda:
   - page.tsx (N1 Login) e register/page.tsx (N2 Register): em lg:, layout dividido em grid 44%/1fr com painel esquerdo decorativo da marca (quadrado 88 px raio 25 bg-primary + capelo + "Avalia" 64/700, aria-hidden="true") e coluna direita centralizada (max-w 440 px úteis + padding 40 px) com marca pequena (32 px + "Avalia" 20/700) e <h1> 32/700 alinhado à esquerda (mantendo os textos reais "Acessar Conta" e "Criar Nova Conta").
   - LoginAuth.tsx e RegisterAuth.tsx: em lg:, campos altura 48 px bg-bg padding 0 14 px texto 15 px, rótulos 14/600, gap 18 px, botão submit pílula 48 px, link de rodapé accent bold; no Register, gap 16 px nas 2 colunas de senha e modificadores lg:file:* no <input type="file"> nativo (sem alterar texto nativo do navegador).
3. Baseado em quê (evidência): before/login__desktop__default.png e before/register__desktop__default.png (cartão estreito solto sem marca "Avalia") + artboards N1 e N2 + Seções 5 e 6 (N1/N2).
4. Origem: problemas relatados #1 e #3 ("Avalia" ausente no login/cadastro) + especificação artboards N1 e N2
5. Zona: VERDE e VERDE COM RESSALVA (acréscimo apenas de decoração visual hidden lg:flex da marca)
6. É APENAS VISUAL? sim
7. O que NÃO muda: useAuth, useRegistration, handleSubmit, validações, inputs/ids/labels, textos existentes ("Acessar Conta", "Criar Nova Conta", "Entrar", "Cadastrar", "Esqueci minha senha"), links, toasts, roles e 0 pixels abaixo de lg.
8. Verificação: npx eslint src tests + npx tsc --noEmit + npm run build + Vitest (144/144) + git diff --name-only.
9. Risco e reversão: commit isolado [visual-only] na branch design/desktop-redesign, reversível via git revert.
```

## FASE 4 — Salas (`N3` Professor e `N4` Aluno)

```
FICHA DE IMPACTO #10
1. Ponto do projeto que será manipulado: frontend/src/app/teacher-rooms/page.tsx, components/features/rooms/RoomList.tsx, RoomCard.tsx, frontend/src/app/student-rooms/page.tsx, components/features/rooms-student/StudentRoomCard.tsx
2. O que exatamente muda:
   - teacher-rooms/page.tsx (N3) e student-rooms/page.tsx (N4): área de conteúdo com lg:pl-[264px], padding lg:px-10 lg:py-8 e contêiner interno max-w 1120 px úteis; cabeçalho em linha em lg: com título 32/700 à esquerda ("Avalia - Suas Salas" preservado) e botão principal existente ("Criar nova sala" / "Entrar em sala") reposicionado em DOM único (fixed no slot exato bottom-[78px] abaixo de lg com BottomTabBar mobileActionPaddingClass="pt-[68px]" para 0 diff mobile, e lg:static pílula 48 px no canto superior direito em desktop).
   - RoomList.tsx e grid de student-rooms: grade lg:grid-cols-[repeat(auto-fill,minmax(320px,1fr))] com lg:gap-6 (sem alterar grid-cols-1 md:grid-cols-2 abaixo de lg).
   - RoomCard.tsx e StudentRoomCard.tsx: lg:rounded-[20px], cabeçalho colorido lg:min-h-[96px] com título 20/700 alinhado embaixo, corpo padding 16 24 gap 10, tag de código retangular lg:rounded-lg (13/700), 3 botões circulares tonais 44×44 no rodapé do professor; preservação de LEGACY_CARD_TONES e textos testados na US04.
3. Baseado em quê (evidência): before/teacher-rooms__desktop__default.png e before/student-rooms__desktop__default.png (CTA preso no rodapé da sidebar, grade fixa) + medição exata dos pixels mobile (btnHeight=44, bottomGap=78, navHeight=135) + artboards N3 e N4 + Seção 6 (N3/N4).
4. Origem: especificação artboards N3 e N4 + Seções 4.1, 5 e 6
5. Zona: VERDE (RoomList, RoomCard, StudentRoomCard) e VERDE COM RESSALVA (reposicionamento de botão em DOM único em teacher-rooms e student-rooms)
6. É APENAS VISUAL? sim
7. O que NÃO muda: useRooms, useCopyLink, modais (Create/Edit/Enter/Confirm), handlers, textos ("Avalia - Suas Salas", "Criar nova sala", "Entrar em sala", "Tutor : ..."), roles (listitem), aria-labels, LEGACY_CARD_TONES e 0 pixels abaixo de lg.
8. Verificação: npx eslint src tests + npx tsc --noEmit + npm run build + Vitest (144/144) + git diff --name-only.
9. Risco e reversão: commit isolado [visual-only] na branch design/desktop-redesign, reversível via git revert.
```



## FASE 5 — Telas Internas (`N5`, `N6`, `N7`, `N8` e `N9`)

```
FICHA DE IMPACTO #11
1. Ponto do projeto que será manipulado:
   - N5/N7: frontend/src/app/teacher-rooms/[id]/disciplines/page.tsx, components/PhotoRoster/PhotoRosterList.tsx, StudentCard.tsx
   - N6: frontend/src/app/teacher-rooms/[id]/problems/[problemId]/page.tsx
   - N8: frontend/src/app/student-rooms/[id]/page.tsx
   - N9: frontend/src/app/profile/page.tsx, components/features/profile/ProfilePanel.tsx, ProfileForm.tsx, ProfilePhotoUpload.tsx, ChangePasswordForm.tsx, ThemeSelector.tsx
2. O que exatamente muda:
   - N5 (teacher-disciplines) & N7 (teacher-carometro): sidebar desktopOnly 264 px (BottomTabBar), cabeçalho 64 px com chip retangular lg:rounded-lg e compartilhar circular tonal, abas de topo 48 px (DisciplineTabBar desktopMode="top-tabs"), banner colorido via getRoomHueLgBgClass, layout em 2 colunas (minmax(0,1fr) 340px a partir de 1100 px úteis, colapsando para 1 coluna abaixo) com botão "+ Novo Problema" em DOM único (fixed bottom-[80px] abaixo de lg, lg:static no topo da coluna direita), "Ver Relatório Final da Turma" outline pílula 48 px e ReportExportPanel desktopSidebar; no Carômetro (N7), título 32/700 à esquerda, grade auto-fill minmax(220px,1fr) gap-5 e StudentCard vertical centralizado com avatar 80 px, nome completo com quebra de linha (sem truncar) e botão remover 44×44 no canto superior direito.
   - N6 (teacher-problem): sidebar desktopOnly 264 px, ProblemDetailsHeader desktopShell (sem abas), ramo mobile (md:hidden) 100% intocado, ramo md/desktop transformado apenas em lg: com banner colorido full-width no topo, PastSessionsList à esquerda e painel 340 px à direita contendo "Iniciar Sessão" (primário pílula 48 px sem ícone), ReleaseEvaluationButton (desktopOutline), "Enviar Feedback", "Extrair Relatório do Problema" e "Critérios e Pesos" (outline pílula 48 px sem ícone).
   - N8 (student-room-detail): sidebar desktopOnly 264 px (Aluno ativo), ProblemDetailsHeader desktopShell, ramo mobile 100% intocado, ramo md/desktop transformado apenas em lg: com banner colorido full-width (preservando nome e descrição), lista "Problemas" à esquerda com cards lg:rounded-[20px] e chevron circular 44 px, e botão "Sair da Sala" outline de perigo (lg:border-danger-outline lg:text-danger lg:rounded-full) na coluna direita.
   - N9 (profile): sidebar 264 px (Perfil ativo), cabeçalho 64 px em lg: reutilizando HeaderBackButton (router.back()) + <h1> "Meu perfil" movido em DOM único (sem compartilhar), grade em 2 colunas iguais em lg: para "Dados do perfil" (avatar 96 px ao lado da pílula tonal "Alterar foto de perfil" + dica, inputs 48 px bg-bg, e-mail desabilitado surface-high, botão Salvar pílula 48 px) e "Alterar senha" (inputs 48 px bg-bg, botão pílula 48 px), mantendo ThemeSelector compacto em lg:col-span-2.
3. Baseado em quê (evidência): before/teacher-disciplines__desktop__default.png (barra inferior cobrindo exportação), before/teacher-problem__desktop__default.png (header flutuante e colunas invertidas), before/teacher-carometro__desktop__default.png (nomes truncados e barra inferior), before/student-room-detail__desktop__default.png (header flutuante sem sidebar), before/profile__desktop__default.png (coluna estreita sem botão voltar) + artboards N5–N9 + Seções 4, 5 e 6.
4. Origem: problemas relatados #1, #2, #3, #4, #5 + especificação artboards N5, N6, N7, N8 e N9
5. Zona: VERDE e VERDE COM RESSALVA (reordenação visual/wrapper lg:, reuso de HeaderBackButton e BottomTabBar desktopOnly sem alterar comportamento/handlers)
6. É APENAS VISUAL? sim
7. O que NÃO muda: hooks, services, tipos, rotas, modais, handlers, textos existentes, aria-labels/roles/data-testids de testes, ramo mobile md:hidden, telas fora de escopo e 0 pixels abaixo de lg (390×844 e 768×1024).
8. Verificação: npx eslint src tests + npx tsc --noEmit + npm run build + Vitest (144/144) + git diff --name-only.
9. Risco e reversão: commit isolado [visual-only] na branch design/desktop-redesign, reversível via git revert.
```


## FASE 6 — Verificação Final e Ajustes de Regressão Zero

```
FICHA DE IMPACTO #12
1. Ponto do projeto que será manipulado: frontend/src/app/globals.css, components/features/navigation/BottomTabBar.tsx, app/teacher-rooms/page.tsx, app/student-rooms/page.tsx, components/features/disciplines/DisciplineTabBar.tsx, DisciplineHeader.tsx, app/teacher-rooms/[id]/disciplines/page.tsx, app/teacher-rooms/[id]/problems/[problemId]/page.tsx, app/student-rooms/[id]/page.tsx, scripts/check-contrast.mjs
2. O que exatamente muda:
   - N5, N6, N8: substituição do breakpoint arbitrário min-[1364px]: por xl: (garantindo ordem de cascata pós-lg: no Tailwind v4 para ativar as 2 colunas minmax(0,1fr) 340px em 1440×900 e 1920×1080 e colapsar abaixo de xl:) + adição de lg:content-start para eliminar o esticamento vertical do grid e fazer o banner (lg:col-span-full) cobrir 100% das 2 colunas.
   - N3, N4, N5 (regressão mobile 0 px): reposicionamento do botão primário diretamente de dentro de BottomTabBar e DisciplineTabBar apenas em lg:/xl: (mantendo 100% da árvore DOM e camada de composição intactas abaixo de lg, eliminando até o desvio ±1/255 de shadow-sm em mobile/tablet).
   - N6 (regressão tablet 768×1024 0 px): preservação do contêiner único bg-surface rounded-3xl shadow-sm border border-outline p-6 w-full lg:contents abaixo de lg, eliminando qualquer diferença de sombra em 768×1024.
   - globals.css e check-contrast.mjs: ajuste de --avalia-on-primary-subtle no tema claro de #E8ECF8 para #F5F7FC (contraste ≥ 4,5:1 sobre todos os 8 matizes claros de sala).
3. Baseado em quê (evidência): inspeção dos 9 screenshots after/ (1440×900) mostrando N5 em 1 coluna e banner parcial em N6/N8, saída de diff-mobile.mjs (desvio ±1/255 em 7 arquivos) e saída de check-contrast.mjs (4,25:1 em light-sub-esmeralda/ambar).
4. Origem: auditoria automática da Fase 6 (Seções 0.5, 4.6, 8 e 11)
5. Zona: VERDE e VERDE COM RESSALVA
6. É APENAS VISUAL? sim
7. O que NÃO muda: hooks, services, rotas, handlers, textos, roles, aria-labels, data-testids, testes existentes e telas fora de escopo.
8. Verificação: npm run build + scripts/audit-screenshots.ts after + diff-mobile.mjs (alvo: 0 px diff em 18/18) + check-contrast.mjs (ALL PASS) + inspeção visual dos 9 after/ desktop + eslint + tsc + Vitest 144/144.
9. Risco e reversão: commit isolado [visual-only] na branch design/desktop-redesign, reversível via git revert.
```
