// @ts-check
// Activity panel for the kunalx731 profile README. Flat surfaces, one accent; the palette follows krishnakunal.in.

const FONT =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI Variable Display', 'Segoe UI', 'Helvetica Neue', Inter, Arial, sans-serif";

const STARS = [[560,28,0.7],[612,52,0.5],[655,22,1.1],[704,44,0.6],[742,18,0.8],[1010,96,0.6],[1118,30,0.9],[1160,58,0.5],[470,40,0.6],[1090,110,0.5],[40,24,0.7],[1180,140,0.6],[20,300,0.5],[1185,420,0.6]].map(([x, y, r], i) => `<circle class="tw" cx="${x}" cy="${y}" r="${r}" fill="#dfe7ff" fill-opacity=".7" style="animation-delay:-${(i * 0.7).toFixed(1)}s"/>`).join("")
  + `<path class="tw" d="M808 30Q808 36 814 36Q808 36 808 42Q808 36 802 36Q808 36 808 30Z" fill="#e3b26b" fill-opacity=".85"/>`;

const THEMES = {
  dark: {
    panel: "#0c1017",
    border: "rgba(227,178,107,0.16)",
    text: "#f5f5f7",
    sub: "#9a9ca6",
    faint: "#80838e",
    grid: "rgba(227,178,107,0.14)",
    accent: "#e3b26b",
    muted: "#1e2633",
    raised: "#151b25",
    langs: ["#e3b26b", "#c9c9ce", "#7fd8e6", "#6d7688"],
    spill: true,
    mono: true,
  },
  light: {
    panel: "#f7f3ec",
    border: "rgba(70,50,20,0.14)",
    text: "#1f1c17",
    sub: "#726b61",
    faint: "#7d766b",
    grid: "rgba(70,50,20,0.14)",
    accent: "#0071e3",
    muted: "#ddd4c5",
    raised: "#ebe4d8",
    langs: ["#0071e3", "#46413a", "#9b9488", "#c9bfae"],
  },
};

const W = 1200;
const H = 648;
const PAD = 60;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LONG_WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmt = (n) => n.toLocaleString("en-US");
const f1 = (n) => n.toFixed(1);

/** Monotone cubic interpolation (Fritsch–Carlson): smooth, never overshoots below zero. */
const smoothPath = (pts) => {
  const n = pts.length;
  if (n < 2) return "";
  const dx = [], m = [], t = new Array(n);
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    m.push((pts[i + 1][1] - pts[i][1]) / dx[i]);
  }
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = t[i + 1] = 0;
      continue;
    }
    const a = t[i] / m[i], b = t[i + 1] / m[i], h = a * a + b * b;
    if (h > 9) {
      const k = 3 / Math.sqrt(h);
      t[i] = k * a * m[i];
      t[i + 1] = k * b * m[i];
    }
  }
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${f1(pts[i][0] + h)},${f1(pts[i][1] + t[i] * h)} ${f1(pts[i + 1][0] - h)},${f1(pts[i + 1][1] - t[i + 1] * h)} ${f1(pts[i + 1][0])},${f1(pts[i + 1][1])}`;
  }
  return d;
};

const niceMax = (v) => {
  if (v <= 0) return 10;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((s) => s * p).find((s) => s >= v) ?? 10 * p;
};

/**
 * @param {ReturnType<typeof import("../fetchers/profile.js").summarize>} s
 * @param {"dark" | "light"} mode
 * @param {boolean} [compact] KPIs and the weekly trend only, without the languages and rhythm row.
 */
export const renderProfilePanel = (s, mode, compact = false) => {
  const t = THEMES[mode] ?? THEMES.dark;
  const colW = (W - 2 * PAD) / 4;

  // ---- KPIs
  const delta = s.prev30 ? (s.last30 - s.prev30) / s.prev30 : null;
  const deltaPill =
    delta === null
      ? `<text x="0" y="0" font-size="19" fill="${t.sub}">vs. previous 30 days</text>`
      : (() => {
          const up = delta >= 0;
          const label = `${up ? "▲" : "▼"} ${Math.abs(delta * 100).toFixed(0)}%`;
          const w = 18 + label.length * 10.4;
          return `<rect x="0" y="-16" width="${f1(w)}" height="24" rx="12" fill="${t.raised}"/>
            <text x="${f1(w / 2)}" y="1" text-anchor="middle" font-size="16" font-weight="600" fill="${up ? t.accent : t.sub}">${label}</text>
            <text x="${f1(w + 10)}" y="1" font-size="19" fill="${t.sub}">vs. prior 30 days</text>`;
        })();
  const kpis = [
    ["Contributions", fmt(s.total), `<text x="0" y="0" font-size="19" fill="${t.sub}">${fmt(Math.round(s.total / 52))} per week on average</text>`],
    ["Last 30 days", fmt(s.last30), deltaPill],
    ["Current streak", `${s.current}<tspan font-size="24" font-weight="500" letter-spacing="0" fill="${t.sub}" dx="9">days</tspan>`, `<text x="0" y="0" font-size="19" fill="${t.sub}">Longest this year: ${s.longest} days</text>`],
    ["Pull requests", fmt(s.prs), `<text x="0" y="0" font-size="19" fill="${t.sub}">${fmt(s.issues)} issues · ${fmt(s.repos)} repositories</text>`],
  ];
  const kpiSvg = kpis
    .map(([label, value, sub], i) => {
      const x = PAD + i * colW + (i ? 28 : 0);
      const divider = i
        ? `<line x1="${f1(PAD + i * colW)}" y1="108" x2="${f1(PAD + i * colW)}" y2="212" stroke="${t.grid}"/>`
        : "";
      return `${divider}<g class="rise" style="animation-delay:${(0.15 + i * 0.08).toFixed(2)}s">
        <text x="${f1(x)}" y="122" ${t.mono ? `class="mono" font-size="15" font-weight="500" letter-spacing=".4"` : `font-size="19" font-weight="600"`} fill="${t.sub}">${label}</text>
        <text x="${f1(x)}" y="176" font-size="58" font-weight="600" letter-spacing="-2.6" fill="${t.spill ? "url(#number)" : t.text}" class="num">${value}</text>
        <g transform="translate(${f1(x)},208)">${sub}</g></g>`;
    })
    .join("");

  // ---- weekly trend
  const cx0 = PAD, cx1 = W - PAD - 48, cy0 = 312, cy1 = 456;
  const weeks = s.weekly;
  const top = niceMax(Math.max(...weeks.map((w) => w.count)));
  const px = (i) => cx0 + (i / (weeks.length - 1)) * (cx1 - cx0);
  const py = (v) => cy1 - (v / top) * (cy1 - cy0);
  const pts = weeks.map((w, i) => [px(i), py(w.count)]);
  const line = smoothPath(pts);
  const area = `${line} L${f1(cx1)},${cy1} L${f1(cx0)},${cy1} Z`;
  const grid = [0, 0.5, 1]
    .map(
      (f) => `<line x1="${cx0}" y1="${f1(py(top * f))}" x2="${cx1}" y2="${f1(py(top * f))}" stroke="${t.grid}" ${f ? 'stroke-dasharray="2 5"' : ""}/>
      <text x="${W - PAD}" y="${f1(py(top * f) + 4)}" text-anchor="end" font-size="16" fill="${t.faint}" class="num">${fmt(top * f)}</text>`,
    )
    .join("");
  let lastMonth = "";
  const months = weeks
    .map((w, i) => {
      const m = new Date(`${w.start}T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
      if (m === lastMonth || i > weeks.length - 3) return "";
      lastMonth = m;
      return `<text x="${f1(px(i))}" y="${cy1 + 24}" font-size="16" fill="${t.faint}">${m}</text>`;
    })
    .join("");
  const peakIdx = weeks.reduce((b, w, i) => (w.count > weeks[b].count ? i : b), 0);
  const [pkx, pky] = pts[peakIdx];
  const peakLabel = `Peak · ${fmt(weeks[peakIdx].count)}`;
  const peakAnchor = pkx > W - 240 ? "end" : pkx < 160 ? "start" : "middle";
  const lastPt = pts[pts.length - 1];
  const trend = `
    <text x="${PAD}" y="${cy0 - 26}" ${t.mono ? `class="mono" font-size="16" font-weight="500" letter-spacing=".4" fill="${t.accent}"` : `font-size="19" font-weight="600" fill="${t.text}"`}>Weekly contributions</text>
    ${grid}${months}
    <path d="${area}" fill="url(#area)" class="fade" style="animation-delay:1.2s"/>
    <path d="${line}" stroke="${t.accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="draw"/>
    <g class="fade" style="animation-delay:1.9s">
      <circle cx="${f1(pkx)}" cy="${f1(pky)}" r="5" fill="${t.panel}" stroke="${t.accent}" stroke-width="2.5"/>
      <text x="${f1(pkx)}" y="${f1(pky - 14)}" text-anchor="${peakAnchor}" font-size="16" font-weight="600" fill="${t.text}">${peakLabel}</text>
    </g>
    <g class="fade" style="animation-delay:2.1s">
      <circle cx="${f1(lastPt[0])}" cy="${f1(lastPt[1])}" r="9" fill="${t.accent}" class="pulse"/>
      <circle cx="${f1(lastPt[0])}" cy="${f1(lastPt[1])}" r="4.5" fill="${t.accent}"/>
    </g>`;

  // ---- languages
  const halfW = (W - 2 * PAD - 64) / 2;
  const by = 556;
  let bx = 0, lx = 0;
  const segs = [], legend = [];
  s.langs.forEach(({ name, share, color: own }, i) => {
    const color = t.langs[i] ?? own;
    const w = halfW * share;
    segs.push(`<rect x="${f1(bx)}" y="0" width="${f1(w + 0.5)}" height="6" fill="${color}"/>`);
    bx += w;
    const pct = `${(share * 100).toFixed(0)}%`;
    legend.push(`<circle cx="${f1(lx + 4)}" cy="31" r="4" fill="${color}"/>
      <text x="${f1(lx + 14)}" y="36" font-size="17" fill="${t.text}">${esc(name)}<tspan fill="${t.sub}" dx="6">${pct}</tspan></text>`);
    lx += 14 + (name.length + pct.length) * 9 + 24;
  });
  const languages = `
    <g class="rise" style="animation-delay:.6s">
      <text x="${PAD}" y="${by - 22}" ${t.mono ? `class="mono" font-size="16" font-weight="500" letter-spacing=".4" fill="${t.accent}"` : `font-size="19" font-weight="600" fill="${t.text}"`}>Languages</text>
      <g transform="translate(${PAD},${by})">
        <clipPath id="lbar"><rect width="${f1(halfW)}" height="6" rx="3"/></clipPath>
        <rect width="${f1(halfW)}" height="6" rx="3" fill="${t.muted}"/>
        <g clip-path="url(#lbar)"><g class="grow">${segs.join("")}</g></g>
        ${legend.join("")}
      </g>
    </g>`;

  // ---- weekday rhythm
  const wx = PAD + halfW + 64;
  const maxDay = Math.max(...s.weekday, 1);
  const best = s.weekday.indexOf(maxDay);
  const slot = halfW / 7;
  const bars = s.weekday
    .map((v, i) => {
      const h = Math.max(4, (v / maxDay) * 44);
      const x = wx + i * slot + slot / 2 - 9;
      return `<rect x="${f1(x)}" y="${f1(by + 30 - h)}" width="18" height="${f1(h)}" rx="5" fill="${i === best ? t.accent : t.muted}" class="bar" style="animation-delay:${(0.9 + i * 0.05).toFixed(2)}s"/>
        <text x="${f1(x + 9)}" y="${by + 52}" text-anchor="middle" font-size="16" fill="${i === best ? t.text : t.faint}">${WEEKDAYS[i]}</text>`;
    })
    .join("");
  const rhythm = `
    <g class="rise" style="animation-delay:.7s">
      <text x="${f1(wx)}" y="${by - 22}" ${t.mono ? `class="mono" font-size="16" font-weight="500" letter-spacing=".4" fill="${t.accent}"` : `font-size="19" font-weight="600" fill="${t.text}"`}>Rhythm<tspan fill="${t.sub}" font-weight="400" dx="8">Most active on ${LONG_WEEKDAYS[best]}s</tspan></text>
    </g>${bars}`;

  // ---- header
  const updated = new Date().toLocaleString("en-GB", {
    timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
  const header = `
    <text x="${PAD}" y="66" font-size="42" font-weight="600" letter-spacing="-1.4" fill="${t.text}">Activity.<tspan fill="${t.sub}"> Last 12 months.</tspan></text>
    <g transform="translate(${W - PAD - 290},36)">
      <rect width="290" height="36" rx="18" fill="${t.raised}"/>
      <circle cx="20" cy="18" r="6" fill="${t.accent}" class="pulse"/>
      <circle cx="20" cy="18" r="4" fill="${t.accent}"/>
      <text x="36" y="23.5" font-size="16" font-weight="500" fill="${t.text}">Live<tspan fill="${t.sub}" font-weight="400"> · Updated ${esc(updated)} IST</tspan></text>
    </g>`;

  const css = `
    text { font-family: ${FONT}; }
    .mono { font-family: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace; }
    .tw { animation: tw 4.5s ease-in-out infinite; }
    @keyframes tw { 50% { opacity: .15; } }
    .num { font-variant-numeric: tabular-nums; }
    .rise { opacity: 0; animation: rise 1.2s cubic-bezier(.16,1,.3,1) forwards; }
    @keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    .draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 1.8s cubic-bezier(.65,0,.35,1) .45s forwards; }
    @keyframes draw { to { stroke-dashoffset: 0; } }
    .fade { opacity: 0; animation: fade .8s ease forwards; }
    @keyframes fade { to { opacity: 1; } }
    .grow { transform-box: fill-box; transform-origin: left; transform: scaleX(0); animation: grow 1.4s cubic-bezier(.16,1,.3,1) .8s forwards; }
    @keyframes grow { to { transform: scaleX(1); } }
    .bar { transform-box: fill-box; transform-origin: bottom; transform: scaleY(0); animation: bar 1.1s cubic-bezier(.16,1,.3,1) forwards; }
    @keyframes bar { to { transform: scaleY(1); } }
    .pulse { transform-box: fill-box; transform-origin: center; opacity: .35; animation: pulse 2.4s ease-out infinite; }
    @keyframes pulse { from { transform: scale(.6); opacity: .5; } to { transform: scale(2.2); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .rise { animation-name: fade !important; }
      .draw { animation: none !important; stroke-dashoffset: 0 !important; }
      .grow, .bar { animation: none !important; transform: none !important; }
      .pulse { animation: none !important; opacity: 0 !important; }
    }`;

  const h = compact ? cy1 + 64 : H;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" fill="none" role="img" aria-label="${fmt(s.total)} contributions in the last year">
  <style>${css}</style>
  <defs>
    <linearGradient id="number" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#fff"/><stop offset="1" stop-color="#a9adb8"/></linearGradient>
    <linearGradient id="area" x1="0" y1="${cy0}" x2="0" y2="${cy1}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${t.accent}" stop-opacity=".26"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></linearGradient>
    <radialGradient id="spill" gradientUnits="userSpaceOnUse" cx="960" cy="-60" r="620"><stop offset="0" stop-color="#e3b26b" stop-opacity=".16"/><stop offset=".35" stop-color="#2a3a52" stop-opacity=".35"/><stop offset="1" stop-color="#16202c" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="28" fill="${t.panel}" stroke="${t.border}"/>
  ${t.spill ? `<rect x="1" y="1" width="${W - 2}" height="${h - 2}" rx="27" fill="url(#spill)"/>${compact ? "" : STARS}` : ""}
  <g class="rise">${header}</g>
  ${kpiSvg}
  <g class="rise" style="animation-delay:.35s">${trend}</g>
  ${compact ? "" : `${languages}
  ${rhythm}`}
</svg>`;
};
