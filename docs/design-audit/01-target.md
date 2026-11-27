# Especificação do Alvo Visual (`01-target.md`)

---

## 1. Verificação dos 7 Pontos do Feedback da Banca (Nota 2,25 / 3,0)

| # | Ponto do feedback | Estado atual (evidência) | Alvo | Como corrigir (Zona) |
|---|---|---|---|---|
| 1 | **Padronização da paleta** | **Não corrigido** — 331 hex hardcoded em `src/`; `#0099FF` em `SessionTitle.tsx`; login branco/cinza divergindo das telas internas (`before/login__desktop__default.png`, `before/session__desktop__12-students.png`). | Fonte única de verdade em `globals.css` (`--avalia-*` + `@theme inline`). Zero hex solto fora de `globals.css`. | Migrar `globals.css` e todos os componentes para tokens semânticos (**VERDE**). |
| 2 | **Escalabilidade das cores das salas** | **Não corrigido** — todas as salas do professor usam `#4354A0` fixo (`before/teacher-rooms__desktop__12-rooms.png`); aluno usa array de 3 azuis por índice. | Conjunto fechado de **8 matizes determinísticos** por hash estável do código da disciplina, sem gradiente, texto `#F6EDDD` passando ≥ 5,4:1 em todos os 8 matizes. | Função pura `getRoomHueClass(code)` em `src/utils/roomColor.ts` (**VERDE COM RESSALVA**) + tokens `--avalia-room-0..7`. |
| 3 | **Tags (inconsistência da tag "499")** | **Parcial** — código da sala aparece como `rounded` no card, `rounded-full` em `ProblemDetailsHeader` e `bg-[#C5CCE8] rounded-full` em `AttendanceSessionView`. | Padrão visual único de tag retangular (`rounded-xl`, `text-xs font-semibold`, altura consistente) com variantes semânticas (código/disciplina, status, positivo, negativo, neutro). | Alinhar classes de tags em todos os headers, cards e modais (**VERDE**). |
| 4 | **Tela de adicionar tags** | **Não corrigido** — `StudentTagsModal.tsx` usa fundo branco puro, texto preto/cinza escuro e botões brancos/roxos de baixo conforto visual. | Superfície tonal escura (`bg-surface`, `bg-surface-high`), tags em contêineres tonais (`bg-primary-container text-on-primary-container`), sem preto/branco puro. | Atualizar classes de `StudentTagsModal.tsx` (**VERDE**). |
| 5 | **Elementos informativos parecendo botão (Carômetro e chips de topo)** | **Não corrigido** — `"Carômetro"` (`PhotoRosterList.tsx:64`) está em caixa `rounded-[2rem]` com sombra; códigos no topo (`ProblemDetailsHeader`, `AttendanceSessionView`) usam `rounded-full`. | `rounded-full` exclusivo de botões/abas/avatares. Chips informativos usam `rounded-xl` sem sombra e sem hover. `"Carômetro"` renderizado como título limpo sem caixa de botão. | Ajustar classes em `PhotoRosterList.tsx`, `ProblemDetailsHeader.tsx` e `AttendanceSessionView.tsx` (**VERDE**). |
| 6 | **Ícone de caneta em "Liberar autoavaliação"** | **Parcial** — hoje usa `ClipboardCheck` em `ReleaseEvaluationButton.tsx` (não caneta), mas CTA primário de fluxo não precisa de ícone pela regra #7. | Remover ícone do CTA primário ou usar ícone semântico coerente apenas em estado liberado. | Ajustar `ReleaseEvaluationButton.tsx` seguindo regra #7 (**VERDE**). |
| 7 | **Regra de ícones em botões** | **Não corrigido** — CTAs primários misturam botões com e sem ícone (`teacher-problem__desktop__default.png`). | CTA primário de fluxo: **sem ícone**; Criar: **`+` à esquerda**; Ações utilitárias: **só ícone (44×44 px)**; Secundários: ícone só quando óbvio. | Aplicar em `PrimaryButton`, `ReleaseEvaluationButton`, `AttendanceSessionView`, `RoomCard`, `IconButton` (**VERDE**). |

---

## 2. Decisão de Identidade: Opção A (Escuro Quente) × Opção B (Escuro Índigo M3)

- **Tensão registrada:** a banca pediu fidelidade à paleta original (índigo); os usuários reais (professores em uso prolongado) relataram fadiga visual com branco + azul saturado e pediram **modo escuro com cores quentes**.
- **Comparação:**
  - **Opção A — Escuro Quente ("Grafite quente") [IMPLEMENTADA]:** fundo `#1C1814`, superfícies `#26211B` / `#2E2821`, primária terracota fechada `#864633` com texto creme `#F6EDDD` (`6,15:1`), acento âmbar `#E0A66B`. Reduz emissão de luz azul em uso de horas e elimina totalmente `#FFFFFF` e `#000000`.
  - **Opção B — Escuro Índigo M3 [DOCUMENTADA COMO ALTERNATIVA]:** fundo `#141622`, superfícies `#1D2030`, primária índigo dessaturado `#B8C3FF` com texto `#182359`. Mantém vínculo direto com o Figma antigo, porém mantém temperatura fria azulada.
- **Justificativa para a banca:** a mudança da paleta tem **evidência direta de ergonomia dos usuários** e foi arquitetada 100% com **tokens semânticos** (`bg-bg`, `bg-surface`, `bg-primary`, `text-on-surface`, etc.) em `globals.css`, garantindo 100% de consistência entre login e todas as telas internas — e permitindo trocar a identidade inteira apenas alterando os valores no `globals.css`.

---

## 3. Tokens Validados por Script (`scripts/check-contrast.mjs`)

Todos os pares foram recalculados por script WCAG 2.1. **Ajuste aplicado:** `--avalia-outline-strong` foi ajustado de `#5A4C3E` (`1,93:1`, reprovado em WCAG 1.4.11) para **`#7A6A58` (`3,06:1`)** no escuro e **`#8F7E68`** no claro, garantindo ≥ 3:1 em bordas de componentes interativos.

| Token | Escuro (`[data-theme="dark"]`, padrão) | Claro (`[data-theme="light"]`, pronto) | Contraste principal |
|---|---|---|---|
| `--avalia-bg` | `#1C1814` | `#F4EEE3` | `on-surface`: 13,36:1 (escuro) / 10,89:1 (claro) |
| `--avalia-surface` | `#26211B` | `#FBF7EF` | `on-surface`: 12,08:1 / 11,77:1 |
| `--avalia-surface-high` | `#2E2821` | `#F0E8DA` | `on-surface`: 11,03:1 / 10,34:1 |
| `--avalia-primary` | `#864633` | `#8E4B36` | `on-primary`: 6,15:1 / 6,12:1 |
| `--avalia-on-primary` | `#F6EDDD` | `#FBF7EF` | — |
| `--avalia-primary-container` | `#3A2F27` | `#EBDCC6` | `on-primary-container`: 8,43:1 / 8,19:1 |
| `--avalia-on-primary-container` | `#F0C9A8` | `#5E2F20` | — |
| `--avalia-on-surface` | `#E8DFD0` | `#3A322A` | — |
| `--avalia-on-surface-variant` | `#B3A793` | `#6B5F52` | sobre `surface`: 6,74:1 / 5,81:1 |
| `--avalia-outline` | `#38312A` | `#E2D8C6` | divisores sutis |
| `--avalia-outline-strong` | `#7A6A58` | `#8F7E68` | sobre `surface`: 3,06:1 (WCAG 1.4.11 PASS) |
| `--avalia-accent` | `#E0A66B` | `#9A5A14` | `on-accent`: 7,67:1 / 5,11:1 |
| `--avalia-on-accent` | `#2A1D10` | `#FBF7EF` | — |
| `--avalia-error` | `#E58B7E` | `#A3392C` | sobre `surface`: 6,33:1 / 6,18:1 |
| `--avalia-error-container` / `on` | `#442622` / `#F6C8C1` | `#F4DBD7` / `#691E16` | 9,02:1 / 8,88:1 |
| `--avalia-success-container` / `on` | `#233528` / `#CBE6D1` | `#DCECE0` / `#1C452B` | 9,79:1 / 8,84:1 |
| `--avalia-warning-container` / `on` | `#3D301C` / `#F4DCB0` | `#F3E5CA` / `#593808` | 9,59:1 / 8,46:1 |

### 8 Matizes Determinísticos de Salas (todos PASS ≥ 5,46:1 com `#F6EDDD` / `#FBF7EF`)
- `0` Terracota `#864633` (6,15:1) · `1` Ocre `#7A5A22` (5,46:1) · `2` Oliva `#55612E` (5,76:1) · `3` Sálvia `#3F6650` (5,60:1) · `4` Petróleo `#2F626A` (5,88:1) · `5` Ardósia `#46598A` (5,91:1) · `6` Ameixa `#6E4569` (6,65:1) · `7` Rosa-barro `#8A4452` (5,97:1).

---

## 4. Escala de Formas, Tipografia e Nielsen [A] vs [B]
- **Formas:** `rounded-xl` (12px: inputs, tags informativas, badges), `rounded-2xl` (16px: botões de ação, cards internos), `rounded-3xl` (24px: cards de sala/problema/grupo, modais), `rounded-full` (**apenas** avatares e botões/abas interativos em pílula).
- **Tipografia:** Geist (`var(--font-geist-sans)`), mínimo `12px` (`text-xs`), sem `text-[10px]`/`text-[11px]`.
- **Nielsen [A] aplicados neste trabalho:** unificação da paleta via tokens (H4), contraste AA (H4/H6), alvos ≥ 44 px (H3), remoção de ruído/divisória sobre avatar (H8), diferenciação visual interativo vs informativo (H4), mesa redonda na sessão ≤ 12 (H2/H7/H8).
- **Nielsen [B]:** todos registrados em `docs/design-audit/03-backlog-fora-de-escopo.md`.
