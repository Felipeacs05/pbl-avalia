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
