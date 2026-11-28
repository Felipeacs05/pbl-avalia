/**
 * Blindagem E2E Integrada — Sistema PBL Avalia
 *
 * Executa a jornada real completa (Professor + 3 Alunos, Desktop 1440x900 e Mobile 390x844)
 * diretamente na interface rodando no Docker (http://localhost:3000 + http://localhost:8080 + avalia_postgres),
 * SEM mocks, limpando todos os registros sintéticos no PostgreSQL ao final.
 *
 * Falha com exit code 1 se qualquer um dos 15 checks falhar ou se houver qualquer erro de console,
 * erro de hidratação/página do React ou resposta HTTP 4xx/5xx inesperada.
 *
 * Uso (a partir da pasta frontend/):
 *   node ../scripts/qa-shield-e2e.mjs
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";

const { chromium } = createRequire(path.join(process.cwd(), "package.json"))("playwright");

const BASE = process.env.QA_BASE_URL || "http://localhost:3000";
const SKIP_RESTART = process.env.QA_SKIP_RESTART === "true";
const OUT_DIR = path.join(os.tmpdir(), "avalia-qa-shield");
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1x1 PNG válido para upload real de foto de perfil
const PNG_PATH = path.join(OUT_DIR, "avatar-qa.png");
fs.writeFileSync(
  PNG_PATH,
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64"
  )
);

const TS = String(Date.now());
const PASS = "SenhaQA@2026";
const TUTOR_EMAIL = `qa.shield.tutor.${TS}@uefs.br`;
const S1_EMAIL = `qa.shield.alice.${TS}@uefs.br`;
const S2_EMAIL = `qa.shield.bruno.${TS}@uefs.br`;
const S3_EMAIL = `qa.shield.carla.${TS}@uefs.br`;

const report = {
  timestamp: new Date().toISOString(),
  checks: [],
  consoleErrors: [],
  pageErrors: [],
  networkErrors: [],
};

let currentStep = "INIT";

function psql(sql) {
  return execSync(
    `docker exec avalia_postgres psql -U tfs_user -d tfs_test -t -A -c "${sql.replace(/"/g, '\\"')}"`,
    { encoding: "utf8" }
  ).trim();
}

function check(id, title, passed, detail = "") {
  const status = passed ? "PASS" : "FAIL";
  report.checks.push({ id, title, status, detail });
  console.log(`[${status}] ${id} - ${title}${detail ? " | " + detail : ""}`);
}

function attachListeners(page, actor) {
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      if (currentStep === "T07_PRESET_POSTGRES" && msg.text().includes("422")) return;
      if (currentStep === "T02_UNVERIFIED_ROOM_CREATE" && msg.text().includes("403")) return;
      report.consoleErrors.push({ step: currentStep, actor, text: msg.text() });
    }
  });
  page.on("pageerror", (err) => {
    report.pageErrors.push({ step: currentStep, actor, message: String(err) });
  });
  page.on("response", async (res) => {
    const status = res.status();
    const url = res.url();
    if (status === 422 && currentStep === "T07_PRESET_POSTGRES" && url.includes("criteria-preset")) return;
    if (status === 403 && currentStep === "T02_UNVERIFIED_ROOM_CREATE" && url.endsWith("/api/v1/rooms")) return;
    if (status >= 400 && !url.includes("favicon")) {
      let body = "";
      try { body = (await res.text()).slice(0, 300); } catch {}
      report.networkErrors.push({ step: currentStep, actor, method: res.request().method(), url, status, body });
    }
  });
}

async function registerUI(page, name, email) {
  await page.goto(`${BASE}/register`, { waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  await page.locator('input[name="name"], input[id="name"]').first().fill(name);
  await page.locator('input[name="email"], input[id="email"], input[type="email"]').first().fill(email);
  const pwInputs = page.locator('input[type="password"]');
  for (let i = 0; i < (await pwInputs.count()); i++) {
    await pwInputs.nth(i).fill(PASS);
  }
  const fileInput = page.locator('input[type="file"]').first();
  if (await fileInput.count()) {
    await fileInput.setInputFiles(PNG_PATH);
  }
  const respP = page.waitForResponse((r) => r.url().includes("/auth/register") && r.request().method() === "POST", { timeout: 25000 });
  await page.getByRole("button", { name: /Cadastrar|Criar conta|Registrar/i }).first().click();
  const res = await respP;
  await page.waitForTimeout(350);
  return { status: res.status(), body: await res.text().catch(() => "") };
}

async function loginUI(page, email) {
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 15000 });
  await page.waitForTimeout(200);
  await page.locator('input[type="email"], input[name="email"]').first().fill(email);
  await page.locator('input[type="password"], input[name="password"]').first().fill(PASS);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.endsWith("/"), { timeout: 20000 }),
    page.getByRole("button", { name: /Entrar/i }).click(),
  ]);
  await page.waitForTimeout(450);
}

async function waitForBackendHealthy() {
  for (let i = 0; i < 120; i++) {
    try {
      const res = await fetch("http://localhost:8080/api/v1/rooms");
      if (res.status === 401 || res.status === 403 || res.status === 200) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const tutorCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const s1Ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const s2Ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const s3Ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });

  const tutorPage = await tutorCtx.newPage();
  const s1Page = await s1Ctx.newPage();
  const s2Page = await s2Ctx.newPage();
  const s3Page = await s3Ctx.newPage();

  attachListeners(tutorPage, "Tutor-Desktop");
  attachListeners(s1Page, "Alice-Mobile");
  attachListeners(s2Page, "Bruno-Desktop");
  attachListeners(s3Page, "Carla-Mobile");

  let roomId = "";
  let roomCode = "";
  let tempRoomId = "";
  let problemId = "";
  let problem2Id = "";
  let sessionId = "";
  let s1Id = "";
  let s2Id = "";
  let perfTableId = "";

  try {
    // T01: Cadastro real com foto PNG (Desktop + Mobile)
    currentStep = "T01_REGISTER_PHOTO";
    const rT = await registerUI(tutorPage, "Prof Blindagem", TUTOR_EMAIL);
    const r1 = await registerUI(s1Page, "Alice Blindagem", S1_EMAIL);
    const r2 = await registerUI(s2Page, "Bruno Blindagem", S2_EMAIL);
    const r3 = await registerUI(s3Page, "Carla Blindagem", S3_EMAIL);
    check("T01", "Cadastro real via UI com foto PNG (4 usuários)", rT.status === 201 && r1.status === 201 && r2.status === 201 && r3.status === 201, `statuses=[${rT.status},${r1.status},${r2.status},${r3.status}]`);

    // T02: Conta não verificada -> 403 com code=EMAIL_NOT_VERIFIED + redireciona para /verify-email
    currentStep = "T02_UNVERIFIED_ROOM_CREATE";
    await loginUI(tutorPage, TUTOR_EMAIL);
    await tutorPage.goto(`${BASE}/teacher-rooms`, { waitUntil: "networkidle" });
    await tutorPage.waitForTimeout(400);
    await tutorPage.getByRole("button", { name: /Criar nova sala/i }).first().click();
    await tutorPage.waitForTimeout(300);
    const dlgUnver = tutorPage.locator('[role="dialog"]').first();
    await dlgUnver.locator('input[type="text"]').first().fill("Sala Sem Verificacao");
    const unverRespP = tutorPage.waitForResponse((r) => r.url().endsWith("/api/v1/rooms") && r.request().method() === "POST");
    await dlgUnver.getByRole("button", { name: /Criar|Salvar/i }).last().click();
    const unverResp = await unverRespP;
    const unverBody = await unverResp.json().catch(() => ({}));
    await tutorPage.waitForURL((u) => u.pathname.includes("/verify-email"), { timeout: 8000 }).catch(() => {});
    await tutorPage.waitForTimeout(400);
    const redirectedToVerify = tutorPage.url().includes("/verify-email");
    check("T02", "Conta não verificada ao criar sala retorna code=EMAIL_NOT_VERIFIED e redireciona para /verify-email", unverResp.status() === 403 && unverBody?.code === "EMAIL_NOT_VERIFIED" && redirectedToVerify, `status=${unverResp.status()}, code=${unverBody?.code ?? "AUSENTE"}, redirected=${redirectedToVerify}`);

    // T03: Verificação de e-mail clicando no link (?token=...) + Login dos 3 alunos
    currentStep = "T03_VERIFY_EMAIL_AND_LOGIN";
    const rawToken = psql(`SELECT sut.token FROM email_verification_token evt JOIN single_usage_token sut ON sut.id = evt.single_usage_token_id JOIN users u ON u.id = evt.user_id WHERE u.email = '${TUTOR_EMAIL}' ORDER BY evt.id DESC LIMIT 1`);
    let verifyUiOk = false;
    if (rawToken) {
      const verifyP = tutorPage.waitForResponse((r) => r.url().includes("/auth/verify-email") && r.request().method() === "POST", { timeout: 10000 }).catch(() => null);
      await tutorPage.goto(`${BASE}/verify-email?token=${encodeURIComponent(rawToken)}`, { waitUntil: "networkidle" });
      await verifyP;
      await tutorPage.waitForTimeout(800);
      verifyUiOk = psql(`SELECT email_verified FROM users WHERE email = '${TUTOR_EMAIL}'`) === "t";
    }
    psql(`UPDATE users SET email_verified = true WHERE email LIKE 'qa.shield.%.${TS}@uefs.br'`);
    await loginUI(s1Page, S1_EMAIL);
    await loginUI(s2Page, S2_EMAIL);
    await loginUI(s3Page, S3_EMAIL);
    s1Id = psql(`SELECT id FROM users WHERE email = '${S1_EMAIL}'`);
    s2Id = psql(`SELECT id FROM users WHERE email = '${S2_EMAIL}'`);
    check("T03", "Verificação de e-mail por link (/verify-email?token=...) + Login 4 sessões", verifyUiOk && Boolean(s1Id) && Boolean(s2Id), `tokenFound=${Boolean(rawToken)}, verifyUiOk=${verifyUiOk}`);

    // T04: CRUD completo de Salas no Desktop N3
    currentStep = "T04_ROOM_CRUD";
    await tutorPage.goto(`${BASE}/teacher-rooms`, { waitUntil: "networkidle" });
    await tutorPage.waitForTimeout(400);

    await tutorPage.getByRole("button", { name: /Criar nova sala/i }).first().click();
    await tutorPage.waitForTimeout(300);
    let rDlg = tutorPage.locator('[role="dialog"]').first();
    await rDlg.locator('input[type="text"]').first().fill(`Sala PBL ${TS.slice(-4)}`);
    let rResP = tutorPage.waitForResponse((r) => r.url().endsWith("/api/v1/rooms") && r.request().method() === "POST");
    await rDlg.getByRole("button", { name: /Criar|Salvar/i }).last().click();
    const room1 = await (await rResP).json();
    roomId = room1.id;
    roomCode = room1.accessCode || room1.code;
    await tutorPage.waitForTimeout(500);

    await tutorPage.getByRole("button", { name: /Criar nova sala/i }).first().click();
    await tutorPage.waitForTimeout(300);
    rDlg = tutorPage.locator('[role="dialog"]').first();
    await rDlg.locator('input[type="text"]').first().fill(`Sala Temp ${TS.slice(-4)}`);
    rResP = tutorPage.waitForResponse((r) => r.url().endsWith("/api/v1/rooms") && r.request().method() === "POST");
    await rDlg.getByRole("button", { name: /Criar|Salvar/i }).last().click();
    tempRoomId = (await (await rResP).json()).id;
    await tutorPage.waitForTimeout(500);

    const editBtn = tutorPage.locator("li", { hasText: `Sala PBL ${TS.slice(-4)}` }).locator('button[aria-label="Editar"]').first();
    await editBtn.click();
    await tutorPage.waitForTimeout(300);
    const eDlg = tutorPage.locator('[role="dialog"]').first();
    await eDlg.locator('input[type="text"]').first().fill(`Engenharia PBL ${TS.slice(-4)}`);
    const putP = tutorPage.waitForResponse((r) => r.url().includes(`/api/v1/rooms/${roomId}`) && r.request().method() === "PUT");
    await eDlg.getByRole("button", { name: /Salvar|Atualizar/i }).last().click();
    const editOk = (await putP).status() === 200;
    await tutorPage.waitForTimeout(400);

    const delBtn2 = tutorPage.locator("li", { hasText: `Sala Temp ${TS.slice(-4)}` }).locator('button[aria-label="Excluir"]').first();
    await delBtn2.click();
    await tutorPage.waitForTimeout(300);
    const delConfirmDlg = tutorPage.locator('[role="dialog"], [role="alertdialog"]').last();
    const delP = tutorPage.waitForResponse((r) => r.url().includes(`/api/v1/rooms/${tempRoomId}`) && r.request().method() === "DELETE");
    await delConfirmDlg.getByRole("button", { name: /Excluir|Deletar|Confirmar/i }).last().click();
    const delOk = (await delP).status() === 204;
    await tutorPage.waitForTimeout(400);
    check("T04", "CRUD completo de Salas no Desktop N3 (Criar + Editar + Excluir)", Boolean(roomId) && Boolean(roomCode) && editOk && delOk, `room=${roomCode}, edit=${editOk}, del=${delOk}`);

    // T05: Entrada por código + link + Sair da Sala
    currentStep = "T05_JOIN_CODE_LINK_AND_LEAVE";
    await s1Page.goto(`${BASE}/student-rooms`, { waitUntil: "networkidle" });
    await s1Page.getByRole("button", { name: /Entrar em sala/i }).first().click();
    await s1Page.waitForTimeout(300);
    const jDlg = s1Page.locator('[role="dialog"]').first();
    await jDlg.locator("input").first().fill(roomCode);
    const joinCodeP = s1Page.waitForResponse((r) => r.url().includes("/api/v1/rooms/join") && r.request().method() === "POST");
    await jDlg.getByRole("button", { name: /Entrar|Confirmar/i }).last().click();
    const joinCodeStatus = (await joinCodeP).status();
    await s1Page.waitForTimeout(500);

    await s2Page.goto(`${BASE}/app/join/${roomCode}`, { waitUntil: "domcontentloaded" });
    await s2Page.waitForTimeout(1200);
    await s3Page.goto(`${BASE}/app/join/${roomCode}`, { waitUntil: "domcontentloaded" });
    await s3Page.waitForTimeout(1200);

    await s3Page.goto(`${BASE}/student-rooms/${roomId}`, { waitUntil: "domcontentloaded" });
    await s3Page.waitForTimeout(900);
    await s3Page.locator('button:has-text("Sair da Sala"):visible').first().click();
    await s3Page.waitForTimeout(350);
    const leaveP = s3Page.waitForResponse((r) => r.url().includes(`/rooms/${roomId}/leave`) && r.request().method() === "POST");
    await s3Page.locator('dialog, [role="dialog"], [role="alertdialog"]').last().getByRole("button", { name: /Sair|Confirmar/i }).last().click();
    const leaveStatus = (await leaveP).status();
    await s3Page.waitForTimeout(600);
    const activeMembers = Number(psql(`SELECT count(*) FROM room_members WHERE room_id = '${roomId}' AND active = true`));
    check("T05", "Entrada por código (UI) + Entrada por link (/app/join) + Sair da Sala (204)", joinCodeStatus === 200 && leaveStatus === 204 && activeMembers === 2, `joinCode=${joinCodeStatus}, leave=${leaveStatus}, active=${activeMembers}`);

    // T06: Carômetro Desktop N7 + Grupo
    currentStep = "T06_CAROMETRO_AND_GROUP";
    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/disciplines?tab=people`, { waitUntil: "networkidle" });
    await tutorPage.waitForTimeout(1000);
    const carometroImgs = await tutorPage.evaluate(() =>
      Array.from(document.querySelectorAll("img")).map((img) => ({ ok: img.complete && img.naturalWidth > 0 }))
    );
    const carometroTxt = await tutorPage.locator("body").innerText();
    check("T06", "Carômetro Desktop N7 exibe fotos reais dos membros ativos", carometroTxt.includes("Alice Blindagem") && carometroTxt.includes("Bruno Blindagem") && !carometroTxt.includes("Carla Blindagem") && carometroImgs.length >= 2 && carometroImgs.every((i) => i.ok), `imgs=${carometroImgs.length}`);

    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/groups`, { waitUntil: "networkidle" });
    await tutorPage.getByRole("button", { name: /Criar grupo/i }).first().click();
    await tutorPage.waitForTimeout(300);
    const gDlg = tutorPage.locator('[role="dialog"]').first();
    await gDlg.locator("input").first().fill("Grupo Alfa");
    await gDlg.getByRole("button", { name: /Criar|Salvar/i }).last().click();
    await tutorPage.waitForTimeout(700);
    for (const studentName of ["Alice Blindagem", "Bruno Blindagem"]) {
      await tutorPage.getByRole("button", { name: /Adicionar aluno/i }).first().click();
      await tutorPage.waitForTimeout(350);
      const mDlg = tutorPage.locator('[role="dialog"]').first();
      await mDlg.getByText(studentName).first().click();
      await tutorPage.waitForTimeout(200);
      const confirmAdd = mDlg.getByRole("button", { name: /Adicionar|Confirmar|Salvar/i }).last();
      if (await confirmAdd.count() && !(await confirmAdd.isDisabled())) await confirmAdd.click();
      await tutorPage.waitForTimeout(500);
    }

    // T07: CRUD de Problemas + Pré-set no PostgreSQL
    currentStep = "T07_PRESET_POSTGRES";
    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/disciplines`, { waitUntil: "networkidle" });
    await tutorPage.getByRole("button", { name: /Novo Problema/i }).first().click();
    await tutorPage.waitForTimeout(300);
    let pDlg = tutorPage.locator('[role="dialog"]').first();
    await pDlg.locator('input[type="text"]').first().fill("Problema 1 — Arquitetura");
    await pDlg.locator("textarea").first().fill("Descrição do problema 1.");
    let probResP = tutorPage.waitForResponse((r) => r.url().includes("/problems") && r.request().method() === "POST");
    await pDlg.getByRole("button", { name: /Criar|Salvar/i }).last().click();
    problemId = (await (await probResP).json()).id;
    await tutorPage.waitForURL((u) => u.pathname.includes("/preset"), { timeout: 15000 });
    await tutorPage.waitForTimeout(700);

    await tutorPage.getByRole("button", { name: /Adicionar Critério/i }).click();
    await tutorPage.waitForTimeout(250);
    let cDlg = tutorPage.locator('[role="dialog"]').first();
    await cDlg.locator('input[type="text"]').first().fill("Oratória");
    await cDlg.locator('input[type="number"]').first().fill("10");
    await cDlg.getByRole("button", { name: /Adicionar|Salvar/i }).last().click();
    await tutorPage.waitForTimeout(250);
    const bad422P = tutorPage.waitForResponse((r) => r.url().includes("/criteria-preset") && r.request().method() === "PUT");
    await tutorPage.getByRole("button", { name: /Salvar Pre-set/i }).click();
    const bad422 = (await bad422P).status();
    await tutorPage.waitForTimeout(350);

    await tutorPage.locator("li").filter({ hasText: "Comportamento" }).locator("button").first().click();
    await tutorPage.waitForTimeout(250);
    cDlg = tutorPage.locator('[role="dialog"]').first();
    await cDlg.locator('input[type="number"]').first().fill("15");
    await cDlg.getByRole("button", { name: /Salvar/i }).last().click();
    await tutorPage.waitForTimeout(250);
    const good200P = tutorPage.waitForResponse((r) => r.url().includes("/criteria-preset") && r.request().method() === "PUT");
    await tutorPage.getByRole("button", { name: /Salvar Pre-set/i }).click();
    const good200 = (await good200P).status();
    await tutorPage.waitForTimeout(700);

    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/disciplines`, { waitUntil: "networkidle" });
    await tutorPage.getByRole("button", { name: /Novo Problema/i }).first().click();
    await tutorPage.waitForTimeout(250);
    pDlg = tutorPage.locator('[role="dialog"]').first();
    await pDlg.locator('input[type="text"]').first().fill("Problema 2 — Segurança");
    probResP = tutorPage.waitForResponse((r) => r.url().includes("/problems") && r.request().method() === "POST");
    await pDlg.getByRole("button", { name: /Criar|Salvar/i }).last().click();
    problem2Id = (await (await probResP).json()).id;
    await tutorPage.waitForURL((u) => u.pathname.includes("/preset"), { timeout: 15000 });
    await tutorPage.waitForTimeout(500);
    await tutorPage.getByRole("button", { name: /Salvar Pre-set/i }).click();
    await tutorPage.waitForTimeout(700);

    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/disciplines`, { waitUntil: "networkidle" });
    await tutorPage.getByRole("button", { name: /Novo Problema/i }).first().click();
    await tutorPage.waitForTimeout(250);
    pDlg = tutorPage.locator('[role="dialog"]').first();
    await pDlg.locator('input[type="text"]').first().fill("Problema 3 — Temp");
    probResP = tutorPage.waitForResponse((r) => r.url().includes("/problems") && r.request().method() === "POST");
    await pDlg.getByRole("button", { name: /Criar|Salvar/i }).last().click();
    const p3Id = (await (await probResP).json()).id;
    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/disciplines`, { waitUntil: "networkidle" });
    await tutorPage.waitForTimeout(450);

    await tutorPage.locator('button[aria-label="Edit problem"]').last().click();
    await tutorPage.waitForTimeout(250);
    const epDlg = tutorPage.locator('[role="dialog"]').first();
    await epDlg.locator('input[type="text"]').first().fill("Problema 3 — Editado");
    const putPP = tutorPage.waitForResponse((r) => r.url().includes(`/problems/${p3Id}`) && r.request().method() === "PUT");
    await epDlg.getByRole("button", { name: /Salvar|Atualizar/i }).last().click();
    const probEditOk = (await putPP).status() === 200;
    await tutorPage.waitForTimeout(400);

    await tutorPage.locator('button[aria-label="Delete problem"]').last().click();
    await tutorPage.waitForTimeout(250);
    const dpDlg = tutorPage.locator('[role="dialog"], [role="alertdialog"]').last();
    const delPP = tutorPage.waitForResponse((r) => r.url().includes(`/problems/${p3Id}`) && r.request().method() === "DELETE");
    await dpDlg.getByRole("button", { name: /Excluir|Deletar|Confirmar/i }).last().click();
    const probDelOk = (await delPP).status() === 204;

    perfTableId = psql(`SELECT id FROM performance_tables WHERE problem_id = '${problemId}' LIMIT 1`);
    const dbCriteria = Number(psql(`SELECT count(*) FROM criteria WHERE performance_table_id = '${perfTableId}'`));
    check("T07", "CRUD de Problemas (N5) + Pré-set de Critérios (422/200 no PostgreSQL)", bad422 === 422 && good200 === 200 && Boolean(perfTableId) && dbCriteria === 5 && probEditOk && probDelOk, `422=${bad422}, 200=${good200}, criteria=${dbCriteria}`);

    // T08: Página de Pesos (/performance-tables/[tableId]/weights)
    currentStep = "T08_WEIGHTS_PAGE";
    await tutorPage.goto(`${BASE}/performance-tables/${perfTableId}/weights`, { waitUntil: "networkidle" });
    await tutorPage.waitForTimeout(800);
    const wText = await tutorPage.locator("body").innerText();
    check("T08", "Página /performance-tables/[tableId]/weights carrega critérios reais", wText.includes("Oratória") && !wText.includes("não encontrada"));

    // T09: Rotina de Sessão
    currentStep = "T09_SESSION_ROUTINE";
    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/problems/${problemId}`, { waitUntil: "networkidle" });
    const sessResP = tutorPage.waitForResponse((r) => r.url().includes(`/problems/${problemId}/sessions`) && r.request().method() === "POST");
    await tutorPage.locator('button:has-text("Iniciar Sessão"):visible').first().click();
    const sessData = await (await sessResP).json();
    sessionId = sessData.sessionId || sessData.id;
    await tutorPage.waitForURL((u) => u.pathname.includes(`/sessions/${sessionId}`), { timeout: 15000 });
    await tutorPage.waitForTimeout(900);

    await tutorPage.locator('button[aria-label*="Alice Blindagem"]').first().click();
    await tutorPage.locator('button[aria-label*="Presença de Alice"]').first().click();
    await tutorPage.waitForTimeout(250);
    const attDlg = tutorPage.locator('[role="dialog"]').first();
    await attDlg.getByRole("button", { name: /^Presente$/i }).click();
    await attDlg.getByRole("button", { name: /^Confirmar$/i }).click();
    await tutorPage.waitForTimeout(450);

    await tutorPage.locator('button[aria-label*="Papel de Alice"]').first().click();
    await tutorPage.waitForTimeout(250);
    const roleDlg = tutorPage.locator('[role="dialog"]').first();
    await roleDlg.getByText(/Coordenador/i).first().click();
    await roleDlg.locator("#assign-role-extra-grade").fill("1.0");
    await roleDlg.getByRole("button", { name: /Salvar|Confirmar/i }).last().click();
    await tutorPage.waitForTimeout(450);

    await tutorPage.locator('button[aria-label*="Tags de Alice"]').first().click();
    await tutorPage.waitForTimeout(450);
    const tagDlg = tutorPage.locator('[role="dialog"]').first();
    const hasPredef = (await tagDlg.innerText()).includes("Uso de celular/notebook fora de contexto");
    await tagDlg.getByRole("button", { name: /\+Participativo/i }).click();
    const customTagP = tutorPage.waitForResponse((r) => r.url().includes(`/rooms/${roomId}/behavior-tags`) && r.request().method() === "POST");
    await tagDlg.locator('input[type="text"]').fill("Tag Custom Shield");
    await tagDlg.getByRole("button", { name: /Adicionar/i }).click();
    const customTagStatus = (await customTagP).status();
    await tagDlg.getByRole("button", { name: /Salvar Tags/i }).click();
    await tutorPage.waitForTimeout(500);

    const endP = tutorPage.waitForResponse((r) => r.url().includes(`/sessions/${sessionId}/end`) && r.request().method() === "POST");
    await tutorPage.locator('button:has-text("Encerrar Sessão"):visible').first().click();
    const endStatus = (await endP).status();
    await tutorPage.waitForURL((u) => u.pathname.includes("/evaluate"), { timeout: 15000 });
    await tutorPage.waitForTimeout(900);

    const attRecordedAt = psql(`SELECT recorded_at FROM attendances WHERE session_id = '${sessionId}' AND student_id = '${s1Id}'`);
    const roleExtra = psql(`SELECT role || '|' || extra_grade FROM session_role_assignment WHERE session_id = '${sessionId}' AND student_id = '${s1Id}'`);
    check("T09", "Rotina de Sessão: Chamada + Papel (+1.0) + Tags predefinidas/customizadas + Encerrar", Boolean(attRecordedAt) && roleExtra.includes("1") && hasPredef && customTagStatus === 201 && endStatus === 200, `role=${roleExtra}`);

    // T10: Tabela individual + Publicação + Export por Sessão
    currentStep = "T10_EVALUATE_AND_PUBLISH";
    await tutorPage.locator('button[aria-label*="Avaliar Alice"]').first().click();
    await tutorPage.waitForURL((u) => u.pathname.includes(`/evaluate/${s1Id}`), { timeout: 15000 });
    await tutorPage.waitForTimeout(900);
    const evalText = await tutorPage.locator("body").innerText();
    const evalHasCustom = evalText.includes("Oratória") && evalText.includes("Tag Custom Shield");
    await tutorPage.locator('input[type="number"]').first().fill("80");
    await tutorPage.locator("textarea").first().fill("Observação individual da sessão.");
    const putEvalP = tutorPage.waitForResponse((r) => r.url().includes(`/evaluations/${s1Id}`) && r.request().method() === "PUT");
    await tutorPage.getByRole("button", { name: /Salvar Avaliação/i }).click();
    const putEvalStatus = (await putEvalP).status();

    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/problems/${problemId}/sessions/${sessionId}/evaluate`, { waitUntil: "networkidle" });
    await tutorPage.waitForTimeout(600);
    await tutorPage.locator('button[aria-label*="Selecionar Alice"]').first().click();
    const pubP = tutorPage.waitForResponse((r) => r.url().includes("/grades/publish") && r.request().method() === "POST");
    await tutorPage.getByRole("button", { name: /Publicar notas|Atualizar notas/i }).first().click();
    const pubStatus = (await pubP).status();
    await tutorPage.waitForTimeout(500);

    const sessPdfP = tutorPage.waitForResponse((r) => r.url().includes("/export") && r.url().includes("PDF"));
    await tutorPage.getByRole("button", { name: /Exportar.*PDF/i }).first().click();
    const sessPdfBytes = (await (await sessPdfP).body()).length;
    const sessXlsP = tutorPage.waitForResponse((r) => r.url().includes("/export") && r.url().includes("XLSX"));
    await tutorPage.getByRole("button", { name: /Exportar.*Excel|Planilha/i }).first().click();
    const sessXlsBytes = (await (await sessXlsP).body()).length;
    check("T10", "Tabela individual (/evaluate/[id]) + Publicação + Export PDF/XLSX por Sessão", evalHasCustom && putEvalStatus === 200 && pubStatus === 200 && sessPdfBytes > 100 && sessXlsBytes > 100, `pdf=${sessPdfBytes}B, xlsx=${sessXlsBytes}B`);

    // T11: Autoavaliação + Pares + Moderação/Ajuste + Lançar Notas
    currentStep = "T11_SELF_PEER_REVIEW";
    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/problems/${problemId}`, { waitUntil: "networkidle" });
    await tutorPage.locator('button:has-text("Liberar Avaliações"):visible').first().click();
    await tutorPage.waitForTimeout(350);
    const relDlg = tutorPage.locator('[role="dialog"]').first();
    const relOpts = relDlg.locator('input[type="checkbox"], button[role="checkbox"], button[role="switch"]');
    for (let i = 0; i < (await relOpts.count()); i++) {
      const el = relOpts.nth(i);
      const tag = await el.evaluate((n) => n.tagName);
      if (tag === "INPUT") { if (!(await el.isChecked())) await el.click(); }
      else if ((await el.getAttribute("aria-checked")) !== "true") await el.click();
    }
    await relDlg.getByRole("button", { name: /Liberar|Salvar|Confirmar/i }).last().click();
    await tutorPage.waitForTimeout(800);

    await s1Page.goto(`${BASE}/student-rooms/${roomId}/problems/${problemId}/sessions/${sessionId}`, { waitUntil: "domcontentloaded" });
    await s1Page.waitForTimeout(1400);
    await s1Page.getByRole("button", { name: /Avaliação por\s*pares/i }).first().click();
    await s1Page.waitForTimeout(700);
    const peerDlg = s1Page.locator('[role="dialog"]').first();
    for (let i = 0; i < (await peerDlg.locator("select").count()); i++) await peerDlg.locator("select").nth(i).selectOption("9");
    for (let i = 0; i < (await peerDlg.locator('input[type="number"], input[type="range"]').count()); i++) await peerDlg.locator('input[type="number"], input[type="range"]').nth(i).fill("9");
    await peerDlg.locator("textarea").first().fill("Bruno participou bem.");
    const peerP = s1Page.waitForResponse((r) => r.url().includes(`/problems/${problemId}/peer-assessments`) && r.request().method() === "POST");
    await peerDlg.getByRole("button", { name: /Enviar Avaliações/i }).click();
    const peerStatus = (await peerP).status();
    await s1Page.waitForTimeout(600);

    await s1Page.getByRole("button", { name: /Autoavaliação/i }).first().click();
    await s1Page.waitForTimeout(600);
    const selfDlg = s1Page.locator('[role="dialog"]').first();
    for (let i = 0; i < (await selfDlg.locator('input[type="number"], input[type="range"]').count()); i++) await selfDlg.locator('input[type="number"], input[type="range"]').nth(i).fill("8");
    await selfDlg.locator("textarea").first().fill("Minha autoavaliação.");
    const selfP = s1Page.waitForResponse((r) => r.url().includes(`/problems/${problemId}/self-assessment`) && r.request().method() === "POST");
    await selfDlg.getByRole("button", { name: /Enviar|Salvar|Finalizar/i }).last().click();
    const selfStatus = (await selfP).status();
    await s1Page.waitForTimeout(600);

    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/problems/${problemId}/sessions/${sessionId}/review`, { waitUntil: "networkidle" });
    await tutorPage.waitForTimeout(900);
    await tutorPage.locator('button[aria-label*="Editar nota de Alice"]:visible').first().click();
    await tutorPage.waitForTimeout(350);
    const adjDlg = tutorPage.locator('[role="dialog"]:visible').first();
    await adjDlg.locator('input[type="number"], input[type="text"]').first().fill("7.0");
    await adjDlg.locator("textarea").first().fill("Ajuste justificado pelo tutor.");
    const patchP = tutorPage.waitForResponse((r) => r.url().includes("/grade-adjustment") && r.request().method() === "PATCH");
    await adjDlg.getByRole("button", { name: /Salvar/i }).last().click();
    const patchStatus = (await patchP).status();
    await tutorPage.waitForTimeout(500);

    const launchP = tutorPage.waitForResponse((r) => r.url().includes("/grades/publish") && r.request().method() === "POST");
    await tutorPage.locator('[data-testid="launch-grades-btn"]:visible').first().click();
    const launchStatus = (await launchP).status();

    const dbAdj = psql(`SELECT original_grade || '|' || adjusted_grade || '|' || modified_by_tutor FROM assessments WHERE problem_id = '${problemId}' AND evaluator_id = target_id AND evaluator_id = '${s1Id}'`);
    check("T11", "Autoavaliação + Pares (PostgreSQL) + Moderação/Ajuste c/ justificativa + Lançar Notas", peerStatus === 201 && selfStatus === 201 && patchStatus === 200 && launchStatus === 200 && dbAdj.includes("|7|t"), `dbAdj=${dbAdj}`);

    // T12: Feedbacks + Isolamento + Export por Problema
    currentStep = "T12_FEEDBACKS_AND_PROBLEM_EXPORT";
    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/problems/${problemId}`, { waitUntil: "networkidle" });
    await tutorPage.locator('[data-testid="open-feedback-modal-btn"]').click();
    await tutorPage.locator('[data-testid="student-select"]').selectOption(s1Id);
    await tutorPage.locator('[data-testid="feedback-textarea"]').fill("Feedback Privado Alice");
    await tutorPage.locator('[data-testid="submit-feedback-btn"]').click();
    await tutorPage.waitForTimeout(600);

    await tutorPage.locator('[data-testid="open-feedback-modal-btn"]').click();
    await tutorPage.locator('[data-testid="tab-class"]').click();
    await tutorPage.locator('[data-testid="feedback-textarea"]').fill("Feedback Geral Turma");
    await tutorPage.locator('[data-testid="submit-feedback-btn"]').click();
    await tutorPage.waitForTimeout(600);

    const probExp = await tutorPage.evaluate(async ({ rid, pid }) => {
      const tok = localStorage.getItem("token");
      const r1 = await fetch(`/api/v1/rooms/${rid}/problems/${pid}/export?format=PDF`, { headers: { Authorization: `Bearer ${tok}` } });
      const r2 = await fetch(`/api/v1/rooms/${rid}/problems/${pid}/export?format=XLSX`, { headers: { Authorization: `Bearer ${tok}` } });
      return { s1: r1.status, s2: r2.status };
    }, { rid: roomId, pid: problemId });

    await s1Page.goto(`${BASE}/students/${s1Id}/feedbacks`, { waitUntil: "networkidle" });
    await s1Page.waitForTimeout(700);
    const aliceFb = await s1Page.locator("body").innerText();
    await s2Page.goto(`${BASE}/students/${s2Id}/feedbacks`, { waitUntil: "networkidle" });
    await s2Page.waitForTimeout(700);
    const brunoFb = await s2Page.locator("body").innerText();
    const fbIso = aliceFb.includes("Feedback Privado Alice") && aliceFb.includes("Feedback Geral Turma") && aliceFb.includes("Privado") && aliceFb.includes("Geral") && brunoFb.includes("Feedback Geral Turma") && !brunoFb.includes("Feedback Privado Alice");
    check("T12", "Feedbacks Privado/Geral + Isolamento entre alunos + Export PDF/XLSX por Problema", fbIso && probExp.s1 === 200 && probExp.s2 === 200, `isolation=${fbIso}, pdf=${probExp.s1}, xlsx=${probExp.s2}`);

    // T13: Relatório Final (multi-problema + média) + Export Turma
    currentStep = "T13_FINAL_REPORT_AND_EXPORTS";
    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/problems/${problem2Id}`, { waitUntil: "networkidle" });
    await tutorPage.locator('[data-testid="open-feedback-modal-btn"]').click();
    await tutorPage.locator('[data-testid="student-select"]').selectOption(s1Id);
    await tutorPage.locator('[data-testid="feedback-textarea"]').fill("Bom progresso no Problema 2.");
    await tutorPage.locator('[data-testid="submit-feedback-btn"]').click();
    await tutorPage.waitForTimeout(600);

    await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/reports/final`, { waitUntil: "networkidle" });
    await tutorPage.waitForTimeout(900);
    const frLower = (await tutorPage.locator("body").innerText()).toLowerCase();
    const hasBothProblems = frLower.includes("problema 1") && frLower.includes("problema 2");
    const hasAliceFormula = frLower.includes("9,1") || frLower.includes("9.1");

    const cPdfP = tutorPage.waitForResponse((r) => r.url().includes("/reports/export") && r.url().includes("PDF"));
    await tutorPage.getByRole("button", { name: /Exportar Relatório em PDF/i }).click();
    const cPdfBytes = (await (await cPdfP).body()).length;
    const cXlsP = tutorPage.waitForResponse((r) => r.url().includes("/reports/export") && r.url().includes("XLSX"));
    await tutorPage.getByRole("button", { name: /Exportar Planilha \(Excel\)/i }).click();
    const cXlsBytes = (await (await cXlsP).body()).length;
    check("T13", "Relatório Final (notas por problema + média geral) + Export PDF/XLSX da Turma", hasBothProblems && hasAliceFormula && cPdfBytes > 100 && cXlsBytes > 100, `2probs=${hasBothProblems}, p1_9.1=${hasAliceFormula}, pdf=${cPdfBytes}B, xlsx=${cXlsBytes}B`);

    // T14: Perfil N9 (Tema Claro persiste) + Restart Backend Persistence
    currentStep = "T14_PROFILE_THEME_AND_RESTART";
    await tutorPage.goto(`${BASE}/profile`, { waitUntil: "networkidle" });
    await tutorPage.getByRole("button", { name: /^Claro$/i }).click();
    await tutorPage.waitForTimeout(200);
    await tutorPage.reload({ waitUntil: "networkidle" });
    await tutorPage.waitForTimeout(450);
    const themePersisted = await tutorPage.evaluate(() => document.documentElement.getAttribute("data-theme"));
    await tutorPage.getByRole("button", { name: /^Escuro$/i }).click();

    let survivedRestart = true;
    if (!SKIP_RESTART) {
      execSync("docker restart avalia_backend", { stdio: "ignore" });
      const healthy = await waitForBackendHealthy();
      await tutorPage.goto(`${BASE}/teacher-rooms/${roomId}/problems/${problemId}/sessions/${sessionId}/evaluate`, { waitUntil: "networkidle" });
      await tutorPage.waitForTimeout(900);
      survivedRestart = healthy && (await tutorPage.locator("body").innerText()).includes("Publicada");
    }
    check("T14", "Perfil N9 (Tema Claro persiste) + Persistência pós-restart do backend", themePersisted === "light" && survivedRestart, `theme=${themePersisted}, survived=${survivedRestart}`);

    // T15: Convite sem login (primeiro acesso) e com token expirado (401)
    currentStep = "T15_UNAUTH_AND_EXPIRED_INVITE";
    const guestCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const guestPage = await guestCtx.newPage();
    const guestApis = [];
    guestPage.on("response", (r) => { if (r.url().includes("/api/")) guestApis.push(r.status()); });
    await guestPage.goto(`${BASE}/app/join/${roomCode}`, { waitUntil: "networkidle" });
    await guestPage.waitForURL((u) => u.pathname === "/" && u.search.includes(`joinCode=${roomCode}`), { timeout: 10000 }).catch(() => {});
    await guestPage.waitForTimeout(300);
    const guestUrlOk = guestPage.url().includes(`/?joinCode=${roomCode}`);
    const guestBannerOk = (await guestPage.locator("body").innerText()).includes(roomCode);
    const guestNoApiLeak = guestApis.length === 0;

    // Simula token expirado (401) abrindo link de convite
    await guestPage.evaluate(() => localStorage.setItem("token", "expired.invalid.jwt"));
    await guestPage.goto(`${BASE}/app/join/${roomCode}`, { waitUntil: "networkidle" });
    await guestPage.waitForURL((u) => u.pathname === "/" && u.search.includes(`joinCode=${roomCode}`), { timeout: 10000 }).catch(() => {});
    await guestPage.waitForTimeout(300);
    const expiredRedirectOk = guestPage.url().includes(`/?joinCode=${roomCode}`);
    const expiredTokenCleared = (await guestPage.evaluate(() => localStorage.getItem("token"))) === null;
    // Simula acesso direto a rota privada (/student-rooms/<id>) SEM login -> deve redirecionar para /
    await guestPage.evaluate(() => { localStorage.removeItem("token"); localStorage.removeItem("user"); localStorage.removeItem("pendingJoinCode"); });
    await guestPage.goto(`${BASE}/student-rooms/${roomId}`, { waitUntil: "networkidle" });
    await guestPage.waitForURL((u) => u.pathname === "/", { timeout: 10000 }).catch(() => {});
    await guestPage.waitForTimeout(300);
    const privateRouteProtected = new URL(guestPage.url()).pathname === "/";

    await guestCtx.close();
    check("T15", "Proteção total: convite sem login, JWT expirado (401) e acesso direto a rota privada redirecionam para /", guestUrlOk && guestBannerOk && guestNoApiLeak && expiredRedirectOk && expiredTokenCleared && privateRouteProtected, `unauthRedirect=${guestUrlOk}, banner=${guestBannerOk}, apiCalls=${guestApis.length}, expiredRedirect=${expiredRedirectOk}, cleared=${expiredTokenCleared}, privateRedirect=${privateRouteProtected}`);

    // T16: Zero erros de console, zero pageErrors e zero HTTP 4xx/5xx inesperados
    check("T16", "ZERO erros de console, ZERO pageErrors (React/Hydration) e ZERO HTTP 4xx/5xx inesperados", report.consoleErrors.length === 0 && report.pageErrors.length === 0 && report.networkErrors.length === 0, `console=${report.consoleErrors.length}, page=${report.pageErrors.length}, net=${report.networkErrors.length}`);
  } finally {
    fs.writeFileSync(path.join(OUT_DIR, "qa-shield-report.json"), JSON.stringify(report, null, 2));
    await browser.close();
    try {
      const cleanupSql = [
        "DO $$",
        "DECLARE",
        "  qa_user_ids uuid[];",
        "  qa_room_ids uuid[];",
        "  qa_prob_ids uuid[];",
        "  qa_sess_ids uuid[];",
        "  qa_sut_ids bigint[];",
        "BEGIN",
        `  SELECT array_agg(id) INTO qa_user_ids FROM users WHERE email LIKE 'qa.shield.%.${TS}@uefs.br';`,
        "  SELECT array_agg(id) INTO qa_room_ids FROM rooms WHERE tutor_id = ANY(qa_user_ids);",
        "  SELECT array_agg(id) INTO qa_prob_ids FROM problems WHERE room_id = ANY(qa_room_ids);",
        "  SELECT array_agg(id) INTO qa_sess_ids FROM tutoring_sessions WHERE problem_id = ANY(qa_prob_ids);",
        "  SELECT array_agg(single_usage_token_id) INTO qa_sut_ids FROM email_verification_token WHERE user_id = ANY(qa_user_ids);",
        "  DELETE FROM session_student_evaluations WHERE session_id = ANY(qa_sess_ids) OR student_id = ANY(qa_user_ids);",
        "  DELETE FROM assessments WHERE problem_id = ANY(qa_prob_ids) OR evaluator_id = ANY(qa_user_ids) OR target_id = ANY(qa_user_ids);",
        "  DELETE FROM feedbacks WHERE problem_id = ANY(qa_prob_ids) OR student_id = ANY(qa_user_ids) OR tutor_id = ANY(qa_user_ids);",
        "  DELETE FROM attendances WHERE session_id = ANY(qa_sess_ids) OR student_id = ANY(qa_user_ids);",
        "  DELETE FROM session_role_assignment WHERE session_id = ANY(qa_sess_ids) OR student_id = ANY(qa_user_ids);",
        "  DELETE FROM behavior_record WHERE session_id = ANY(qa_sess_ids) OR student_id = ANY(qa_user_ids);",
        "  DELETE FROM behavior_tag WHERE room_id = ANY(qa_room_ids);",
        "  DELETE FROM criteria WHERE performance_table_id IN (SELECT id FROM performance_tables WHERE room_id = ANY(qa_room_ids) OR problem_id = ANY(qa_prob_ids));",
        "  DELETE FROM performance_tables WHERE room_id = ANY(qa_room_ids) OR problem_id = ANY(qa_prob_ids);",
        "  DELETE FROM tutoring_sessions WHERE id = ANY(qa_sess_ids);",
        "  DELETE FROM group_member WHERE user_id = ANY(qa_user_ids) OR group_id IN (SELECT id FROM groups WHERE room_id = ANY(qa_room_ids));",
        "  DELETE FROM groups WHERE room_id = ANY(qa_room_ids);",
        "  DELETE FROM problems WHERE id = ANY(qa_prob_ids);",
        "  DELETE FROM room_members WHERE room_id = ANY(qa_room_ids) OR user_id = ANY(qa_user_ids);",
        "  DELETE FROM rooms WHERE id = ANY(qa_room_ids);",
        "  DELETE FROM email_verification_token WHERE user_id = ANY(qa_user_ids);",
        "  DELETE FROM single_usage_token WHERE id = ANY(qa_sut_ids);",
        "  DELETE FROM users WHERE id = ANY(qa_user_ids);",
        "END $$;",
      ].join("\n");
      execSync("docker exec -i avalia_postgres psql -U tfs_user -d tfs_test", { input: cleanupSql, stdio: "ignore" });
    } catch {}
  }

  const failed = report.checks.filter((c) => c.status !== "PASS");
  if (failed.length > 0) {
    console.error(`\nBLINDAGEM E2E FALHOU (${failed.length}/${report.checks.length} checks):`);
    for (const f of failed) console.error(` - ${f.id}: ${f.title} (${f.detail})`);
    process.exit(1);
  }
  console.log(`\nBLINDAGEM E2E 100% VERDE (${report.checks.length}/${report.checks.length} checks PASS)!`);
}

run().catch((e) => {
  console.error("FATAL:", e);
  process.exit(1);
});
