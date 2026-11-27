// scripts/audit-screenshots.ts
// Script Playwright reutilizável para capturar screenshots before/ e after/ nas 4 resoluções e múltiplos estados.
// Uso: npx tsx scripts/audit-screenshots.ts [before|after] [dark|light]
// Requer frontend rodando em AUDIT_BASE_URL (padrão http://localhost:3005).

import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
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

const TUTOR_USER = {
  id: "tutor-audit-01",
  name: "Glauber Eduardo Santos Silva",
  email: "glauber@uefs.br",
  role: "TUTOR",
};

const STUDENT_USER = {
  id: "student-audit-01",
  name: "Carla Mendes Oliveira",
  email: "carla@uefs.br",
  role: "STUDENT",
};

const SAMPLE_ROOMS = [
  { id: "room-01", name: "Engenharia de Software Aplicada", code: "EXA613", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/EXA613" },
  { id: "room-02", name: "Algoritmos e Estruturas de Dados Avançadas", code: "TEC499", semester: "", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/TEC499" },
  { id: "room-03", name: "Banco de Dados II", code: "BEA869", semester: "2026.2", tutor: "Profa. Lúcia Prado", tutorId: "tutor-other-01", joinLink: "app/join/BEA869" },
  { id: "room-04", name: "Sistemas Operacionais", code: "SIS204", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/SIS204" },
  { id: "room-05", name: "Redes de Computadores", code: "RED301", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/RED301" },
  { id: "room-06", name: "Inteligência Artificial", code: "IA510", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/IA510" },
  { id: "room-07", name: "Compiladores", code: "CMP412", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/CMP412" },
  { id: "room-08", name: "Interação Humano-Computador", code: "IHC202", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/IHC202" },
  { id: "room-09", name: "Arquitetura de Software", code: "ARQ308", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/ARQ308" },
  { id: "room-10", name: "Segurança da Informação", code: "SEG401", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/SEG401" },
  { id: "room-11", name: "Computação Gráfica", code: "CGR305", semester: "2026.2", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/CGR305" },
  { id: "room-12", name: "Metodologia de Pesquisa em Computação com Título Muito Longo", code: "MPC101", semester: "", tutor: "Glauber Eduardo Santos Silva", tutorId: "tutor-audit-01", joinLink: "app/join/MPC101" },
];

function buildStudents(count: number) {
  const baseNames = [
    "Ana Clara Vasconcelos",
    "Bruno Henrique Silva",
    "Carla Mendes Oliveira",
    "Davi Lucas Ferreira",
    "Elisa Cristina Souza",
    "Felipe Augusto Santos",
    "Gabriela Rocha Lima",
    "Heitor Gabriel Costa",
    "Ana Beatriz Nogueira",
    "João Pedro Albuquerque",
    "Larissa Fernandes Dias",
    "Matheus Eduardo Pereira",
    "Natália Vieira Campos",
    "Otávio Ribeiro Moura",
    "Patrícia Gomes Barbosa",
    "Rafael Teixeira Cunha",
    "Sofia Almeida Cardoso",
    "Thiago Nascimento Araujo",
    "Valentina Moreira Pinto",
    "Yuri Santana Correia",
  ];
  const statuses = ["PRESENT", "PRESENT", "LATE", "ABSENT", "PRESENT", "PRESENT", "JUSTIFIED", "PRESENT"];
  return Array.from({ length: count }, (_, idx) => ({
    id: `stu-${String(idx + 1).padStart(2, "0")}`,
    name: baseNames[idx % baseNames.length],
    avatarUrl: null,
    status: statuses[idx % statuses.length],
    recordedAt: "2026-11-17T13:15:00.000Z",
    role: idx === 0 ? "COORDINATOR" : idx === 1 ? "BOARD_SECRETARY" : idx === 2 ? "TABLE_SECRETARY" : null,
    tags: idx % 3 === 0 ? ["Participativo", "Boa argumentação"] : [],
  }));
}

async function setupMockApi(
  page: Page,
  options: {
    user: typeof TUTOR_USER | typeof STUDENT_USER;
    rooms: typeof SAMPLE_ROOMS;
    sessionStudentCount?: number;
  }
) {
  await page.addInitScript(
    ({ user, themeOverride }) => {
      localStorage.setItem("token", "audit-jwt-token");
      localStorage.setItem("user", JSON.stringify(user));
      if (themeOverride) {
        document.documentElement.setAttribute("data-theme", themeOverride);
      }
    },
    { user: options.user, themeOverride: THEME_OVERRIDE ?? null }
  );

  await page.route("**/api/v1/**", async (route: Route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (method === "GET" && /\/api\/v1\/rooms(\?.*)?$/.test(url)) {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(options.rooms) });
    }
    if (method === "GET" && /\/api\/v1\/rooms\/[^/]+$/.test(url)) {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(options.rooms[0] ?? SAMPLE_ROOMS[0]) });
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
        body: JSON.stringify(buildStudents(8).map((s) => ({ id: s.id, name: s.name, role: "STUDENT", avatarUrl: null }))),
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
    if (method === "GET" && /\/api\/v1\/sessions\/[^/]+$/.test(url)) {
      const count = options.sessionStudentCount ?? 8;
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "sess-01",
          sessionId: "sess-01",
          problemId: "prob-01",
          date: "2026-11-17T13:00:00.000Z",
          status: "OPEN",
          isClosed: false,
          students: buildStudents(count),
        }),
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
  const browser = await chromium.launch();
  try {
    const scenarios: Array<{
      slug: string;
      url: string;
      state: string;
      user: typeof TUTOR_USER | typeof STUDENT_USER;
      rooms: typeof SAMPLE_ROOMS;
      sessionStudentCount?: number;
      viewports?: ReadonlyArray<(typeof VIEWPORTS)[number]>;
    }> = [
      { slug: "login", url: "/", state: "default", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 1), viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
      { slug: "register", url: "/register", state: "default", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 1), viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
      { slug: "profile", url: "/profile", state: "default", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 1), viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
      { slug: "teacher-rooms", url: "/teacher-rooms", state: "1-room", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 1) },
      { slug: "teacher-rooms", url: "/teacher-rooms", state: "12-rooms", user: TUTOR_USER, rooms: SAMPLE_ROOMS, viewports: [VIEWPORTS[0], VIEWPORTS[2], VIEWPORTS[3]] },
      { slug: "student-rooms", url: "/student-rooms", state: "1-room", user: STUDENT_USER, rooms: [SAMPLE_ROOMS[2]] },
      { slug: "student-rooms", url: "/student-rooms", state: "empty", user: STUDENT_USER, rooms: [], viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
      { slug: "student-room-detail", url: "/student-rooms/room-03", state: "default", user: STUDENT_USER, rooms: [SAMPLE_ROOMS[2]], viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
      { slug: "teacher-disciplines", url: "/teacher-rooms/room-01/disciplines", state: "default", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 2), viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
      { slug: "teacher-carometro", url: "/teacher-rooms/room-01/disciplines?tab=people", state: "default", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 2), viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
      { slug: "teacher-problem", url: "/teacher-rooms/room-01/problems/prob-01", state: "default", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 2), viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
      { slug: "session", url: "/teacher-rooms/room-01/problems/prob-01/sessions/sess-01", state: "6-students", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 2), sessionStudentCount: 6, viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
      { slug: "session", url: "/teacher-rooms/room-01/problems/prob-01/sessions/sess-01", state: "12-students", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 2), sessionStudentCount: 12, viewports: [VIEWPORTS[0], VIEWPORTS[2], VIEWPORTS[3]] },
      { slug: "session", url: "/teacher-rooms/room-01/problems/prob-01/sessions/sess-01", state: "13-students", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 2), sessionStudentCount: 13, viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
      { slug: "session", url: "/teacher-rooms/room-01/problems/prob-01/sessions/sess-01", state: "20-students", user: TUTOR_USER, rooms: SAMPLE_ROOMS.slice(0, 2), sessionStudentCount: 20, viewports: [VIEWPORTS[0], VIEWPORTS[2]] },
    ];

    for (const sc of scenarios) {
      const vps = sc.viewports ?? VIEWPORTS;
      for (const vp of vps) {
        const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
        const page = await context.newPage();
        await setupMockApi(page, { user: sc.user, rooms: sc.rooms, sessionStudentCount: sc.sessionStudentCount });
        await page.goto(`${BASE_URL}${sc.url}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(500);
        if (THEME_OVERRIDE) {
          await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), THEME_OVERRIDE);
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
