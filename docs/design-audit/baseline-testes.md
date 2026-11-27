# Baseline de Testes — Redesign Desktop (`design/desktop-redesign`)

> Registrado em: 27/11/2026 | Branch: `design/desktop-redesign` | Base commit: `fa42239` (`design/visual-refresh`).

## 1. Baseline (Antes de Qualquer Alteração Visual Desktop)

| Verificação | Comando | Resultado | Observações |
|---|---|---|---|
| **ESLint (`src` e `tests`)** | `npx eslint src tests` | **PASSOU** (`exit 0`) | 0 erros, 2 warnings pré-existentes em `tests/US22/e2e/emailVerification.e2e.spec.ts` (linhas 150 e 246 — arquivo em Zona Vermelha, intocado) |
| **TypeScript (`tsc`)** | `npx tsc --noEmit` | **PASSOU** (`exit 0`) | 0 erros de tipo |
| **Build de produção** | `npm run build` | **PASSOU** (`exit 0`) | Next.js 16.3.5 (Turbopack), compilado em 6.1s, 12/12 rotas estáticas + rotas dinâmicas |
| **Vitest (unitários + integração)** | `npx vitest run --testTimeout=15000 --maxWorkers=2` | **PASSOU** (`exit 0`) | **144/144 arquivos**, **1039/1039 testes** passando |
| **Playwright E2E (configuração e viewport)** | `frontend/playwright.config.ts` | **Verificado** | Projeto `chromium` usa `devices["Desktop Chrome"]` (**viewport `1280×720`** ≥ 1024 px). Logo, o layout desktop `lg:` **estará ativo** nos testes E2E do Playwright — atenção redobrada a seletores únicos (sem duplicatas no DOM). Execução completa da suíte E2E requer perfil Spring `e2e` na porta `:8081` + `.env.e2e`. Validação ao vivo executada contra o stack real (`avalia_backend` `:8080` + `avalia_postgres`) via `scripts/audit-screenshots.ts` |
| **Screenshots `before/`** | `scripts/audit-screenshots.ts before dark` (modo backend real) | **CONCLUÍDO** (`36/36 PNGs`) | 9 telas (`N1`–`N9`) × 4 viewports (`390×844`, `768×1024`, `1440×900`, `1920×1080`) capturadas contra o backend/PostgreSQL reais (0 mocks) |

## 2. Resultado Pós-Fases (Consolidado — Fase 1 a Fase 6)

### 2.1 Evolução por Fase (`design/desktop-redesign`)

| Fase | Commit | ESLint | `tsc --noEmit` | `npm run build` | Vitest (`144` arq.) | Observações |
|---|---|---|---|---|---|---|
| **Fase 0 — Preparação** | `2d4f143` | PASS (0 err, 2 warn*) | PASS | PASS | `1039/1039` PASS | 36 PNGs `before/` capturados contra backend/PostgreSQL reais (0 mocks) |
| **Fase 1 — Tokens e Shell** | `353f2f1` | PASS (0 err, 2 warn*) | PASS | PASS | `1039/1039` PASS | `globals.css`, `BottomTabBar`, `ProblemDetailsHeader` (`HeaderBackButton`) |
| **Fase 2 — Componentes Base** | `69609d4` | PASS (0 err, 2 warn*) | PASS | PASS | `1039/1039` PASS | `roomColor`, botões, `DisciplineTabBar`, `DisciplineHeader`, `ProblemCard`, `SessionCard`, `PastSessionsList`, `ReleaseEvaluationButton`, `ReportExport*` |
| **Fase 3 — Auth (N1, N2)** | `4cd1de5` | PASS (0 err, 2 warn*) | PASS | PASS | `1039/1039` PASS | Layout dividido 44% / formulário 440 px em `/` e `/register` |
| **Fase 4 — Salas (N3, N4)** | `5c354cf` | PASS (0 err, 2 warn*) | PASS | PASS | `1039/1039` PASS | Grade `auto-fill minmax(320px, 1fr)` e cartões desktop em `/teacher-rooms` e `/student-rooms` |
| **Fase 5 — Turma, Problema, Carômetro, Sala Aluno, Perfil (N5–N9)** | `87b17ae` | PASS (0 err, 2 warn*) | PASS | PASS | `1039/1039` PASS | Shell 264 px + banner full-width + 2 colunas `minmax(0,1fr) 340px` + carômetro + perfil 2 colunas |
| **Fase 6 — Polimento e Validação Final** | *(commit atual)* | **PASS** (0 err, 2 warn*) | **PASS** | **PASS** | **`1039/1039` PASS** | Correção da cascata `xl:` (`N5`/`N6`/`N8`), contraste AA light/dark e restauração do compositing mobile/tablet (`0 px diff`) |

*\*Os 2 warnings pré-existentes pertencem a `tests/US22/e2e/emailVerification.e2e.spec.ts` (linhas 150 e 246), arquivo de teste existente em Zona Vermelha (intocado).*

### 2.2 Verificações Finais da Fase 6 (Pós-última Edição)

| Verificação | Comando | Resultado | Evidência |
|---|---|---|---|
| **ESLint (`src` e `tests`)** | `npx eslint src tests` | **PASSOU** (`exit 0`) | 0 erros, 2 warnings pré-existentes (idêntico ao baseline) |
| **TypeScript (`tsc`)** | `npx tsc --noEmit` | **PASSOU** (`exit 0`) | 0 erros de tipo |
| **Build de produção** | `npm run build` | **PASSOU** (`exit 0`) | Next.js 16.3.5 (Turbopack), todas as rotas compiladas sem erro |
| **Vitest (unitários + integração)** | `npx vitest run --testTimeout=15000 --maxWorkers=2` | **PASSOU** (`exit 0`) | **144/144 arquivos**, **1039/1039 testes** passando (0 testes modificados) |
| **Screenshots `after/` (backend real)** | `scripts/audit-screenshots.ts after dark` (modo `AUDIT_REAL_STATE`) | **CONCLUÍDO** (`36/36 PNGs`) | 9 telas (`N1`–`N9`) × 4 viewports (`390×844`, `768×1024`, `1440×900`, `1920×1080`) contra `avalia_backend` + `avalia_postgres` reais (0 mocks) |
| **Diff de pixels Mobile e Tablet (`before/` × `after/`)** | Comparação RGBA pixel a pixel (`tolerância = 0`) nos 18 PNGs (`390×844` e `768×1024`) | **PASSOU (`18/18` = `0 px diff`)** | Zero pixels divergentes em todas as 9 telas tanto em `390×844` quanto em `768×1024` |
| **Contraste WCAG 2.1 AA (escuro e claro)** | `node ../scripts/check-contrast.mjs` | **PASSOU (`65/65` = `OVERALL: ALL PASS`)** | Todos os pares de texto (≥ 4,5:1), texto grande (≥ 3,0:1) e bordas/UI (≥ 3,0:1) aprovados no tema escuro (`:root`) e tema claro (`html[data-theme="light"]`), incluindo `--avalia-on-primary-subtle` (`#F0DCCB` dark / `#F5F7FC` light) e `--avalia-danger-outline` (`#9E5B52` dark / `#B54B3E` light) |
| **Limpeza do banco de auditoria** | `seed-audit-real.mjs --cleanup` | **CONCLUÍDO** | Todos os registros temporários `audit.redesign.%@uefs.br` removidos do `avalia_postgres` |
| **Auditoria de Zona Vermelha** | `git diff design/visual-refresh..HEAD --name-only` | **PASSOU (`0` arquivos de Zona Vermelha)** | Nenhum hook, service, rota, tipo, backend, Docker, `package.json`, `layout.tsx` ou teste alterado |
