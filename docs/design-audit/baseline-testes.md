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

## 2. Resultado Pós-Fases (Atualizado ao Fim de Cada Fase e na Fase 6)

*(Será preenchido ao longo das Fases 1 a 6 e consolidado na Fase 6.)*
