// scripts/audit-screenshots.ts
// Script Playwright (fora do código de produção) para capturar screenshots before/ e after/
// das 9 telas do redesign desktop (N1..N9) nos 4 viewports: 390x844, 768x1024, 1440x900 e 1920x1080.
//
// Uso:
//   npx tsx ../scripts/audit-screenshots.ts [before|after] [dark|light]
//
// Variáveis de ambiente:
//   AUDIT_BASE_URL       URL do frontend rodando (padrão: http://localhost:3005)
//   AUDIT_REAL_STATE     Caminho para JSON com tokens e IDs reais do backend ao vivo (sem mocks de rede)

import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import * as path from "node:path";

const require = createRequire(path.resolve(process.cwd(), "package.json"));
const { chromium } = require(path.resolve(process.cwd(), "node_modules", "@playwright", "test")) as {
  chromium: { launch: () => Promise<any> };
};
type Page = any;
type Route = any;

const PHASE = process.argv[2] ?? "before";
const THEME_OVERRIDE = process.argv[3]; // opcional: "light" ou "dark"
const BASE_URL = process.env.AUDIT_BASE_URL ?? "http://localhost:3005";
const REAL_STATE_PATH = process.env.AUDIT_REAL_STATE;
const OUT_DIR = path.resolve(
  process.cwd(),
  "..",
  "docs",
  "design-audit",
  PHASE
);

mkdirSync(OUT_DIR, { recursive: true });

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "wide", width: 1920, height: 1080 },
] as const;

interface RealAuditState {
  tutorToken: string;
  tutorUser: { id: string; name: string; email: string; profilePictureUrl?: string | null };
  studentToken: string;
  studentUser: { id: string; name: string; email: string; profilePictureUrl?: string | null };
  teacherRoomId: string;
  studentRoomId: string;
  problemId: string;
}

const FALLBACK_TUTOR = {
  id: "tutor-audit-01",
  name: "Glauber Eduardo Santos Silva",
  email: "glauber@uefs.br",
  role: "TUTOR",
};

const FALLBACK_STUDENT = {
  id: "student-audit-01",
  name: "Carla Mendes Oliveira",
  email: "carla@uefs.br",
  role: "STUDENT",
};

const FALLBACK_ROOMS = [
  { id: "room-01", name: "Engenharia de Software Aplicada", code: "EXA613", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/EXA613" },
  { id: "room-03", name: "Banco de Dados II", code: "BEA869", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/BEA869" },
];

function buildFallbackStudents() {
  const names = [
    "Ana Clara Vasconcelos",
    "Bruno Henrique Silva",
    "Carla Mendes Oliveira",
    "Davi Lucas Ferreira",
    "Elisa Cristina Souza",
    "Felipe Augusto Santos",
    "Gabriela Rocha Lima",
    "Heitor Gabriel Costa",
  ];
  return names.map((name, idx) => ({
    id: `stu-${String(idx + 1).padStart(2, "0")}`,
    name,
    role: "STUDENT",
    avatarUrl: null,
  }));
}

async function setupRealAuth(
  page: Page,
  token: string | null,
  user: Record<string, unknown> | null
) {
  await page.addInitScript(
    ({ authToken, authUser, themeOverride }) => {
      localStorage.clear();
      if (authToken) localStorage.setItem("token", authToken);
      if (authUser) localStorage.setItem("user", JSON.stringify(authUser));
      if (themeOverride) {
        localStorage.setItem("avalia-theme", themeOverride);
        document.documentElement.setAttribute("data-theme", themeOverride);
      } else {
        localStorage.setItem("avalia-theme", "dark");
        document.documentElement.setAttribute("data-theme", "dark");
      }
    },
    { authToken: token, authUser: user, themeOverride: THEME_OVERRIDE ?? null }
  );
}

async function setupFallbackRoutes(page: Page, rooms: typeof FALLBACK_ROOMS) {
  await page.route("**/api/v1/**", async (route: Route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (method === "GET" && /\/api\/v1\/rooms(\?.*)?$/.test(url)) {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(rooms) });
    }
    if (method === "GET" && /\/api\/v1\/rooms\/[^/]+$/.test(url)) {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(rooms[0] ?? FALLBACK_ROOMS[0]) });
    }
    if (method === "GET" && /\/api\/v1\/rooms\/[^/]+\/problems$/.test(url)) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          { id: "prob-01", title: "Problema 01 — Arquitetura Distribuída", description: "Modelagem de microsserviços em ambiente PBL." },
          { id: "prob-02", title: "Problema 02 — Consistência Eventual", description: "Análise de trade-offs CAP e resiliência." },
        ]),
      });
    }
    if (method === "GET" && /\/api\/v1\/rooms\/[^/]+\/(students|members)$/.test(url)) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(buildFallbackStudents()),
      });
    }
    if (method === "GET" && /\/api\/v1\/problems\/[^/]+$/.test(url)) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "prob-01",
          title: "Problema 01 — Arquitetura Distribuída",
          description: "Modelagem de microsserviços em ambiente PBL.",
          disciplineCode: "EXA613",
          semester: "2026.2",
          sessions: [
            { id: "sess-01", displayDate: "17/11", status: "in_progress", statusLabel: "Em andamento", isClosed: false },
          ],
        }),
      });
    }
    if (method === "GET" && /\/api\/v1\/problems\/[^/]+\/evaluation-status$/.test(url)) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ selfEvaluationReleased: false, peerEvaluationReleased: false }),
      });
    }
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify([]) });
  });
}

async function snap(page: Page, slug: string, vpName: string, state: string) {
  const filePath = path.join(OUT_DIR, `${slug}__${vpName}__${state}.png`);
  await page.screenshot({ path: filePath, fullPage: true });
  console.log(`Saved: ${path.basename(filePath)}`);
}

async function run() {
  const realState: RealAuditState | null =
    REAL_STATE_PATH && existsSync(REAL_STATE_PATH)
      ? JSON.parse(readFileSync(REAL_STATE_PATH, "utf8"))
      : null;

  console.log(
    realState
      ? `[audit-screenshots] Modo REAL BACKEND (${BASE_URL}) -> ${OUT_DIR}`
      : `[audit-screenshots] Modo offline fallback (${BASE_URL}) -> ${OUT_DIR}`
  );

  const teacherRoomId = realState?.teacherRoomId ?? "room-01";
  const studentRoomId = realState?.studentRoomId ?? "room-03";
  const problemId = realState?.problemId ?? "prob-01";

  const scenarios: Array<{
    slug: string;
    url: string;
    state: string;
    role: "public" | "tutor" | "student";
    fallbackRooms?: typeof FALLBACK_ROOMS;
  }> = [
    { slug: "login", url: "/", state: "default", role: "public" },
    { slug: "register", url: "/register", state: "default", role: "public" },
    { slug: "teacher-rooms", url: "/teacher-rooms", state: "default", role: "tutor", fallbackRooms: [FALLBACK_ROOMS[0]] },
    { slug: "student-rooms", url: "/student-rooms", state: "default", role: "student", fallbackRooms: [FALLBACK_ROOMS[1]] },
    { slug: "teacher-disciplines", url: `/teacher-rooms/${teacherRoomId}/disciplines`, state: "default", role: "tutor", fallbackRooms: [FALLBACK_ROOMS[0]] },
    { slug: "teacher-problem", url: `/teacher-rooms/${teacherRoomId}/problems/${problemId}`, state: "default", role: "tutor", fallbackRooms: [FALLBACK_ROOMS[0]] },
    { slug: "teacher-carometro", url: `/teacher-rooms/${teacherRoomId}/disciplines?tab=people`, state: "default", role: "tutor", fallbackRooms: [FALLBACK_ROOMS[0]] },
    { slug: "student-room-detail", url: `/student-rooms/${studentRoomId}`, state: "default", role: "student", fallbackRooms: [FALLBACK_ROOMS[1]] },
    { slug: "profile", url: "/profile", state: "default", role: "tutor", fallbackRooms: [FALLBACK_ROOMS[0]] },
  ];

  const browser = await chromium.launch();
  try {
    for (const sc of scenarios) {
      for (const vp of VIEWPORTS) {
        const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
        const page = await context.newPage();

        if (realState) {
          if (sc.role === "tutor") {
            await setupRealAuth(page, realState.tutorToken, realState.tutorUser);
          } else if (sc.role === "student") {
            await setupRealAuth(page, realState.studentToken, realState.studentUser);
          } else {
            await setupRealAuth(page, null, null);
          }
        } else {
          const user = sc.role === "student" ? FALLBACK_STUDENT : sc.role === "tutor" ? FALLBACK_TUTOR : null;
          await setupRealAuth(page, user ? "audit-jwt-token" : null, user);
          await setupFallbackRoutes(page, sc.fallbackRooms ?? FALLBACK_ROOMS);
        }

        await page.goto(`${BASE_URL}${sc.url}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(600);
        if (THEME_OVERRIDE) {
          await page.evaluate((t: string) => document.documentElement.setAttribute("data-theme", t), THEME_OVERRIDE);
          await page.waitForTimeout(100);
        }
        await snap(page, sc.slug, vp.name, sc.state);
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
