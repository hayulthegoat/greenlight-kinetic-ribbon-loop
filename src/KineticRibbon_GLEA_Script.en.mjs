// =============================================================================
// Kinetic Ribbon Loop — English Community Edition V2 (GreenLight Dash Native Sequence Script)
// =============================================================================
// Ported from KAGRCA_Loop_Builder.js (v3.4) to official GLEA `kind: "script"`.
//   - Zero imports, zero network, zero Date/clock, zero btoa/Buffer
//   - Deterministic pure JS; runs cleanly inside GLEA isolated worker
//   - Supports 4 scenes, 4 palettes, Motion icons + Custom uploaded icons (+ none), 9:16 & 16:9+
//   - Verified GLEA rules:
//       * Y-Down screen space (translateY = -y_cav, rotate = -rot_cav)
//       * panX / panY = % of frame; translateX / translateY = px offset
//       * static opacity: 0..100, keyframed opacity: 0..1
//       * shapeFillColor (never shapeFill), shapePath handles as offsets
//       * official fieldTypes only, NO boolean (uses switch)
// =============================================================================

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function utf8ToBase64(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i);
    if (code >= 0xD800 && code <= 0xDBFF && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xDC00 && next <= 0xDFFF) {
        code = ((code - 0xD800) << 10) + (next - 0xDC00) + 0x10000;
        i++;
      }
    }
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xC0 | (code >> 6), 0x80 | (code & 0x3F));
    } else if (code < 0x10000) {
      bytes.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
    } else {
      bytes.push(
        0xF0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3F),
        0x80 | ((code >> 6) & 0x3F),
        0x80 | (code & 0x3F)
      );
    }
  }
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const has1 = i + 1 < bytes.length;
    const has2 = i + 2 < bytes.length;
    const b1 = has1 ? bytes[i + 1] : 0;
    const b2 = has2 ? bytes[i + 2] : 0;
    out += BASE64_CHARS[b0 >> 2];
    out += BASE64_CHARS[((b0 & 3) << 4) | (b1 >> 4)];
    out += has1 ? BASE64_CHARS[((b1 & 15) << 2) | (b2 >> 6)] : "=";
    out += has2 ? BASE64_CHARS[b2 & 63] : "=";
  }
  return out;
}

function svgDataUri(svg) {
  return "data:image/svg+xml;base64," + utf8ToBase64(svg);
}

const r2 = (v) => Math.round(v * 100) / 100;
const r3 = (v) => Math.round(v * 1000) / 1000;
const r4 = (v) => Math.round(v * 10000) / 10000;
const r5 = (v) => Math.round(v * 100000) / 100000;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

const DEFAULT_PARTNERS =
  "KINETIC RIBBON - MOTION TYPE - INFINITE LOOP - GREENLIGHT";

const PALETTES = {
  eco_landor: {
    serpentine: { bg: "#F4F1EC", ribbon: "#00834E", text: "#FFFFFF", icon1: "#FFD43B", icon2: "#A5F3FC", icon3: "#FFFFFF", accent: "#0A2E1F", sub: "#00834E" },
    westloop:   { bg: "#0067B8", ribbon: "#FF5A1F", text: "#FFFFFF", icon1: "#FFE047", icon2: "#FFFFFF", icon3: "#A7F3D0", accent: "#F4F1EC", sub: "#CFE8FF" },
    frame:      { bg: "#007B4A", ribbon: "#F6A6CE", text: "#111111", icon1: "#0B0B0B", icon2: "#1E293B", icon3: "#064E3B", accent: "#FFFFFF", sub: "#D2F4E3" },
    lockup:     { bg: "#F4F1EC", ribbon: "#FF5A1F", text: "#FFFFFF", icon1: "#FFD43B", icon2: "#A5F3FC", icon3: "#FFFFFF", accent: "#123026", sub: "#00834E" }
  },
  greenlight_neon: {
    serpentine: { bg: "#0D1117", ribbon: "#10B981", text: "#08120E", icon1: "#FEF08A", icon2: "#FFFFFF", icon3: "#A7F3D0", accent: "#FFFFFF", sub: "#6EE7B7" },
    westloop:   { bg: "#0B1320", ribbon: "#34D399", text: "#07130E", icon1: "#FDE047", icon2: "#E0F2FE", icon3: "#FFFFFF", accent: "#F8FAFC", sub: "#93C5FD" },
    frame:      { bg: "#111827", ribbon: "#10B981", text: "#07130E", icon1: "#FDE047", icon2: "#38BDF8", icon3: "#A7F3D0", accent: "#FFFFFF", sub: "#6EE7B7" },
    lockup:     { bg: "#0D1117", ribbon: "#10B981", text: "#08120E", icon1: "#FEF08A", icon2: "#FFFFFF", icon3: "#A7F3D0", accent: "#FFFFFF", sub: "#6EE7B7" }
  },
  asphalt_glass: {
    serpentine: { bg: "#ECECE7", ribbon: "#2B2F36", text: "#FFFFFF", icon1: "#FFD43B", icon2: "#5CE1E6", icon3: "#34D399", accent: "#22262C", sub: "#4E5661" },
    westloop:   { bg: "#E6EEF2", ribbon: "#2B2F36", text: "#FFFFFF", icon1: "#FFD43B", icon2: "#5CE1E6", icon3: "#34D399", accent: "#1F252B", sub: "#4A6070" },
    frame:      { bg: "#2B2F36", ribbon: "#F4F2EC", text: "#22262C", icon1: "#FF6B1A", icon2: "#0EA5E9", icon3: "#10B981", accent: "#FFFFFF", sub: "#CBD2D9" },
    lockup:     { bg: "#ECECE7", ribbon: "#2B2F36", text: "#FFFFFF", icon1: "#FFD43B", icon2: "#5CE1E6", icon3: "#34D399", accent: "#1F252B", sub: "#4E5661" }
  },
  landor_classic: {
    serpentine: { bg: "#0076C0", ribbon: "#FF5500", text: "#FFFFFF", icon1: "#FFE047", icon2: "#E0F2FE", icon3: "#BBF7D0", accent: "#083A5E", sub: "#D9F0FF" },
    westloop:   { bg: "#00834E", ribbon: "#F49AC1", text: "#0B0B0B", icon1: "#0B0B0B", icon2: "#0F172A", icon3: "#14532D", accent: "#FFFFFF", sub: "#CCF2DF" },
    frame:      { bg: "#F2EFEC", ribbon: "#FF5500", text: "#FFFFFF", icon1: "#FFE047", icon2: "#E0F2FE", icon3: "#BBF7D0", accent: "#111111", sub: "#FF5500" },
    lockup:     { bg: "#F2EFEC", ribbon: "#FF5500", text: "#FFFFFF", icon1: "#FFE047", icon2: "#E0F2FE", icon3: "#BBF7D0", accent: "#5A1E1B", sub: "#0076C0" }
  }
};

const SCENE_META = {
  serpentine: { isClosed: false, ribbonScale: 1.00 },
  westloop:   { isClosed: false, ribbonScale: 1.02 },
  frame:      { isClosed: true,  ribbonScale: 0.92 },
  lockup:     { isClosed: false, ribbonScale: 0.94 }
};

function buildIconSvgUri(iconType, color, targetSize) {
  const sz = Math.max(16, Math.round(targetSize || 74));
  let body = "";
  if (iconType === "spark") {
    body = `<path d="M0 -42 C4 -12 12 -4 42 0 C12 4 4 12 0 42 C-4 12 -12 4 -42 0 C-12 -4 -4 -12 0 -42 Z" fill="${color}"/>` +
           `<circle cx="0" cy="0" r="6" fill="none" stroke="${color}" stroke-width="3" opacity="0.5"/>`;
  } else if (iconType === "play") {
    body = `<circle cx="0" cy="0" r="36" fill="none" stroke="${color}" stroke-width="8"/>` +
           `<path d="M-10 -16 L20 0 L-10 16 Z" fill="${color}" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>`;
  } else if (iconType === "loop") {
    body = `<path d="M-28 -10 A30 30 0 0 1 25 -18" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/>` +
           `<path d="M28 -26 L30 -6 L11 -13 Z" fill="${color}"/>` +
           `<path d="M28 10 A30 30 0 0 1 -25 18" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/>` +
           `<path d="M-28 26 L-30 6 L-11 13 Z" fill="${color}"/>`;
  } else if (iconType === "tire") {
    let spokes = "";
    for (let s = 0; s < 3; s++) {
      const a = s * 60 * DEG2RAD;
      const dx = r2(Math.cos(a) * 19);
      const dy = r2(Math.sin(a) * 19);
      spokes += `<line x1="${-dx}" y1="${-dy}" x2="${dx}" y2="${dy}" stroke="${color}" stroke-width="6" stroke-linecap="round"/>`;
    }
    body = `<circle cx="0" cy="0" r="35" fill="none" stroke="${color}" stroke-width="14"/>` +
           `<circle cx="0" cy="0" r="19" fill="none" stroke="${color}" stroke-width="6"/>` +
           spokes;
  } else if (iconType === "glass") {
    body = `<path d="M-32 -29 L32 -29 L45 29 L-45 29 Z" fill="none" stroke="${color}" stroke-width="8" stroke-linejoin="round"/>` +
           `<line x1="-23" y1="12" x2="-4" y2="-16" stroke="${color}" stroke-width="7" stroke-linecap="round"/>` +
           `<line x1="-2" y1="9" x2="14" y2="-15" stroke="${color}" stroke-width="7" stroke-linecap="round"/>` +
           `<line x1="-32" y1="18" x2="32" y2="18" stroke="${color}" stroke-width="6" stroke-linecap="round"/>`;
  } else {
    // recycle
    let arrows = "";
    const r = 33;
    const ah = 15;
    for (let i = 0; i < 3; i++) {
      const aDeg = 90 + i * 120;
      const aRad = aDeg * DEG2RAD;
      const px = Math.cos(aRad) * r;
      const py = -Math.sin(aRad) * r;
      const rotRad = -(aDeg - 90) * DEG2RAD;
      const cr = Math.cos(rotRad), sr = Math.sin(rotRad);
      const tri = [[ah * 0.9, 0], [-ah * 0.6, ah * 0.8], [-ah * 0.6, -ah * 0.8]].map(([lx, ly]) => {
        const wx = r2(px + lx * cr - ly * sr);
        const wy = r2(py + lx * sr + ly * cr);
        return `${wx},${wy}`;
      }).join(" ");
      arrows += `<polygon points="${tri}" fill="${color}"/>`;
    }
    body = `<circle cx="0" cy="0" r="${r}" fill="none" stroke="${color}" stroke-width="9"/>` + arrows;
  }
  return svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="${sz}" height="${sz}" viewBox="-50 -50 100 100">${body}</svg>`);
}

// -----------------------------------------------------------------------------
// Exact Catmull-Rom -> Cubic Bezier -> Arc-Length Engine (from KAGRCA v3.4)
// -----------------------------------------------------------------------------

function catmullRomToBezierPoints(coords, isClosed, tension) {
  const n = coords.length;
  const k = typeof tension === "number" ? tension : 1.0 / 6.0;
  const pts = [];
  const getPt = (idx) => {
    if (isClosed) return coords[((idx % n) + n) % n];
    if (idx < 0) return coords[0];
    if (idx >= n) return coords[n - 1];
    return coords[idx];
  };
  for (let i = 0; i < n; i++) {
    const pPrev = getPt(i - 1);
    const pCurr = getPt(i);
    const pNext = getPt(i + 1);
    const dx = pNext[0] - pPrev[0];
    const dy = pNext[1] - pPrev[1];
    let inX = pCurr[0] - dx * k;
    let inY = pCurr[1] - dy * k;
    let outX = pCurr[0] + dx * k;
    let outY = pCurr[1] + dy * k;
    if (!isClosed && i === 0) {
      inX = pCurr[0];
      inY = pCurr[1];
      outX = pCurr[0] + (pNext[0] - pCurr[0]) * 0.33;
      outY = pCurr[1] + (pNext[1] - pCurr[1]) * 0.33;
    } else if (!isClosed && i === n - 1) {
      inX = pCurr[0] - (pCurr[0] - pPrev[0]) * 0.33;
      inY = pCurr[1] - (pCurr[1] - pPrev[1]) * 0.33;
      outX = pCurr[0];
      outY = pCurr[1];
    }
    pts.push({
      position: { x: pCurr[0], y: pCurr[1] },
      inHandle: { x: inX, y: inY },
      outHandle: { x: outX, y: outY }
    });
  }
  return pts;
}

function roundedRectBezierPoints(w, h, r) {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const rr = Math.min(r, hw * 0.45, hh * 0.45);
  const c = rr * 0.55228475;
  return [
    { position: { x: -hw + rr, y:  hh },      inHandle: { x: -hw + rr - c, y:  hh },      outHandle: { x: -hw + rr, y:  hh } },
    { position: { x:  hw - rr, y:  hh },      inHandle: { x:  hw - rr, y:  hh },          outHandle: { x:  hw - rr + c, y:  hh } },
    { position: { x:  hw,      y:  hh - rr }, inHandle: { x:  hw,      y:  hh - rr + c }, outHandle: { x:  hw,      y:  hh - rr } },
    { position: { x:  hw,      y: -hh + rr }, inHandle: { x:  hw,      y: -hh + rr },     outHandle: { x:  hw,      y: -hh + rr - c } },
    { position: { x:  hw - rr, y: -hh },      inHandle: { x:  hw - rr + c, y: -hh },      outHandle: { x:  hw - rr, y: -hh } },
    { position: { x: -hw + rr, y: -hh },      inHandle: { x: -hw + rr, y: -hh },          outHandle: { x: -hw + rr - c, y: -hh } },
    { position: { x: -hw,      y: -hh + rr }, inHandle: { x: -hw,      y: -hh + rr - c }, outHandle: { x: -hw,      y: -hh + rr } },
    { position: { x: -hw,      y:  hh - rr }, inHandle: { x: -hw,      y:  hh - rr },     outHandle: { x: -hw,      y:  hh - rr + c } }
  ];
}

function evalCubicBezier(p0, p1, p2, p3, t) {
  const u = 1.0 - t;
  const tt = t * t, uu = u * u, uuu = uu * u, ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
  };
}

function buildArcLengthTable(bezPoints, isClosed, stepsPerSeg) {
  const steps = stepsPerSeg || 24;
  const samples = [];
  const segCount = isClosed ? bezPoints.length : bezPoints.length - 1;
  let totalLen = 0;
  for (let i = 0; i < segCount; i++) {
    const a = bezPoints[i];
    const b = bezPoints[(i + 1) % bezPoints.length];
    const startJ = i === 0 ? 0 : 1;
    for (let j = startJ; j <= steps; j++) {
      const t = j / steps;
      const p = evalCubicBezier(a.position, a.outHandle, b.inHandle, b.position, t);
      if (samples.length > 0) {
        const prev = samples[samples.length - 1];
        totalLen += Math.hypot(p.x - prev.x, p.y - prev.y);
      }
      samples.push({ x: p.x, y: p.y, s: totalLen });
    }
  }
  return { samples, totalLength: totalLen, isClosed };
}

function sampleArcTable(table, dist) {
  const { samples, totalLength: total, isClosed } = table;
  if (total <= 0.001 || samples.length < 2) {
    return { x: 0, y: 0, angleDeg: 0, normS: 0 };
  }
  let s = dist;
  if (isClosed) {
    s = ((s % total) + total) % total;
  } else {
    s = clamp(s, 0, total);
  }
  let lo = 0, hi = samples.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].s <= s) lo = mid;
    else hi = mid;
  }
  const a = samples[lo], b = samples[hi];
  const segLen = b.s - a.s;
  const frac = segLen > 1e-6 ? (s - a.s) / segLen : 0;
  const x = a.x + (b.x - a.x) * frac;
  const y = a.y + (b.y - a.y) * frac;
  let iPrev = Math.max(0, lo - 1);
  let iNext = Math.min(samples.length - 1, hi + 1);
  if (isClosed && lo === 0) iPrev = samples.length - 2;
  if (isClosed && hi === samples.length - 1) iNext = 1;
  const angleDeg = Math.atan2(samples[iNext].y - samples[iPrev].y, samples[iNext].x - samples[iPrev].x) * RAD2DEG;
  return { x, y, angleDeg, normS: s / total };
}

function sliceArcTableToBezier(table, sStart, sEnd, stepPx) {
  const len = sEnd - sStart;
  if (len <= 1) return null;
  const count = Math.max(2, Math.round(len / (stepPx || 44)));
  const pts = [];
  for (let i = 0; i <= count; i++) {
    const smp = sampleArcTable(table, sStart + (len * i) / count);
    pts.push([smp.x, smp.y]);
  }
  return catmullRomToBezierPoints(pts, false, 1.0 / 6.0);
}

function unwrapAngle(prevDeg, targetDeg) {
  let delta = targetDeg - prevDeg;
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  return prevDeg + delta;
}

function findNearestArcDistanceInRange(table, targetPt, minS, maxS) {
  let bestDistSq = 1e18;
  let bestS = minS;
  for (let i = 0; i < table.samples.length; i++) {
    const smp = table.samples[i];
    if (smp.s < minS || smp.s > maxS) continue;
    const dx = smp.x - targetPt[0];
    const dy = smp.y - targetPt[1];
    const dSq = dx * dx + dy * dy;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestS = smp.s;
    }
  }
  return bestS;
}

function appendLine(coords, x0, y0, x1, y1, stepPx) {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(1, Math.round(dist / (stepPx || 45)));
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    coords.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
  }
}

function evalTiltedEllipse(cx, cy, rx, ry, tiltDeg, rad, dir) {
  const tiltRad = tiltDeg * DEG2RAD;
  const ct = Math.cos(tiltRad), st = Math.sin(tiltRad);
  const lx = rx * Math.cos(rad), ly = ry * Math.sin(rad);
  const dlx = -rx * Math.sin(rad) * dir, dly = ry * Math.cos(rad) * dir;
  const tx = dlx * ct - dly * st, ty = dlx * st + dly * ct;
  const tl = Math.hypot(tx, ty) || 1;
  return { x: cx + lx * ct - ly * st, y: cy + lx * st + ly * ct, tx: tx / tl, ty: ty / tl };
}

function appendTiltedArc(coords, cx, cy, rx, ry, tiltDeg, startRad, endRad, steps) {
  const dir = endRad >= startRad ? 1 : -1;
  let last = null;
  for (let i = 0; i <= steps; i++) {
    const ev = evalTiltedEllipse(cx, cy, rx, ry, tiltDeg, startRad + (endRad - startRad) * (i / steps), dir);
    coords.push([ev.x, ev.y]);
    last = ev;
  }
  return last;
}

function appendHermiteBridge(coords, p0, t0, p1, t1, steps) {
  const hLen = Math.hypot(p1.x - p0.x, p1.y - p0.y) * 0.35;
  const c1x = p0.x + t0.x * hLen, c1y = p0.y + t0.y * hLen;
  const c2x = p1.x - t1.x * hLen, c2y = p1.y - t1.y * hLen;
  for (let i = 1; i < steps; i++) {
    const t = i / steps, u = 1.0 - t;
    coords.push([
      u * u * u * p0.x + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * p1.x,
      u * u * u * p0.y + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * p1.y
    ]);
  }
}

function appendCircleArc(coords, cx, cy, r, startRad, endRad, steps) {
  for (let i = 1; i <= steps; i++) {
    const a = startRad + (endRad - startRad) * (i / steps);
    coords.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
}

function scaleBezPoints(bezPoints, sx, sy) {
  return bezPoints.map((pt) => ({
    position:  { x: pt.position.x * sx,  y: pt.position.y * sy },
    inHandle:  { x: pt.inHandle.x * sx,  y: pt.inHandle.y * sy },
    outHandle: { x: pt.outHandle.x * sx, y: pt.outHandle.y * sy }
  }));
}

function buildSerpentineSpec(isWide) {
  const coords = [];
  if (isWide) {
    // Clean C1-continuous 16:9 S-serpentine (matching tangents at every U-turn, zero hooks!)
    coords.push([-1120, 340]);
    appendLine(coords, -1120, 340, 400, 340, 50);
    appendCircleArc(coords, 400, 170, 170, 0.5 * Math.PI, -0.5 * Math.PI, 18);
    appendLine(coords, 400, 0, -400, 0, 50);
    appendCircleArc(coords, -400, -170, 170, 0.5 * Math.PI, 1.5 * Math.PI, 18);
    appendLine(coords, -400, -340, 1120, -340, 50);
    return { bezPoints: catmullRomToBezierPoints(coords, false, 1 / 6), isClosed: false, splitDistances: [] };
  }
  coords.push([680, 840]);
  appendLine(coords, 680, 840, -210, 840, 40);
  appendTiltedArc(coords, -210, 560, 250, 280, 0, 0.5 * Math.PI, 1.5 * Math.PI, 22);
  appendLine(coords, -210, 280, -130, 280, 40);
  const l1S = evalTiltedEllipse(65, 110, 175, 162, -6, 0.38 * Math.PI, -1);
  appendHermiteBridge(coords, { x: -130, y: 280 }, { x: 1, y: 0 }, l1S, { x: l1S.tx, y: l1S.ty }, 8);
  const l1Mid = appendTiltedArc(coords, 65, 110, 175, 162, -6, 0.38 * Math.PI, -0.50 * Math.PI, 14);
  const l1SplitPt = [l1Mid.x, l1Mid.y];
  const l1End = appendTiltedArc(coords, 65, 110, 175, 162, -6, -0.50 * Math.PI, -1.38 * Math.PI, 14);
  appendHermiteBridge(coords, l1End, { x: l1End.tx, y: l1End.ty }, { x: 210, y: 280 }, { x: 1, y: 0 }, 8);
  appendTiltedArc(coords, 210, 0, 250, 280, 0, 0.5 * Math.PI, -0.5 * Math.PI, 22);
  appendLine(coords, 210, -280, 130, -280, 40);
  const l2S = evalTiltedEllipse(-65, -450, 175, 162, 6, 0.62 * Math.PI, 1);
  appendHermiteBridge(coords, { x: 130, y: -280 }, { x: -1, y: 0 }, l2S, { x: l2S.tx, y: l2S.ty }, 8);
  const l2Mid = appendTiltedArc(coords, -65, -450, 175, 162, 6, 0.62 * Math.PI, 1.50 * Math.PI, 14);
  const l2SplitPt = [l2Mid.x, l2Mid.y];
  const l2End = appendTiltedArc(coords, -65, -450, 175, 162, 6, 1.50 * Math.PI, 2.38 * Math.PI, 14);
  appendHermiteBridge(coords, l2End, { x: l2End.tx, y: l2End.ty }, { x: -210, y: -280 }, { x: -1, y: 0 }, 8);
  appendTiltedArc(coords, -210, -560, 250, 280, 0, 0.5 * Math.PI, 1.5 * Math.PI, 22);
  appendLine(coords, -210, -840, 680, -840, 40);

  const pts = catmullRomToBezierPoints(coords, false, 1 / 6);
  const table = buildArcLengthTable(pts, false, 12);
  return {
    bezPoints: pts,
    isClosed: false,
    splitDistances: [
      findNearestArcDistanceInRange(table, l1SplitPt, table.totalLength * 0.22, table.totalLength * 0.52),
      findNearestArcDistanceInRange(table, l2SplitPt, table.totalLength * 0.56, table.totalLength * 0.86)
    ]
  };
}

function buildWestLoopSpec(isWide) {
  const coords = [];
  let s1Pt, s2Pt;
  if (isWide) {
    const we = { x: -1120, y: 120 };
    coords.push([we.x, we.y]);
    const ws1 = evalTiltedEllipse(-290, 85, 225, 265, -14, 1.25 * Math.PI, 1);
    appendHermiteBridge(coords, we, { x: 0.96, y: -0.28 }, ws1, { x: ws1.tx, y: ws1.ty }, 8);
    const wMid1 = appendTiltedArc(coords, -290, 85, 225, 265, -14, 1.25 * Math.PI, 2.25 * Math.PI, 14);
    s1Pt = [wMid1.x, wMid1.y];
    const wEnd1 = appendTiltedArc(coords, -290, 85, 225, 265, -14, 2.25 * Math.PI, 3.12 * Math.PI, 14);
    const ws2 = evalTiltedEllipse(280, -45, 285, 325, 11, 0.45 * Math.PI, -1);
    appendHermiteBridge(coords, wEnd1, { x: wEnd1.tx, y: wEnd1.ty }, ws2, { x: ws2.tx, y: ws2.ty }, 8);
    const wMid2 = appendTiltedArc(coords, 280, -45, 285, 325, 11, 0.45 * Math.PI, -0.50 * Math.PI, 16);
    s2Pt = [wMid2.x, wMid2.y];
    const wEnd2 = appendTiltedArc(coords, 280, -45, 285, 325, 11, -0.50 * Math.PI, -1.35 * Math.PI, 16);
    appendHermiteBridge(coords, wEnd2, { x: wEnd2.tx, y: wEnd2.ty }, { x: 1120, y: -140 }, { x: 0.96, y: -0.28 }, 8);
    coords.push([1120, -140]);
  } else {
    const entry = { x: -720, y: 420 };
    coords.push([entry.x, entry.y]);
    const ls1 = evalTiltedEllipse(-125, 330, 195, 230, -15, 1.25 * Math.PI, 1);
    appendHermiteBridge(coords, entry, { x: 0.95, y: -0.31 }, ls1, { x: ls1.tx, y: ls1.ty }, 8);
    const m1 = appendTiltedArc(coords, -125, 330, 195, 230, -15, 1.25 * Math.PI, 2.25 * Math.PI, 14);
    s1Pt = [m1.x, m1.y];
    const e1 = appendTiltedArc(coords, -125, 330, 195, 230, -15, 2.25 * Math.PI, 3.12 * Math.PI, 14);
    const ls2 = evalTiltedEllipse(95, -230, 285, 330, 10, 0.42 * Math.PI, -1);
    appendHermiteBridge(coords, e1, { x: e1.tx, y: e1.ty }, ls2, { x: ls2.tx, y: ls2.ty }, 8);
    const m2 = appendTiltedArc(coords, 95, -230, 285, 330, 10, 0.42 * Math.PI, -0.52 * Math.PI, 16);
    s2Pt = [m2.x, m2.y];
    const e2 = appendTiltedArc(coords, 95, -230, 285, 330, 10, -0.52 * Math.PI, -1.38 * Math.PI, 16);
    const exit = { x: 720, y: -490 };
    appendHermiteBridge(coords, e2, { x: e2.tx, y: e2.ty }, exit, { x: 0.95, y: -0.31 }, 8);
    coords.push([exit.x, exit.y]);
  }
  const pts = catmullRomToBezierPoints(coords, false, 1 / 6);
  const table = buildArcLengthTable(pts, false, 12);
  return {
    bezPoints: pts,
    isClosed: false,
    splitDistances: [
      findNearestArcDistanceInRange(table, s1Pt, table.totalLength * 0.12, table.totalLength * 0.48),
      findNearestArcDistanceInRange(table, s2Pt, table.totalLength * 0.55, table.totalLength * 0.92)
    ]
  };
}

function getScenePathSpec(sceneId, W, H, isWideOverride) {
  const isWide = typeof isWideOverride === "boolean" ? isWideOverride : (W > H);
  const baseW = isWide ? 1920 : 1080;
  const baseH = isWide ? 1080 : 1920;
  const sx = W / baseW;
  const sy = H / baseH;

  let raw;
  if (sceneId === "serpentine") {
    raw = buildSerpentineSpec(isWide);
  } else if (sceneId === "westloop") {
    raw = buildWestLoopSpec(isWide);
  } else if (sceneId === "frame") {
    const fw = baseW - (isWide ? 180 : 148);
    const fh = baseH - (isWide ? 160 : 180);
    const fr = isWide ? 110 : 120;
    raw = { bezPoints: roundedRectBezierPoints(fw, fh, fr), isClosed: true, splitDistances: [] };
  } else {
    const lCoords = [];
    let midPt;
    if (isWide) {
      lCoords.push([-1180, -140]);
      const ls1 = evalTiltedEllipse(0, 15, 250, 265, -10, -0.72 * Math.PI, 1);
      appendHermiteBridge(lCoords, { x: -1180, y: -140 }, { x: 0.96, y: 0.28 }, ls1, { x: ls1.tx, y: ls1.ty }, 8);
      const lm = appendTiltedArc(lCoords, 0, 15, 250, 265, -10, -0.72 * Math.PI, 0.25 * Math.PI, 16);
      midPt = [lm.x, lm.y];
      const le = appendTiltedArc(lCoords, 0, 15, 250, 265, -10, 0.25 * Math.PI, 1.24 * Math.PI, 16);
      appendHermiteBridge(lCoords, le, { x: le.tx, y: le.ty }, { x: 1180, y: 140 }, { x: 0.96, y: 0.28 }, 8);
      lCoords.push([1180, 140]);
    } else {
      const lEntry = { x: -720, y: -220 };
      lCoords.push([lEntry.x, lEntry.y]);
      const lsA = evalTiltedEllipse(0, 20, 240, 270, -12, -0.72 * Math.PI, 1);
      appendHermiteBridge(lCoords, lEntry, { x: 0.95, y: 0.31 }, lsA, { x: lsA.tx, y: lsA.ty }, 8);
      const lmA = appendTiltedArc(lCoords, 0, 20, 240, 270, -12, -0.72 * Math.PI, 0.25 * Math.PI, 16);
      midPt = [lmA.x, lmA.y];
      const leA = appendTiltedArc(lCoords, 0, 20, 240, 270, -12, 0.25 * Math.PI, 1.24 * Math.PI, 16);
      const lExit = { x: 720, y: 220 };
      appendHermiteBridge(lCoords, leA, { x: leA.tx, y: leA.ty }, lExit, { x: 0.95, y: 0.31 }, 8);
      lCoords.push([lExit.x, lExit.y]);
    }
    const pts = catmullRomToBezierPoints(lCoords, false, 1 / 6);
    const table = buildArcLengthTable(pts, false, 12);
    raw = {
      bezPoints: pts,
      isClosed: false,
      splitDistances: [findNearestArcDistanceInRange(table, midPt, table.totalLength * 0.28, table.totalLength * 0.72)]
    };
  }

  if (Math.abs(sx - 1) > 1e-4 || Math.abs(sy - 1) > 1e-4) {
    const scaledPts = scaleBezPoints(raw.bezPoints, sx, sy);
    const rawTable = buildArcLengthTable(raw.bezPoints, raw.isClosed, 16);
    const scaledTable = buildArcLengthTable(scaledPts, raw.isClosed, 16);
    const scaleFactor = rawTable.totalLength > 0 ? scaledTable.totalLength / rawTable.totalLength : 1;
    return {
      bezPoints: scaledPts,
      isClosed: raw.isClosed,
      splitDistances: raw.splitDistances.map((d) => d * scaleFactor)
    };
  }
  return raw;
}

// Convert Cavalry absolute-handle bezier (Y-Up) into GLEA shapePath (Y-Down, unit box, offset handles)
function convertRibbonToGleaShapePath(bezPoints, isClosed, W, H, ribbonWidth, ribbonColor, lineCap) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const gPts = bezPoints.map((pt) => {
    const x = pt.position.x, y = -pt.position.y;
    const inX = pt.inHandle.x, inY = -pt.inHandle.y;
    const outX = pt.outHandle.x, outY = -pt.outHandle.y;
    for (const [px, py] of [[x, y], [inX, inY], [outX, outY]]) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    return { x, y, inX, inY, outX, outY };
  });

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const bw = Math.max(10, maxX - minX);
  const bh = Math.max(10, maxY - minY);

  // Guard against ±8 box clamp (handles already inside bbox)
  const points = gPts.map((p) => ({
    x: r5((p.x - cx) / bw),
    y: r5((p.y - cy) / bh),
    hIn:  { x: r5(clamp((p.inX - p.x) / bw, -7.5, 7.5)),  y: r5(clamp((p.inY - p.y) / bh, -7.5, 7.5)) },
    hOut: { x: r5(clamp((p.outX - p.x) / bw, -7.5, 7.5)), y: r5(clamp((p.outY - p.y) / bh, -7.5, 7.5)) },
    manual: true
  }));

  return {
    shapeType: "path",
    shapePathRenderMode: "stroke",
    shapeSizeUnit: "px",
    shapeWidthPx: r2(bw),
    shapeHeightPx: r2(bh),
    shapeFillColor: ribbonColor,
    shapePath: { points, closed: isClosed },
    lineWidth: ribbonWidth,
    lineCap,
    lineJoin: "round",
    panX: r4((cx / W) * 100),
    panY: r4((cy / H) * 100),
    opacity: 100
  };
}

// -----------------------------------------------------------------------------
// Tokenization & Auto-Budget Engine
// -----------------------------------------------------------------------------

function isWideChar(ch) {
  const code = ch.charCodeAt(0);
  return (code >= 0xAC00 && code <= 0xD7A3) ||
         (code >= 0x3131 && code <= 0x318E) ||
         (code >= 0x4E00 && code <= 0x9FFF);
}

function splitIntoChunks(word, maxLen) {
  if (word.length <= maxLen) return [word];
  const chunks = [];
  let pos = 0;
  while (pos < word.length) {
    const rem = word.length - pos;
    const take = rem <= maxLen ? rem : Math.ceil(rem / Math.ceil(rem / maxLen));
    chunks.push(word.slice(pos, pos + take));
    pos += take;
  }
  return chunks;
}

function buildStreamTokens(partnersRaw, iconSet, maxChunkLen) {
  const parts = String(partnersRaw || "").split(/[\-\u2013\u2014|\/,]+/);
  const iconCycle = iconSet === "motion"
    ? ["spark", "play", "loop"]
    : iconSet === "eco"
      ? ["tire", "glass", "recycle"]
      : [];
  const tokens = [];
  let iconCursor = 0;

  for (let pIdx = 0; pIdx < parts.length; pIdx++) {
    const word = parts[pIdx].trim();
    if (!word) continue;

    if (maxChunkLen <= 1) {
      for (let c = 0; c < word.length; c++) {
        const ch = word[c];
        if (ch === " ") {
          tokens.push({ kind: "gap", weight: 0.65 });
        } else {
          tokens.push({ kind: "char", text: ch, weight: isWideChar(ch) ? 1.06 : 0.78 });
        }
      }
    } else {
      // Split on spaces first inside phrase so words stay crisp
      const words = word.split(/\s+/).filter(Boolean);
      for (let wi = 0; wi < words.length; wi++) {
        const wText = words[wi];
        const effMax = isWideChar(wText[0]) ? Math.max(2, maxChunkLen - 1) : maxChunkLen;
        const chunks = splitIntoChunks(wText, effMax);
        for (let ci = 0; ci < chunks.length; ci++) {
          const ck = chunks[ci];
          let w = 0;
          for (let k = 0; k < ck.length; k++) w += isWideChar(ck[k]) ? 1.04 : 0.75;
          tokens.push({ kind: "char", text: ck, weight: w });
        }
        if (wi < words.length - 1) tokens.push({ kind: "gap", weight: 0.65 });
      }
    }

    if (iconCycle.length > 0) {
      tokens.push({ kind: "gap", weight: 0.55 });
      tokens.push({
        kind: "icon",
        iconType: iconCycle[iconCursor % iconCycle.length],
        weight: 1.55
      });
      tokens.push({ kind: "gap", weight: 0.55 });
      iconCursor++;
    } else {
      tokens.push({ kind: "gap", weight: 1.15 });
    }
  }

  if (tokens.length === 0) {
    tokens.push({ kind: "char", text: "GREENLIGHT", weight: 7.4 });
  }
  return tokens;
}

function fitTokensForPatternLoop(baseTokens, totalLen, isClosed, baseSpacing) {
  let totalWeight = 0;
  for (let i = 0; i < baseTokens.length; i++) totalWeight += baseTokens[i].weight;
  const rawPatternLen = totalWeight * baseSpacing;
  if (rawPatternLen <= 1) return { placed: [], patternLen: totalLen, totalSpan: totalLen };

  let repeats, patternLen, totalSpan;
  if (isClosed) {
    repeats = Math.max(1, Math.round(totalLen / rawPatternLen));
    patternLen = totalLen / repeats;
    totalSpan = totalLen;
  } else {
    patternLen = rawPatternLen;
    repeats = Math.ceil(totalLen / patternLen) + 1;
    totalSpan = repeats * patternLen;
  }

  const unitPx = patternLen / totalWeight;
  const placed = [];
  for (let r = 0; r < repeats; r++) {
    let cursor = r * patternLen;
    for (let i = 0; i < baseTokens.length; i++) {
      const tk = baseTokens[i];
      const advance = tk.weight * unitPx;
      if (tk.kind !== "gap") {
        placed.push({
          kind: tk.kind,
          text: tk.text || "",
          iconType: tk.iconType || "",
          offsetS: cursor + advance * 0.5
        });
      }
      cursor += advance;
    }
  }
  return { placed, patternLen, totalSpan };
}

// Push keyframe strictly increasing in [0, 100]
function pushKey(arr, pos, value, easing = "Linear") {
  let p = r2(clamp(pos, 0, 100));
  if (arr.length > 0 && p <= arr[arr.length - 1].position) {
    p = r2(Math.min(100, arr[arr.length - 1].position + 0.02));
    if (p <= arr[arr.length - 1].position) return;
  }
  arr.push({ position: p, value: String(value), easing });
}

function makeTextLayer({ key, name, text, fontFamily, fontSize, color, xCav, yCav, W, H, duration, weight = 800, letterSpacing = 0, widthPx = null }) {
  return {
    key,
    type: "text",
    name,
    textContent: text,
    textFontFamily: fontFamily,
    textFontWeight: weight,
    textFontSizeUnit: "px",
    textFontSize: fontSize,
    textColor: color,
    textAlign: "center",
    textWidthUnit: "px",
    textWidthPx: widthPx || Math.round(Math.max(fontSize * 1.8, fontSize * text.length * 0.85)),
    textLetterSpacing: letterSpacing,
    panX: r4((xCav / W) * 100),
    panY: r4((-yCav / H) * 100),
    opacity: 100,
    freeStart: 0,
    trimStart: 0,
    trimEnd: duration
  };
}

function iconColorFor(iconType, pal) {
  if (iconType === "spark" || iconType === "tire") return pal.icon1;
  if (iconType === "play" || iconType === "glass") return pal.icon2;
  return pal.icon3;
}

function countVisibleZoneTokens(placed, zones, table, totalLen, totalSpan, speedPerSec, duration, halfW, halfH, isClosed, sampleCount) {
  let total = 0;
  for (let z = 0; z < zones.length; z++) {
    const { sMin, sMax } = zones[z];
    for (let i = 0; i < placed.length; i++) {
      const item = placed[i];
      for (let si = 0; si < sampleCount; si++) {
        const sec = (si / (sampleCount - 1)) * duration;
        const rawS = item.offsetS + speedPerSec * sec;
        const wrappedS = ((rawS % totalSpan) + totalSpan) % totalSpan;
        if (wrappedS < 0 || wrappedS > totalLen) continue;
        const inZone = wrappedS >= sMin && (wrappedS <= sMax || (z === zones.length - 1 && wrappedS <= totalLen));
        if (!inZone) continue;
        if (isClosed) { total++; break; }
        const smp = sampleArcTable(table, wrappedS);
        if (Math.abs(smp.x) <= halfW && Math.abs(smp.y) <= halfH) { total++; break; }
      }
    }
  }
  return total;
}

// =============================================================================
// Official GLEA Essential Script Definition
// =============================================================================

const ROAD_PALETTES = {
  emerald_cream: {
    ribbonColor: "#00834E", textColor: "#FFFFFF", bgColor: "#F4F1EC",
    accentColor: "#0A2E1F", subColor: "#00834E", icon1: "#FFD43B", icon2: "#A5F3FC", icon3: "#FFFFFF",
    roadCenterLine: false, centerLineColor: "#FFE047"
  },
  asphalt_road: {
    ribbonColor: "#23272F", textColor: "#FFFFFF", bgColor: "#ECECE7",
    accentColor: "#181B20", subColor: "#4B5563", icon1: "#FFD43B", icon2: "#5CE1E6", icon3: "#34D399",
    roadCenterLine: true, centerLineColor: "#FFE047"
  },
  greenlight_neon: {
    ribbonColor: "#10B981", textColor: "#08120E", bgColor: "#0D1117",
    accentColor: "#FFFFFF", subColor: "#6EE7B7", icon1: "#FEF08A", icon2: "#FFFFFF", icon3: "#A7F3D0",
    roadCenterLine: false, centerLineColor: "#FEF08A"
  },
  cobalt_orange: {
    ribbonColor: "#FF5A1F", textColor: "#FFFFFF", bgColor: "#0067B8",
    accentColor: "#F4F1EC", subColor: "#CFE8FF", icon1: "#FFE047", icon2: "#FFFFFF", icon3: "#A7F3D0",
    roadCenterLine: false, centerLineColor: "#FFE047"
  },
  editorial_pink: {
    ribbonColor: "#F6A6CE", textColor: "#111111", bgColor: "#007B4A",
    accentColor: "#FFFFFF", subColor: "#D2F4E3", icon1: "#0B0B0B", icon2: "#1E293B", icon3: "#064E3B",
    roadCenterLine: false, centerLineColor: "#FFFFFF"
  },
  midnight_slate: {
    ribbonColor: "#3B82F6", textColor: "#FFFFFF", bgColor: "#0F172A",
    accentColor: "#F8FAFC", subColor: "#93C5FD", icon1: "#FDE047", icon2: "#38BDF8", icon3: "#A7F3D0",
    roadCenterLine: true, centerLineColor: "#E0F2FE"
  }
};

function makePalParams(id) {
  const p = ROAD_PALETTES[id];
  return {
    ribbonColor: p.ribbonColor,
    textColor: p.textColor,
    bgColor: p.bgColor,
    accentColor: p.accentColor,
    subColor: p.subColor,
    roadCenterLine: p.roadCenterLine,
    centerLineColor: p.centerLineColor
  };
}

const SHOW_SCENE  = { key: "panelTab", equals: "scene" };
const SHOW_ICONS  = { key: "panelTab", equals: "icons" };
const SHOW_COLORS = { key: "panelTab", equals: "colors" };
const SHOW_MOTION = { key: "panelTab", equals: "motion" };

export default {
  name: "Kinetic Ribbon Loop",
  fields: [
    {
      key: "panelTab",
      type: "select",
      label: "Panel Section",
      default: "scene",
      options: [
        { value: "scene",  label: "1. Scene & Text" },
        { value: "icons",  label: "2. Icons & Upload" },
        { value: "colors", label: "3. Colors & Road Style" },
        { value: "motion", label: "4. Typography & Motion" }
      ]
    },

    // --- Tab 1: Scene & Text ---
    {
      key: "scene",
      type: "select",
      label: "Scene Layout",
      default: "serpentine",
      showIf: SHOW_SCENE,
      options: [
        { value: "serpentine", label: "1. Serpentine 2-Loop" },
        { value: "westloop",   label: "2. West Loop Coil" },
        { value: "frame",      label: "3. Marquee Frame + Emblems" },
        { value: "lockup",     label: "4. Brand Lockup + S-Ribbon" }
      ]
    },
    {
      key: "layoutMode",
      type: "select",
      label: "Orientation",
      default: "auto",
      showIf: SHOW_SCENE,
      options: [
        { value: "auto",      label: "Auto (Match Frame)" },
        { value: "landscape", label: "Force Landscape (16:9)" },
        { value: "portrait",  label: "Force Portrait (9:16)" }
      ]
    },
    { key: "partners",        type: "textarea", label: "Ribbon Marquee Text", default: DEFAULT_PARTNERS, showIf: SHOW_SCENE },
    { key: "sloganTop",       type: "text",     label: "Hero Title 1",        default: "KINETIC", showIf: SHOW_SCENE },
    { key: "sloganBottom",    type: "text",     label: "Hero Title 2",        default: "RIBBON LOOP", showIf: SHOW_SCENE },
    { key: "subtitle",        type: "text",     label: "Subtitle",            default: "PROCEDURAL CURVED RIBBON TYPOGRAPHY", showIf: SHOW_SCENE },
    { key: "showHeroOverlay", type: "switch",   label: "Corner Titles (Scenes 1–2)", default: false, showIf: SHOW_SCENE },

    // --- Tab 2: Icons & Upload ---
    {
      key: "iconSet",
      type: "select",
      label: "Icon Style",
      default: "motion",
      showIf: SHOW_ICONS,
      options: [
        { value: "motion", label: "Motion Studio (Spark / Play / Loop)" },
        { value: "custom", label: "Custom Uploaded Icons" },
        { value: "none",   label: "Text Only (No Icons)" }
      ]
    },
    {
      key: "media",
      type: "media",
      label: "Custom Icons (up to 12)",
      slots: { from: "media", min: 0, max: 12 },
      accept: "image",
      showIf: SHOW_ICONS
    },
    { key: "autoUseMedia",  type: "switch", label: "Auto-Use Uploaded Icons", default: true, showIf: SHOW_ICONS },
    {
      key: "iconStyle",
      type: "select",
      label: "Custom Icon Crop",
      default: "logo",
      showIf: SHOW_ICONS,
      options: [
        { value: "logo",        label: "Logo (Contain / Transparent PNG)" },
        { value: "circleBadge", label: "Circle Badge (Cover Crop)" }
      ]
    },
    { key: "iconSizeScale", type: "range", label: "Icon Scale", default: 1.0, min: 0.6, max: 1.6, step: 0.05, suffix: "x", showIf: SHOW_ICONS },

    // --- Tab 3: Colors & Road Style ---
    {
      key: "palette",
      type: "select",
      label: "Color Preset",
      default: "emerald_cream",
      showIf: SHOW_COLORS,
      options: [
        { value: "emerald_cream",   label: "Emerald & Cream",     params: makePalParams("emerald_cream") },
        { value: "asphalt_road",    label: "Asphalt Road (Dashed)", params: makePalParams("asphalt_road") },
        { value: "greenlight_neon", label: "GreenLight Neon",     params: makePalParams("greenlight_neon") },
        { value: "cobalt_orange",   label: "Cobalt & Orange",     params: makePalParams("cobalt_orange") },
        { value: "editorial_pink",  label: "Forest & Pink",       params: makePalParams("editorial_pink") },
        { value: "midnight_slate",  label: "Midnight Slate Road", params: makePalParams("midnight_slate") }
      ]
    },
    { key: "ribbonColor",      type: "color",  label: "Road / Ribbon Color",   default: "#00834E", showIf: SHOW_COLORS },
    { key: "textColor",        type: "color",  label: "Marquee Text Color",    default: "#FFFFFF", showIf: SHOW_COLORS },
    { key: "bgColor",          type: "color",  label: "Background Color",      default: "#F4F1EC", showIf: SHOW_COLORS },
    { key: "accentColor",      type: "color",  label: "Hero Title Color",      default: "#0A2E1F", showIf: SHOW_COLORS },
    { key: "subColor",         type: "color",  label: "Subtitle Color",        default: "#00834E", showIf: SHOW_COLORS },
    { key: "showBg",           type: "switch", label: "Solid Background (Off = Alpha)", default: true, showIf: SHOW_COLORS },
    { key: "roadCenterLine",   type: "switch", label: "Road Dashed Lane Lines", default: false, showIf: SHOW_COLORS },
    { key: "centerLineColor",  type: "color",  label: "Lane Line Color",        default: "#FFE047", showIf: SHOW_COLORS },
    { key: "ribbonWidthScale", type: "range",  label: "Road Width",            default: 1.0, min: 0.6, max: 1.5, step: 0.05, suffix: "x", showIf: SHOW_COLORS },

    // --- Tab 4: Typography & Motion ---
    {
      key: "fontFamily",
      type: "select",
      label: "Font Family",
      default: "Pretendard",
      showIf: SHOW_MOTION,
      options: [
        { value: "Pretendard",          label: "Pretendard" },
        { value: "Fredoka",             label: "Fredoka" },
        { value: "Rubik",               label: "Rubik" },
        { value: "Bricolage Grotesque", label: "Bricolage Grotesque" },
        { value: "Titan One",           label: "Titan One" },
        { value: "Bowlby One",          label: "Bowlby One" },
        { value: "Syne",                label: "Syne" },
        { value: "Bagel Fat One",       label: "Bagel Fat One" },
        { value: "Jua",                 label: "Jua" },
        { value: "Black Han Sans",      label: "Black Han Sans" }
      ]
    },
    {
      key: "tokenMode",
      type: "select",
      label: "Curve Text Density",
      default: "auto_letters",
      showIf: SHOW_MOTION,
      options: [
        { value: "auto_letters", label: "Smooth Letters (Auto Budget)" },
        { value: "chunks",       label: "Fast Chunks (2–4 chars)" }
      ]
    },
    { key: "followTangent", type: "switch", label: "Follow Curve Angle", default: true, showIf: SHOW_MOTION },
    { key: "duration",      type: "range",  label: "Loop Duration",      default: 8,   min: 3,   max: 20,  step: 1,    suffix: "s", showIf: SHOW_MOTION },
    { key: "speed",         type: "range",  label: "Loop Speed",         default: 1,   min: 0.5, max: 2.5, step: 0.25, suffix: "x", showIf: SHOW_MOTION }
  ],

  build({ settings: S = {}, media = [], frame = {} }) {
    const W = Number(frame.W) || 1920;
    const H = Number(frame.H) || 1080;
    const isWide = S.layoutMode === "landscape" ? true : S.layoutMode === "portrait" ? false : (W > H);
    const baseW = isWide ? 1920 : 1080;
    const baseH = isWide ? 1080 : 1920;
    const sx = W / baseW;
    const sy = H / baseH;
    const fmtScale = Math.min(sx, sy) * (isWide ? 0.72 : 1.0);

    const sceneId = SCENE_META[S.scene] ? S.scene : "serpentine";
    const sceneMeta = SCENE_META[sceneId];
    const basePal = ROAD_PALETTES[S.palette] || ROAD_PALETTES.emerald_cream;
    const pal = {
      bg:     S.bgColor     || basePal.bgColor,
      ribbon: S.ribbonColor || basePal.ribbonColor,
      text:   S.textColor   || basePal.textColor,
      accent: S.accentColor || basePal.accentColor,
      sub:    S.subColor    || basePal.subColor,
      icon1:  basePal.icon1,
      icon2:  basePal.icon2,
      icon3:  basePal.icon3
    };

    const warnings = [];
    const validMedia = Array.isArray(media) ? media.filter((m) => m && m.url) : [];
    const rawIconSet = (S.iconSet === "none" || S.iconSet === "custom") ? S.iconSet : "motion";
    let useCustomIcons = validMedia.length > 0 && (rawIconSet === "custom" || S.autoUseMedia !== false);
    let iconSet = rawIconSet;
    if (rawIconSet === "custom" && validMedia.length === 0) {
      iconSet = "motion";
      useCustomIcons = false;
      warnings.push("No custom icons uploaded; falling back to Motion Studio icons.");
    }
    if (useCustomIcons) {
      iconSet = "motion"; // generate icon tokens at standard spacing; rendered via media slots
    }

    const partnersRaw = String(S.partners !== undefined ? S.partners : DEFAULT_PARTNERS);
    const sloganTop = String(S.sloganTop !== undefined ? S.sloganTop : "KINETIC");
    const sloganBottom = String(S.sloganBottom !== undefined ? S.sloganBottom : "RIBBON LOOP");
    const subtitle = String(S.subtitle !== undefined ? S.subtitle : "PROCEDURAL CURVED RIBBON TYPOGRAPHY");
    const showHeroOverlay = Boolean(S.showHeroOverlay);
    const showBg = S.showBg !== false;
    const roadCenterLine = S.roadCenterLine === true;
    const centerLineColor = S.centerLineColor || basePal.centerLineColor || "#FFE047";
    const followTangent = S.followTangent !== false;
    const fontFamily = String(S.fontFamily || "Pretendard").trim() || "Pretendard";
    const duration = clamp(Number(S.duration) || 8, 3, 20);
    const speed = clamp(Number(S.speed) || 1, 0.5, 2.5);
    const ribbonWidthScale = clamp(Number(S.ribbonWidthScale) || 1, 0.6, 1.5);
    const iconSizeScale = clamp(Number(S.iconSizeScale) || 1, 0.6, 1.6);
    const iconStyle = S.iconStyle === "circleBadge" ? "circleBadge" : "logo";
    const tokenMode = S.tokenMode === "chunks" ? "chunks" : "auto_letters";

    const baseRibbonW = (isWide ? 118 : 138) * Math.min(sx, sy);
    const ribbonWidth = Math.round(baseRibbonW * sceneMeta.ribbonScale * ribbonWidthScale);
    const baseSpacing = (isWide ? 54 : 64) * Math.min(sx, sy) * sceneMeta.ribbonScale;
    const baseFontSize = Math.round((isWide ? 54 : 64) * Math.min(sx, sy) * sceneMeta.ribbonScale);
    const iconSize = Math.round((isWide ? 64 : 74) * Math.min(sx, sy) * sceneMeta.ribbonScale * iconSizeScale);

    const pathSpec = getScenePathSpec(sceneId, W, H, isWide);
    const table = buildArcLengthTable(pathSpec.bezPoints, pathSpec.isClosed, 24);
    const totalLen = table.totalLength;

    // Non-crossing Z zones
    const splits = pathSpec.splitDistances.slice().sort((a, b) => a - b);
    const zones = [];
    let prevS = 0;
    for (let i = 0; i < splits.length; i++) {
      const sp = splits[i];
      if (sp > prevS + 40 * Math.min(sx, sy) && sp < totalLen - 40 * Math.min(sx, sy)) {
        zones.push({ sMin: prevS, sMax: sp });
        prevS = sp;
      }
    }
    zones.push({ sMin: prevS, sMax: totalLen });

    const halfW = W * 0.5 + 110 * sx;
    const halfH = H * 0.5 + 110 * sy;
    // Pre-build base layers (bottom -> top)
    const layers = [];
    if (showBg) {
      layers.push({
        key: "bg",
        type: "shape",
        name: "Background",
        shapeType: "rectangle",
        shapeWidthPct: 100,
        shapeHeightPct: 100,
        shapeFillColor: pal.bg,
        opacity: 100,
        freeStart: 0,
        trimStart: 0,
        trimEnd: duration
      });
    }

    // Hero Typography + Frame/Lockup rotating emblem icons
    const iconCache = {};
    const getIconUri = (type, color, sz) => {
      const rsz = Math.max(16, Math.round(sz || iconSize));
      const k = `${type}_${color}_${rsz}`;
      if (!iconCache[k]) iconCache[k] = buildIconSvgUri(type, color, rsz);
      return iconCache[k];
    };

    let heroEmblemIdx = 0;
    const addHeroIcon = (key, name, type, color, size, xCav, yCav, spinDeg) => {
      const sz = Math.max(16, Math.round(size * iconSizeScale));
      const isCircle = iconStyle === "circleBadge";
      const layer = {
        key,
        type: "image",
        name,
        ...(useCustomIcons
          ? { media: heroEmblemIdx++ % validMedia.length, box: { w: sz, h: sz, fit: isCircle ? "cover" : "contain", radius: isCircle ? Math.round(sz / 2) : 0 } }
          : { src: getIconUri(type, color, sz), box: { w: sz, h: sz, fit: "contain" } }),
        panX: r4((xCav / W) * 100),
        panY: r4((-yCav / H) * 100),
        opacity: 100,
        freeStart: 0,
        trimStart: 0,
        trimEnd: duration
      };
      if (spinDeg !== 0) {
        layer.propertyKeyframes = {
          rotate: [
            { position: 0,   value: "0",             easing: "Linear" },
            { position: 100, value: String(spinDeg), easing: "Linear" }
          ]
        };
      }
      layers.push(layer);
    };

    if (sceneId === "serpentine") {
      if (showHeroOverlay) {
        layers.push(makeTextLayer({
          key: "hero_top", name: "Hero Top", text: sloganTop, fontFamily,
          fontSize: Math.round(98 * fmtScale), color: pal.accent,
          xCav: isWide ? -740 * sx : 0, yCav: isWide ? 430 * sy : 850 * sy,
          W, H, duration, letterSpacing: -2, widthPx: Math.round(W * 0.88)
        }));
        layers.push(makeTextLayer({
          key: "hero_bot", name: "Hero Bottom", text: sloganBottom, fontFamily,
          fontSize: Math.round(86 * fmtScale), color: pal.sub,
          xCav: isWide ? 720 * sx : 0, yCav: isWide ? -430 * sy : -850 * sy,
          W, H, duration, letterSpacing: -2, widthPx: Math.round(W * 0.88)
        }));
      }
    } else if (sceneId === "westloop") {
      if (showHeroOverlay) {
        layers.push(makeTextLayer({
          key: "hero_top", name: "Hero Top", text: sloganTop, fontFamily,
          fontSize: Math.round(108 * fmtScale), color: pal.accent,
          xCav: isWide ? -720 * sx : -210 * sx, yCav: isWide ? 420 * sy : 825 * sy,
          W, H, duration, letterSpacing: -2, widthPx: Math.round(W * 0.72)
        }));
        layers.push(makeTextLayer({
          key: "hero_bot", name: "Hero Bottom", text: sloganBottom, fontFamily,
          fontSize: Math.round(92 * fmtScale), color: pal.sub,
          xCav: isWide ? 700 * sx : 180 * sx, yCav: isWide ? -420 * sy : -825 * sy,
          W, H, duration, letterSpacing: -2, widthPx: Math.round(W * 0.72)
        }));
      }
    } else if (sceneId === "frame") {
      const innerW = isWide ? W * 0.72 : W * 0.66;
      const topFit = Math.round(Math.min(118 * fmtScale, innerW / Math.max(4, sloganTop.length * 0.76)));
      const botFit = Math.round(Math.min(108 * fmtScale, innerW / Math.max(4, sloganBottom.length * 0.74)));
      layers.push(makeTextLayer({
        key: "hero_top", name: "Frame Top", text: sloganTop, fontFamily,
        fontSize: Math.max(36, topFit), color: pal.accent,
        xCav: 0, yCav: isWide ? 150 * sy : 250 * sy,
        W, H, duration, letterSpacing: -3, widthPx: Math.round(innerW * 1.06)
      }));
      layers.push(makeTextLayer({
        key: "hero_bot", name: "Frame Bottom", text: sloganBottom, fontFamily,
        fontSize: Math.max(34, botFit), color: pal.accent,
        xCav: 0, yCav: isWide ? -10 * sy : 95 * sy,
        W, H, duration, letterSpacing: -2, widthPx: Math.round(innerW * 1.08)
      }));
      if (iconSet !== "none") {
        const emY = isWide ? -185 * sy : -145 * sy;
        addHeroIcon("emblem_0", "Emblem 1", "spark", pal.icon1, 126 * fmtScale, -175 * fmtScale, emY, 180);
        addHeroIcon("emblem_1", "Emblem 2", "loop",  pal.icon3, 118 * fmtScale, 0, emY, 360);
        addHeroIcon("emblem_2", "Emblem 3", "play",  pal.icon2, 126 * fmtScale, 175 * fmtScale, emY, 0);
      }
      layers.push(makeTextLayer({
        key: "hero_sub", name: "Frame Subtitle", text: subtitle, fontFamily,
        fontSize: Math.round(30 * fmtScale), color: pal.sub,
        xCav: 0, yCav: isWide ? -320 * sy : -345 * sy,
        W, H, duration, weight: 600, letterSpacing: 0, widthPx: Math.round(innerW * 0.98)
      }));
    } else {
      // lockup
      const innerW = isWide ? W * 0.80 : W * 0.84;
      const topFit = Math.round(Math.min(158 * fmtScale, innerW / Math.max(4, sloganTop.length * 0.72)));
      const botFit = Math.round(Math.min(138 * fmtScale, innerW / Math.max(4, sloganBottom.length * 0.70)));
      layers.push(makeTextLayer({
        key: "hero_top", name: "Lockup Line 1", text: sloganTop, fontFamily,
        fontSize: Math.max(40, topFit), color: pal.accent,
        xCav: 0, yCav: isWide ? 165 * sy : 225 * sy,
        W, H, duration, letterSpacing: -4, widthPx: Math.round(innerW * 1.04)
      }));
      layers.push(makeTextLayer({
        key: "hero_bot", name: "Lockup Line 2", text: sloganBottom, fontFamily,
        fontSize: Math.max(38, botFit), color: pal.accent,
        xCav: 0, yCav: isWide ? -155 * sy : -215 * sy,
        W, H, duration, letterSpacing: -3, widthPx: Math.round(innerW * 1.04)
      }));
      layers.push(makeTextLayer({
        key: "hero_sub", name: "Lockup Subtitle", text: subtitle, fontFamily,
        fontSize: Math.round(32 * fmtScale), color: pal.sub,
        xCav: 0, yCav: isWide ? -355 * sy : -540 * sy,
        W, H, duration, weight: 600, letterSpacing: 0, widthPx: Math.round(W * 0.80)
      }));
      if (iconSet !== "none") {
        const lkY = isWide ? 360 * sy : 525 * sy;
        addHeroIcon("lockup_ic0", "Lockup Icon 1", "spark", pal.accent, 114 * fmtScale, -110 * fmtScale, lkY, 180);
        addHeroIcon("lockup_ic1", "Lockup Icon 2", "loop",  pal.ribbon, 114 * fmtScale, 110 * fmtScale, lkY, 360);
      }
    }

    // Hard budget guard: auto-step chunk length to stay well under GLEA 400-layer cap & 2MB target
    const baseLayerCount = layers.length + zones.length;
    const maxTokenLayers = Math.max(24, Math.min(260, 320 - baseLayerCount));
    const maxChunkTryList = tokenMode === "chunks" ? [3, 4, 5, 6] : [1, 2, 3, 4, 5, 6];
    let chosenChunk = maxChunkTryList[0];
    let chosenPlan = null;
    let chosenSpeedPerSec = 0;
    const probeSamples = Math.max(18, Math.round(duration * 4)) + 1;

    for (let ci = 0; ci < maxChunkTryList.length; ci++) {
      const chLen = maxChunkTryList[ci];
      const baseTokens = buildStreamTokens(partnersRaw, iconSet, chLen);
      const plan = fitTokensForPatternLoop(baseTokens, totalLen, pathSpec.isClosed, baseSpacing);
      const spd = (plan.patternLen * speed) / duration;
      const visCount = countVisibleZoneTokens(plan.placed, zones, table, totalLen, plan.totalSpan, spd, duration, halfW, halfH, pathSpec.isClosed, probeSamples);
      chosenChunk = chLen;
      chosenPlan = plan;
      chosenSpeedPerSec = spd;
      if (visCount <= maxTokenLayers || ci === maxChunkTryList.length - 1) {
        if (chLen > 4) {
          warnings.push(`Long marquee text auto-grouped into ${chLen}-char chunks to stay within GLEA layer budget.`);
        }
        break;
      }
    }

    const { placed, totalSpan } = chosenPlan;
    const fontSize = Math.round(baseFontSize * (chosenChunk <= 1 ? 1.0 : chosenChunk <= 3 ? 0.84 : 0.78));

    // Adaptive sample step so dense scenes stay compact (< 1.8 MB JSON)
    const sampleRateHz = chosenChunk <= 1 ? 5.5 : 6.0;
    const totalSamples = Math.max(16, Math.min(96, Math.round(duration * sampleRateHz))) + 1;
    const sampleSecs = [];
    for (let si = 0; si < totalSamples; si++) {
      sampleSecs.push((si / (totalSamples - 1)) * duration);
    }

    // Build zones Bottom -> Top: Ribbon_Z0, Tokens_Z0, Ribbon_Z1, Tokens_Z1, ...
    for (let z = 0; z < zones.length; z++) {
      const { sMin, sMax } = zones[z];
      let ribPts;
      let ribCap = "round";
      if (zones.length === 1) {
        ribPts = pathSpec.bezPoints;
      } else {
        ribCap = "butt";
        const rStart = z === 0 ? 0 : sMin;
        const rEnd = z === zones.length - 1 ? totalLen : Math.min(totalLen, sMax + 60 * Math.min(sx, sy));
        ribPts = sliceArcTableToBezier(table, rStart, rEnd, 44 * Math.min(sx, sy));
      }

      if (ribPts && ribPts.length >= 2) {
        const ribClosed = zones.length === 1 && pathSpec.isClosed;
        const shapeFields = convertRibbonToGleaShapePath(ribPts, ribClosed, W, H, ribbonWidth, pal.ribbon, ribCap);
        layers.push({
          key: `ribbon_z${z}`,
          type: "shape",
          name: `Ribbon_Z${z}`,
          ...shapeFields,
          freeStart: 0,
          trimStart: 0,
          trimEnd: duration
        });
        if (roadCenterLine) {
          const laneW = Math.max(4, Math.round(ribbonWidth * 0.048));
          const laneOff = ribbonWidth * 0.41;
          const makeOffsetBezier = (pts, sign) => {
            const out = [];
            for (let k = 0; k < pts.length; k++) {
              const p = pts[k];
              const dx = p.outHandle.x - p.inHandle.x;
              const dy = p.outHandle.y - p.inHandle.y;
              let len = Math.hypot(dx, dy);
              let nx = 0, ny = 1;
              if (len > 1e-4) {
                nx = (-dy / len) * sign;
                ny = (dx / len) * sign;
              } else {
                const prev = pts[Math.max(0, k - 1)].position;
                const next = pts[Math.min(pts.length - 1, k + 1)].position;
                const tx2 = next.x - prev.x, ty2 = next.y - prev.y;
                const l2 = Math.hypot(tx2, ty2) || 1;
                nx = (-ty2 / l2) * sign;
                ny = (tx2 / l2) * sign;
              }
              out.push({
                position:  { x: p.position.x  + nx * laneOff, y: p.position.y  + ny * laneOff },
                inHandle:  { x: p.inHandle.x  + nx * laneOff, y: p.inHandle.y  + ny * laneOff },
                outHandle: { x: p.outHandle.x + nx * laneOff, y: p.outHandle.y + ny * laneOff }
              });
            }
            return out;
          };
          for (const [tag, sign] of [["L", 1], ["R", -1]]) {
            const lanePts = makeOffsetBezier(ribPts, sign);
            const laneFields = convertRibbonToGleaShapePath(lanePts, ribClosed, W, H, laneW, centerLineColor, "round");
            layers.push({
              key: `road_dash_${tag}_z${z}`,
              type: "shape",
              name: `Road_Lane_${tag}_Z${z}`,
              ...laneFields,
              lineDash: "dashed",
              opacity: 82,
              freeStart: 0,
              trimStart: 0,
              trimEnd: duration
            });
          }
        }
      }

      for (let i = 0; i < placed.length; i++) {
        if (layers.length >= 360) {
          warnings.push("Reached 360-layer safety cap; shorten marquee text or switch to Fast Chunks.");
          break;
        }
        const item = placed[i];
        const recs = [];
        let anyVisible = false;
        let prevWrapped = null;

        for (let fi = 0; fi < sampleSecs.length; fi++) {
          const sec = sampleSecs[fi];
          const rawS = item.offsetS + chosenSpeedPerSec * sec;
          const wrappedS = ((rawS % totalSpan) + totalSpan) % totalSpan;
          const inPath = wrappedS >= 0 && wrappedS <= totalLen;
          const inZone = inPath && wrappedS >= sMin && (wrappedS <= sMax || (z === zones.length - 1 && wrappedS <= totalLen));
          const smp = inPath ? sampleArcTable(table, wrappedS) : { x: -9999, y: -9999, angleDeg: 0 };
          const onScreen = inPath && (pathSpec.isClosed || (Math.abs(smp.x) <= halfW && Math.abs(smp.y) <= halfH));
          const vis = inZone && onScreen;
          const wrappedJump = prevWrapped !== null && Math.abs(wrappedS - prevWrapped) > totalSpan * 0.5;
          if (vis) anyVisible = true;
          recs.push({ sec, posPct: (sec / duration) * 100, s: wrappedS, x: smp.x, y: smp.y, angleDeg: smp.angleDeg, vis, wrappedJump });
          prevWrapped = wrappedS;
        }

        if (!anyVisible) continue;

        const tx = [], ty = [], rot = [], op = [];
        const spins = item.kind === "icon" && (item.iconType === "tire" || item.iconType === "loop" || item.iconType === "recycle");
        let prevAngle = null;
        let prevRec = null;
        let emittedHiddenStart = false;

        const emitPose = (posPct, xCav, yCav, angCav, opacity01) => {
          pushKey(tx, posPct, r2(xCav), "Linear");
          pushKey(ty, posPct, r2(-yCav), "Linear");
          pushKey(rot, posPct, r2(-angCav), "Linear");
          pushKey(op, posPct, r3(opacity01), "Linear");
        };

        for (let fi = 0; fi < recs.length; fi++) {
          const rec = recs[fi];
          const nextRec = fi + 1 < recs.length ? recs[fi + 1] : null;
          const prevVis = prevRec ? prevRec.vis : false;
          const nextVis = nextRec ? nextRec.vis : false;
          let ang = followTangent ? rec.angleDeg : 0;
          if (spins) ang += (rec.sec / duration) * 360 * speed;

          if (!rec.vis) {
            if (!emittedHiddenStart && fi === 0) {
              pushKey(op, rec.posPct, 0, "Linear");
              pushKey(tx, rec.posPct, r2(rec.x), "Linear");
              pushKey(ty, rec.posPct, r2(-rec.y), "Linear");
              pushKey(rot, rec.posPct, r2(-ang), "Linear");
              emittedHiddenStart = true;
            }
            if (prevVis && !rec.wrappedJump) {
              const exitS = rec.s > sMax ? sMax : sMin;
              const frac = Math.abs(rec.s - prevRec.s) > 0.001 ? clamp((exitS - prevRec.s) / (rec.s - prevRec.s), 0, 1) : 0.5;
              const exitPct = clamp(prevRec.posPct + (rec.posPct - prevRec.posPct) * frac, prevRec.posPct + 0.04, rec.posPct);
              const exitSmp = sampleArcTable(table, exitS);
              let exitAng = followTangent ? exitSmp.angleDeg : 0;
              if (spins) exitAng += (exitPct / 100) * 360 * speed;
              if (prevAngle !== null) exitAng = unwrapAngle(prevAngle, exitAng);
              emitPose(Math.max(prevRec.posPct + 0.02, exitPct - 0.04), exitSmp.x, exitSmp.y, exitAng, 1);
              emitPose(exitPct, exitSmp.x, exitSmp.y, exitAng, 0);
              prevAngle = null;
            } else if (prevVis && rec.wrappedJump) {
              pushKey(op, Math.min(100, prevRec.posPct + 0.04), 0, "Linear");
              prevAngle = null;
            }
            if (nextVis && !nextRec.wrappedJump) {
              const enterS = nextRec.s >= sMin && rec.s < sMin ? sMin : (rec.s > sMax ? sMax : sMin);
              const frac = Math.abs(nextRec.s - rec.s) > 0.001 ? clamp((enterS - rec.s) / (nextRec.s - rec.s), 0, 1) : 0.5;
              const enterPct = clamp(rec.posPct + (nextRec.posPct - rec.posPct) * frac, rec.posPct + 0.04, nextRec.posPct);
              const enterSmp = sampleArcTable(table, enterS);
              let enterAng = followTangent ? enterSmp.angleDeg : 0;
              if (spins) enterAng += (enterPct / 100) * 360 * speed;
              emitPose(Math.max(rec.posPct + 0.02, enterPct - 0.04), enterSmp.x, enterSmp.y, enterAng, 0);
              emitPose(enterPct, enterSmp.x, enterSmp.y, enterAng, 1);
              prevAngle = enterAng;
            }
            prevRec = rec;
            continue;
          }

          if (rec.wrappedJump) {
            if (prevRec && prevRec.vis) {
              pushKey(op, Math.min(100, prevRec.posPct + 0.04), 0, "Linear");
            }
            if (rec.posPct > 0.05) {
              emitPose(Math.max(0, rec.posPct - 0.04), rec.x, rec.y, ang, 0);
            }
            prevAngle = ang;
            emitPose(rec.posPct, rec.x, rec.y, prevAngle, 1);
          } else {
            prevAngle = prevAngle === null ? ang : unwrapAngle(prevAngle, ang);
            emitPose(rec.posPct, rec.x, rec.y, prevAngle, 1);
          }
          prevRec = rec;
        }

        if (tx.length === 0) continue;

        const key = `z${z}_${item.kind === "icon" ? "ic_" + item.iconType : "tx"}_${i}`;
        if (item.kind === "icon") {
          const icSz = Math.max(16, iconSize);
          const isCircle = iconStyle === "circleBadge";
          layers.push({
            key,
            type: "image",
            name: `Z${z}_${useCustomIcons ? "custom_ic" : item.iconType}_${i}`,
            ...(useCustomIcons
              ? { media: i % validMedia.length, box: { w: icSz, h: icSz, fit: isCircle ? "cover" : "contain", radius: isCircle ? Math.round(icSz / 2) : 0 } }
              : { src: getIconUri(item.iconType, iconColorFor(item.iconType, pal), icSz), box: { w: icSz, h: icSz, fit: "contain" } }),
            panX: 0,
            panY: 0,
            opacity: 100,
            freeStart: 0,
            trimStart: 0,
            trimEnd: duration,
            propertyKeyframes: { translateX: tx, translateY: ty, rotate: rot, opacity: op }
          });
        } else {
          layers.push({
            key,
            type: "text",
            name: `Z${z}_${item.text}_${i}`,
            textContent: item.text,
            textFontFamily: fontFamily,
            textFontWeight: 800,
            textFontSizeUnit: "px",
            textFontSize: fontSize,
            textColor: pal.text,
            textAlign: "center",
            textWidthUnit: "px",
            textWidthPx: Math.round(Math.max(fontSize * 1.9, fontSize * item.text.length * 1.05)),
            panX: 0,
            panY: 0,
            opacity: 100,
            freeStart: 0,
            trimStart: 0,
            trimEnd: duration,
            propertyKeyframes: { translateX: tx, translateY: ty, rotate: rot, opacity: op }
          });
        }
      }
    }

    return { duration, layers, warnings };
  }
};
