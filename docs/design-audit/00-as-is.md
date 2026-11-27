# Auditoria Visual As-Is e Avaliação Heurística de Nielsen (`00-as-is.md`)

> Todas as observações abaixo foram feitas olhando literalmente as 28 imagens reais capturadas em `docs/design-audit/before/` via `scripts/audit-screenshots.ts`.

---

## 1. Análise por Tela (O que eu vejo)

### 1.1 Login (`/`, Público)
- **Imagens analisadas:** `before/login__mobile__default.png`, `before/login__desktop__default.png`
- **O que eu vejo:** Fundo cinza muito claro (`#F3F4F6`) ocupando 100% da tela em 1440px, cartão branco puro (`#FFFFFF`) centralizado, título `"Acessar Conta"` em cinza escuro, dois campos com texto preto puro (`text-black`), link `"Esqueci minha senha"` em azul escuro (`#182860`) e botão `"Entrar"` em lavanda (`#757DC3`) com texto branco.
- **Problemas encontrados:**
  1. **Fadiga visual (Sev. 3 — H8 / Pedido do usuário):** excesso de branco puro e fundo claro de alto brilho (`login__desktop__default.png`, `src/app/page.tsx`).
  2. **Contraste insuficiente no CTA primário (Sev. 3 — H4 / M3):** texto branco sobre `#757DC3` tem razão ~3,7:1, abaixo do mínimo WCAG AA 4,5:1 (`LoginButton.tsx`).
  3. **Tipografia sobrescrita (Sev. 2 — H4):** `globals.css` força `font-family: Arial` no `body`, anulando a variável `--font-geist-sans`.
- **O que já está bom:** largura contida (`max-w-md`), hierarquia simples de formulário, labels explícitos.

### 1.2 Salas do Professor (`/teacher-rooms`, Professor)
- **Imagens analisadas:** `before/teacher-rooms__mobile__1-room.png`, `tablet`, `desktop`, `wide`, `12-rooms`
- **O que eu vejo:** Título `"Avalia - Suas Salas"` centralizado no topo. Em 1440px e 1920px, o card índigo (`#4354A0`) estica em **100% da largura da tela**, deixando um enorme vazio abaixo quando há 1 sala. No canto direito do card há 3 botões circulares pequenos (`w-8 h-8` = 32×32 px). No rodapé, um botão lavanda `"+ Criar nova sala"` esticado de ponta a ponta sobre a `BottomTabBar` (3 ícones de 10px esticados em 1440px).
- **Problemas encontrados:**
  1. **Card esticado em 100% da largura em desktop/wide (Sev. 3 — H8):** `RoomList.tsx` usa `<ul className="space-y-4">` sem grade responsiva (`teacher-rooms__desktop__1-room.png`).
  2. **Navegação inferior mobile esticada em desktop (Sev. 3 — H4 / H8):** `BottomTabBar.tsx` permanece fixa no rodapé em 1440/1920px com rótulos de `10px` (`text-[10px]`).
  3. **Alvos de toque abaixo de 44 px (Sev. 3 — H3 / M3):** `IconButton.tsx` mede `32×32 px` (`w-8 h-8`).
  4. **Cor única sem escalabilidade entre salas (Sev. 2 — Feedback #2):** todas as 12 salas usam exatamente `#4354A0` (`teacher-rooms__desktop__12-rooms.png`).
- **O que já está bom:** ações utilitárias com `aria-label` claros, `ConfirmModal` antes da exclusão, `Toast` de feedback.

### 1.3 Salas do Aluno (`/student-rooms`, Aluno)
- **Imagens analisadas:** `before/student-rooms__mobile__1-room.png`, `tablet`, `desktop`, `wide`, `empty`
- **O que eu vejo:** Card índigo esticado em 100% da largura no desktop. Uma linha `<hr>` horizontal atravessa o card exatamente por trás do círculo de avatar `"PL"` à direita. Abaixo dela, `"Semestre: 2026.2"` e `"Tutor : Profa. Lúcia Prado"` em `11px` (`text-[11px]`). Botão `"Entrar em sala"` lavanda preso ao rodapé em 100% da largura.
- **Problemas encontrados:**
  1. **Linha divisória atravessando o avatar (Sev. 2 — H8):** `StudentRoomCard.tsx` linhas 30–32 (`student-rooms__desktop__1-room.png`).
  2. **Texto abaixo de 12 px (Sev. 2 — H6 / M3):** `text-[11px]` nos metadados do card e `text-[10px]` na `BottomTabBar`.
  3. **Card de largura total no desktop (Sev. 3 — H8):** falta grade de cards responsiva.

### 1.4 Disciplina / Problemas e Carômetro (`/teacher-rooms/[id]/disciplines`, Professor)
- **Imagens analisadas:** `before/teacher-disciplines__mobile__default.png`, `desktop`
- **O que eu vejo:** Cabeçalho branco com pílula `EXA613 2026.2` (parece clicável). Cards de problema índigo esticados em 100% da largura. Na aba Pessoas (`PhotoRosterList.tsx`), o título `"Carômetro"` aparece dentro de uma caixa branca arredondada (`rounded-[2rem]`) com aparência de botão/pílula.
- **Problemas encontrados:**
  1. **Elemento informativo com formato de pílula (Sev. 2 — Feedback #5):** chip do topo (`rounded-full`) e bloco `"Carômetro"` (`PhotoRosterList.tsx:64`).
  2. **Fundo branco + azul saturado (Sev. 3 — H8 / Fadiga visual).**

### 1.5 Detalhes do Problema (`/teacher-rooms/[id]/problems/[problemId]`, Professor)
- **Imagens analisadas:** `before/teacher-problem__mobile__default.png`, `desktop`
- **O que eu vejo:** Cabeçalho branco com `ProblemDetailsHeader` (botões `w-9 h-9` = 36px, abaixo de 44px; tag `EXA613 - 2026.2` em pílula `rounded-full`). Coluna esquerda com botão `"Iniciar Sessão"` azul-marinho e três botões empilhados com ícones inconsistentes (`Liberar Avaliações`, `Enviar Feedback`, `Extrair Relatório do Problema`).
- **Problemas encontrados:**
  1. **Alvos de toque de 36 px no cabeçalho (Sev. 2 — H3 / M3):** `ProblemDetailsHeader.tsx` (`w-9 h-9`).
  2. **Inconsistência de ícones em CTAs primários (Sev. 2 — Feedback #6 e #7).**

### 1.6 Sessão Tutorial (`/teacher-rooms/[id]/problems/[problemId]/sessions/[sessionId]`, Professor)
- **Imagens analisadas:** `before/session__mobile__6-students.png`, `desktop__6-students`, `12-students`, `wide__12-students`, `13-students`, `20-students`
- **O que eu vejo:** Cabeçalho branco com pílula `EXA613 - 2026.2`. Caixa branca com borda azul ciano brilhante (`#0099FF`, fora da paleta!) contendo `"Sessão"`, seguida por `"Dia 17/11"`. Todos os alunos (6, 12, 13 ou 20) são renderizados como barras retangulares/pílulas empilhadas verticalmente (`AttendanceStudentRow`), onde bordas amarelo/verde/ciano de papéis competem visualmente com o azul `#3B4C9B` saturado. No desktop e wide (projetor), a visualização não remete à mesa redonda PBL e exige rolagem longa.
- **Problemas encontrados:**
  1. **Cor `#0099FF` completamente fora da paleta (Sev. 2 — Feedback #1 / H4):** `SessionTitle.tsx:16`.
  2. **Visualização única em lista para ≤ 12 alunos (Sev. 3 — Exceção Mesa / Projeção):** não aproveita a largura do desktop/projetor nem a disposição circular de tutoria PBL.
  3. **Brilho excessivo em uso prolongado (Sev. 3 — Fadiga visual).**

---

## 2. Matriz de Avaliação Heurística de Nielsen (Tela × Heurística)

Escala: `0` Conforme · `1` Cosmético · `2` Menor · `3` Maior · `4` Catastrófico.

| Tela | H1 Status | H2 Mundo real | H3 Controle | H4 Consistência | H5 Prevenção | H6 Reconhec. | H7 Eficiência | H8 Minimalismo | H9 Erros | H10 Ajuda |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Login (`/`) | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 2 | 1 | 0 |
| Salas Professor (`/teacher-rooms`) | 1 | 2 [B] | 3 [A] | 3 [A] | 0 | 2 [A] | 1 | 3 [A] | 1 | 2 [B] |
| Salas Aluno (`/student-rooms`) | 1 | 1 | 2 | 3 [A] | 0 | 2 [A] | 1 | 3 [A] | 1 | 2 [B] |
| Disciplina / Carômetro | 1 | 2 [B] | 2 [A] | 3 [A] | 0 | 1 | 1 | 2 [A] | 1 | 1 |
| Problema (`/problems/[id]`) | 1 | 3 [B] | 2 [A] | 2 [A] | 0 | 2 [B] | 1 | 2 [A] | 1 | 1 |
| Sessão (`/sessions/[id]`) | 1 | 2 [A] | 2 [A] | 3 [A] | 3 [B] | 1 | 2 [A] | 3 [A] | 2 [B] | 1 |

---

## 3. Resumo Quantitativo do Estado Atual
- **Hex hardcoded em `frontend/src/`:** 331 ocorrências (`206` em `bg-[#...`), com dezenas de variações de azul/índigo (`#4354A0`, `#3B4C9B`, `#3F4A9A`, `#182860`, `#141B5E`, `#020845`, `#757DC3`, `#5A66B3`, `#0099FF`).
- **Famílias de modais:** 3 famílias distintas (branco, índigo `#4354A0`, escuro/azul-marinho).
- **Alvos de toque < 44 px:** `IconButton` (32 px), `ProblemDetailsHeader` (36 px), botões de fechar em modais (28–32 px).
- **Textos < 12 px:** `BottomTabBar` (`10px`), `StudentRoomCard` (`11px`), `AttendanceStudentRow` (`11px` no mobile).
- **Escala de raios inconsistente:** mistura de `rounded`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-[1.5rem]`, `rounded-[2rem]`, `rounded-3xl`, `rounded-full`.
