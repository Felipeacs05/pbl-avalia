# Backlog Fora de Escopo (Zona Vermelha e Itens [B] de Nielsen)

> Todos os itens abaixo exigem alteração de comportamento, textos/ARIA usados por testes, estado global, novas rotas ou backend. Por regra da Seção 0.2, **não foram implementados** neste refresh puramente visual.

## 1. Achados de Nielsen classificados como [B]

| Heurística | Severidade | Item | Motivo de estar fora de escopo | Ação recomendada para o time |
|---|:---:|---|---|---|
| H1 | 2 | Mensagem explícita de conclusão "Relatório Extraído" na exportação (US19) | Novo comportamento/texto de feedback | Exibir banner/toast padronizado após download bem-sucedido |
| H2 | 3 | `aria-label` em inglês (`Go back`, `Share`, `Edit problem`, `Delete problem`, `Statistics`) | Pode quebrar seletores de testes existentes | Padronizar todos os `aria-label` para pt-BR junto com atualização coordenada dos testes |
| H2 | 2 | Ortografia ("Pre-set", "downlaod") | Alteração de texto visível | Corrigir strings em PR funcional dedicado |
| H3 | 2 | Fechamento por `Esc` e clique no backdrop em modais legados (`CreateRoomModal`, `EditRoomModal`, `AssignRoleModal`, `AttendanceStatusModal`, `StudentTagsModal`) | Comportamento de modal | Migrar modais legados para `<dialog>` nativo com `showModal()` e `onCancel` |
| H4 | 3 | `window.confirm` em `TutorGroupsPanel.tsx` | Comportamento/fluxo de confirmação | Substituir por `ConfirmModal` |
| H4 | 2 | Inconsistência de nomenclatura ("Criar Matéria" × "Criar nova sala" × "Suas Salas") | Alteração de textos testados | Definir glossário único PBL e atualizar telas + testes |
| H5 | 3 | `ConfirmModal` antes de "Encerrar Sessão" / "Fechar Sessão" | Comportamento/fluxo | Adicionar confirmação prévia antes do `POST /end` |
| H6 | 2 | Exibir nome do Problema e data da Sessão nos cabeçalhos de `/review`, `/evaluate/[studentId]`, `/preset` | Novo conteúdo/dados na tela | Repassar metadados do problema/sessão nos headers |
| H7 | 1 | "Marcar todos como Presente" e busca/filtro por nome na chamada | Funcionalidade nova | Avaliar para pós-MVP em turmas > 12 alunos |
| H8 | 2 | Encurtar textos instrutivos longos em `EditGradeModal` e `AssignRoleModal` | Alteração de textos | Revisar copy com UX/PO |
| H9 | 2 | Botão "Tentar novamente" em `AttendanceSessionView`, `EvaluationSessionView` e `EvaluationReviewView` | Comportamento de retry | Expor `refetch` nos hooks e conectar botão |
| H10 | 2 | Guia rápido / ajuda contextual e atalho de logout na navegação | Funcionalidade nova | Planejar na próxima sprint de usabilidade |

## 2. Recomendações de Tema, Projeção e Layout (Funcionalidade Nova)

| Item | Severidade | Motivo | Recomendação |
|---|:---:|---|---|
| Alternância manual de tema (Escuro ↔ Claro "Papel quente") | 2 | Requer estado + persistência (`localStorage`) + controle interativo novo | Os tokens `[data-theme="light"]` já estão prontos em `globals.css`; implementar botão de alternância em `/profile` ou cabeçalho |
| Modo Claro Quente de Projeção | 2 | Em projetores em sala muito iluminada, tema escuro pode perder contraste percebido | Atalho rápido "Modo projeção (claro)" na tela de sessão usando `[data-theme="light"]` já definido |
| Lista clicável de salas na sidebar (estilo Classroom) | 2 | Exigiria estado global ou nova chamada de API compartilhada entre rotas que não carregam `useRooms()` | Criar contexto leve de navegação de salas no layout autenticado |
| Estado de "Semestre:" vazio exibindo "—" ou ocultando rótulo | 1 | Alterar texto/condicional de dados | Tratar no modelo/componente quando o backend não retornar semestre |
| Camadas de estado com `color-mix()` e sistema de movimento | 1 | Evolução progressiva pós-refresh | Aplicar após aprovação do design system base |
| Hidratação SSR/Client em `/profile` (`src/hooks/useEditProfile.ts`) | 2 | Hook em Zona Vermelha lê `localStorage` sincronamente no `useState` inicial, exibindo badge `"1 Issue"` no Next.js dev | Mover leitura de `localStorage` para `useEffect` (ou estado inicial neutro) em PR funcional dedicado |

## 3. Ideias de Produto Ilustrativas dos Mockups da Sessão (Não Implementadas)

- Botões `+/-` de pontuação rápida em tempo real
- Ranking de participação ao lado da mesa
- Posições de assento persistidas no banco de dados
- Escolher, arrastar ou trocar lugar na mesa + histórico de trocas + desfazer
- Capacidade configurável da mesa e resolução de conflito de dois alunos no mesmo lugar
- Busca, ordenação e filtros na visualização em lista (> 12 alunos)

---

## 4. Itens Fora de Escopo do Redesign Desktop (`design/desktop-redesign`, N1–N9)

| Item | Tela / Componente | Motivo de estar fora de escopo (Zona Vermelha / Regra 7) | Ação recomendada |
|---|---|---|---|
| **Lista clicável "SUAS SALAS" na sidebar** | `BottomTabBar.tsx` (Seção 7.1) | 1) Rotas como `/profile` e `/student-rooms/[id]` não carregam a lista completa de salas sem nova chamada de API ou estado global novo (Zona Vermelha). 2) Mesmo nas páginas que carregam `useRooms()`, renderizar o nome da sala na sidebar duplica o texto no DOM (jsdom ignora `hidden lg:block` e Playwright roda em modo estrito em `1280×720`), quebrando seletores existentes em `tests/US03/integration/RoomsPage.integration.test.tsx`, `TeacherRoomsPage.integration.test.tsx`, `tests/US03/e2e/rooms.e2e.spec.ts` e `tests/US04/integration/StudentRoomsPage.integration.test.tsx` (`getByText(room.name)`). | Criar contexto de navegação de salas em PR funcional dedicado e atualizar seletores de teste para escopar a lista principal (`within(main)`). |
| **Tradução do botão/texto nativo `"Choose File / No file chosen"`** | `RegisterAuth.tsx` (`N2`) | O `<input type="file">` nativo exibe o texto no idioma do navegador; substituí-lo por controle customizado traduzido exige estado/markup novo (Seção 6 N2). Mantido nativo estilizado com `file:`. | Substituir por componente de upload customizado com `<label>` + estado do arquivo em PR funcional dedicado (com ajuste de testes US01 se necessário). |
| **Textos literais mantidos por contrato de teste** | `N1` (`"Acessar Conta"`), `N3`/`N4` (`"Avalia - Suas Salas"`), `N8` (descrição repetida da sala), `N6` (botão `"Critérios e Pesos"`), `N9` (`ThemeSelector`) | Alterar textos testados (`tests/US02/e2e/login.e2e.spec.ts`, `tests/US02/fixtures.ts`) ou remover elementos existentes viola Zona Vermelha / Seção 7.3. | Consolidar copy (`"Entrar"`, `"Suas Salas"`) em PR dedicado coordenado com atualização dos testes. |
| **Refatoração do DOM duplo pré-existente (`md:hidden` / `hidden md:flex`)** | `teacher-rooms/[id]/problems/[problemId]/page.tsx` (`N6`) e `student-rooms/[id]/page.tsx` (`N8`) | Ambas as telas já possuíam dois ramos (`md:hidden` e `hidden md:flex`) antes do redesign, com `data-testid` distintos (`*-mobile` vs desktop). O redesign desktop foi aplicado apenas no ramo desktop a partir de `lg:` para não duplicar novos elementos e garantir **diff = 0 em `390×844` e `768×1024`**. | Unificar os dois ramos legados em DOM único em PR futuro após revisar testes que referenciam os `data-testid` `-mobile`. |
| **Próximas telas a receber o shell desktop (fora de N1–N9)** | `/teacher-rooms/[id]/groups`, `/preset`, `/sessions/[sessionId]`, `/evaluate`, `/evaluate/[studentId]`, `/review`, `/reports/final`, `/student-rooms/[id]/problems/[problemId]`, `/student-rooms/[id]/problems/[problemId]/sessions/[sessionId]`, `/students/[studentId]/feedbacks`, `/forgot-password`, `/reset-password`, `/verify-email`, `/join/[code]`, rotas diretas | Seção 3 exige escopo restrito às 9 telas `N1`–`N9` e shell **opt-in por rota** (nunca no `layout.tsx` raiz). Todas permanecem 100% inalteradas. | Aplicar o mesmo shell opt-in incrementalmente nos próximos PRs por módulo. |

