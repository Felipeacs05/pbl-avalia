// scripts/check-contrast.mjs
// Calculates WCAG 2.1 contrast ratios for all proposed dark, light, and room-hue token pairs.

function srgbChannel(hex2) {
  const v = parseInt(hex2, 16) / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const clean = hex.replace("#", "");
  const r = srgbChannel(clean.slice(0, 2));
  const g = srgbChannel(clean.slice(2, 4));
  const b = srgbChannel(clean.slice(4, 6));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

const dark = {
  bg: "#1C1814",
  surface: "#26211B",
  surfaceHigh: "#2E2821",
  primary: "#864633",
  onPrimary: "#F6EDDD",
  onPrimarySubtle: "#F0DCCB",
  primaryContainer: "#3A2F27",
  onPrimaryContainer: "#F0C9A8",
  onSurface: "#E8DFD0",
  onSurfaceVariant: "#B3A793",
  outline: "#38312A",
  outlineStrong: "#7A6A58",
  accent: "#E0A66B",
  onAccent: "#2A1D10",
  error: "#E58B7E",
  dangerOutline: "#9E5B52",
  errorContainer: "#442622",
  onErrorContainer: "#F6C8C1",
  success: "#86B892",
  successContainer: "#233528",
  onSuccessContainer: "#CBE6D1",
  warning: "#E0B46B",
  warningContainer: "#3D301C",
  onWarningContainer: "#F4DCB0",
};

const light = {
  bg: "#F3F4F6",
  surface: "#FFFFFF",
  surfaceHigh: "#EEF0F6",
  primary: "#3B4C9B",
  onPrimary: "#FFFFFF",
  onPrimarySubtle: "#F5F7FC",
  primaryContainer: "#E8EBF7",
  onPrimaryContainer: "#182860",
  onSurface: "#111827",
  onSurfaceVariant: "#4B5563",
  outline: "#E5E7EB",
  outlineStrong: "#6B7280",
  accent: "#182860",
  onAccent: "#FFFFFF",
  error: "#C81E1E",
  dangerOutline: "#C81E1E",
  errorContainer: "#FDE8E8",
  onErrorContainer: "#9B1C1C",
  success: "#15803D",
  successContainer: "#DCFCE7",
  onSuccessContainer: "#14532D",
  warning: "#B45309",
  warningContainer: "#FEF3C7",
  onWarningContainer: "#78350F",
};

const roomHuesDark = [
  ["terracota", "#864633"],
  ["ocre", "#7A5A22"],
  ["oliva", "#55612E"],
  ["salvia", "#3F6650"],
  ["petroleo", "#2F626A"],
  ["ardosia", "#46598A"],
  ["ameixa", "#6E4569"],
  ["rosa-barro", "#8A4452"],
];

const roomHuesLight = [
  ["indigo-avalia", "#3F4A9A"],
  ["azul-real", "#2563EB"],
  ["petroleo", "#0F766E"],
  ["esmeralda", "#15803D"],
  ["anil", "#4F46E5"],
  ["violeta", "#6D28D9"],
  ["ambar", "#B45309"],
  ["carmim", "#BE123C"],
];

function checkPairs(label, pairs) {
  console.log(`\n=== ${label} ===`);
  let allPass = true;
  for (const [name, fg, bg, min] of pairs) {
    const ratio = contrast(fg, bg);
    const pass = ratio >= min;
    if (!pass) allPass = false;
    console.log(`${pass ? "PASS" : "FAIL"} | ${name.padEnd(36)} | ${fg} on ${bg} = ${ratio}:1 (min ${min}:1)`);
  }
  return allPass;
}

const p1 = checkPairs("DARK THEME", [
  ["onSurface on bg", dark.onSurface, dark.bg, 4.5],
  ["onSurface on surface", dark.onSurface, dark.surface, 4.5],
  ["onSurface on surfaceHigh", dark.onSurface, dark.surfaceHigh, 4.5],
  ["onSurfaceVariant on bg", dark.onSurfaceVariant, dark.bg, 4.5],
  ["onSurfaceVariant on surface", dark.onSurfaceVariant, dark.surface, 4.5],
  ["onSurfaceVariant on surfaceHigh", dark.onSurfaceVariant, dark.surfaceHigh, 4.5],
  ["onPrimary on primary", dark.onPrimary, dark.primary, 4.5],
  ["onPrimaryContainer on primaryCont", dark.onPrimaryContainer, dark.primaryContainer, 4.5],
  ["onAccent on accent", dark.onAccent, dark.accent, 4.5],
  ["accent on surface (indicator)", dark.accent, dark.surface, 3.0],
  ["error on bg", dark.error, dark.bg, 4.5],
  ["error on surface", dark.error, dark.surface, 4.5],
  ["onErrorContainer on errorCont", dark.onErrorContainer, dark.errorContainer, 4.5],
  ["onSuccessContainer on successCont", dark.onSuccessContainer, dark.successContainer, 4.5],
  ["onWarningContainer on warningCont", dark.onWarningContainer, dark.warningContainer, 4.5],
  ["outlineStrong on surface (UI)", dark.outlineStrong, dark.surface, 3.0],
  ["dangerOutline on bg (UI)", dark.dangerOutline, dark.bg, 3.0],
  ["dangerOutline on surface (UI)", dark.dangerOutline, dark.surface, 3.0],
  ["accent link on bg", dark.accent, dark.bg, 4.5],
]);

const p2 = checkPairs("LIGHT THEME", [
  ["onSurface on bg", light.onSurface, light.bg, 4.5],
  ["onSurface on surface", light.onSurface, light.surface, 4.5],
  ["onSurface on surfaceHigh", light.onSurface, light.surfaceHigh, 4.5],
  ["onSurfaceVariant on bg", light.onSurfaceVariant, light.bg, 4.5],
  ["onSurfaceVariant on surface", light.onSurfaceVariant, light.surface, 4.5],
  ["onSurfaceVariant on surfaceHigh", light.onSurfaceVariant, light.surfaceHigh, 4.5],
  ["onPrimary on primary", light.onPrimary, light.primary, 4.5],
  ["onPrimaryContainer on primaryCont", light.onPrimaryContainer, light.primaryContainer, 4.5],
  ["onAccent on accent", light.onAccent, light.accent, 4.5],
  ["accent on surface (indicator)", light.accent, light.surface, 3.0],
  ["error on bg", light.error, light.bg, 4.5],
  ["error on surface", light.error, light.surface, 4.5],
  ["onErrorContainer on errorCont", light.onErrorContainer, light.errorContainer, 4.5],
  ["onSuccessContainer on successCont", light.onSuccessContainer, light.successContainer, 4.5],
  ["onWarningContainer on warningCont", light.onWarningContainer, light.warningContainer, 4.5],
]);

const p3 = checkPairs(
  "ROOM HUES DARK (onPrimary #F6EDDD)",
  roomHuesDark.map(([name, hex]) => [`dark-${name}`, dark.onPrimary, hex, 4.5])
);

const p4 = checkPairs(
  "ROOM HUES LIGHT (onPrimary #FFFFFF)",
  roomHuesLight.map(([name, hex]) => [`light-${name}`, light.onPrimary, hex, 4.5])
);

const p5 = checkPairs(
  "DESKTOP BANNER SUBTITLES DARK (onPrimarySubtle #F0DCCB)",
  roomHuesDark.map(([name, hex]) => [`dark-sub-${name}`, dark.onPrimarySubtle, hex, 4.5])
);

const p6 = checkPairs(
  "DESKTOP BANNER SUBTITLES LIGHT (onPrimarySubtle #F5F7FC)",
  roomHuesLight.map(([name, hex]) => [`light-sub-${name}`, light.onPrimarySubtle, hex, 4.5])
);

console.log(`\nOVERALL: ${p1 && p2 && p3 && p4 && p5 && p6 ? "ALL PASS" : "SOME FAILED"}`);
process.exit(p1 && p2 && p3 && p4 && p5 && p6 ? 0 : 1);
