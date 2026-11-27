# Baseline de Testes (Antes de Qualquer Alteração)

> Registrado em: 26/11/2026 | Branch: `design/visual-refresh` | Base commit: `5e00d17` (`develop`).

| Verificação | Comando | Resultado | Observações |
|---|---|---|---|
| **Vitest (unitários + integração)** | `npx vitest run --testTimeout=15000 --maxWorkers=2` | **PASSOU** (`Test Files 143 passed (143)`, `exit 0`) | 100% da suíte passando |
| **TypeScript (`tsc`)** | `npx tsc --noEmit` | **PASSOU** (`exit 0`) | 0 erros de tipo |
| **Build de produção** | `npm run build` | **PASSOU** (`✓ Compiled successfully`, `Finished TypeScript`, `exit 0`) | Next.js 16.3.5 Turbopack |
| **ESLint (`src` e `tests`)** | `npx eslint src tests` | **PASSOU** (`exit 0`) | 0 erros, 2 warnings pré-existentes em `tests/US22/e2e/emailVerification.e2e.spec.ts` |
| **ESLint global (`npm run lint`)** | `npm run lint` | `exit 1` (apenas por pasta local não rastreada `frontend/frontend/.next/`) | Os arquivos rastreados em `src/` e `tests/` têm 0 erros |
| **Playwright E2E** | `npm run test:e2e` | Não verificado em banco E2E isolado | Requer container/perfil `e2e` em `:8081` + seed; verificado visualmente via `scripts/audit-screenshots.ts` contra Next.js real em `:3005` |

### Métricas de Código (Baseline)
- Ocorrências de hex hardcoded (`#[0-9A-Fa-f]{3,8}`) em `frontend/src/`: **331**
- Ocorrências de `bg-[#...` em `frontend/src/`: **206**
- Screenshots `before/` capturados: **28 imagens** em `docs/design-audit/before/`
