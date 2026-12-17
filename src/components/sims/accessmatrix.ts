import { label, rgba, roundRect, type Sim, type SimEnv } from "./types";

const ROLES = [
  { long: "Patient", short: "Pt" },
  { long: "Caregiver", short: "Cg" },
  { long: "Clinician", short: "Cl" },
  { long: "Admin", short: "Ad" },
  { long: "Signed out", short: "Out" },
];

interface Route {
  name: string;
  short: string;
  /** Allowed for Patient, Caregiver, Clinician, Admin, Signed out. */
  allow: [boolean, boolean, boolean, boolean, boolean];
}

const VITALS: Route = { name: "GET /api/vitals/:patientId", short: "vitals/:id", allow: [true, true, true, true, false] };

const ROUTES: Route[] = [
  { name: "GET /api/schedule", short: "schedule", allow: [true, true, true, true, false] },
  { name: "POST /api/patient-documents", short: "documents", allow: [true, false, true, true, false] },
  { name: "GET /api/admin/stats", short: "admin/stats", allow: [false, false, false, true, false] },
  { name: "POST /api/auth/login", short: "auth/login", allow: [true, true, true, true, true] },
  { name: "GET /api/care-plans/:patientId", short: "care-plans", allow: [true, true, true, true, false] },
  { name: "POST /api/consent", short: "consent", allow: [true, false, false, false, false] },
  { name: "GET /api/clinician/worklist", short: "worklist", allow: [false, false, true, false, false] },
  { name: "POST /api/messages/send", short: "messages", allow: [true, true, true, true, false] },
  { name: "GET /api/admin/users", short: "admin/users", allow: [false, false, false, true, false] },
  { name: "POST /api/auth/password-reset", short: "pw-reset", allow: [true, true, true, true, true] },
];

const TOTAL_ROUTES = 130;
const ROW_EVERY = 0.8;
const ROWS_BEFORE_IDOR = 5;
/** The IDOR story, in seconds from its start. */
const I = { travel: 1.1, refused: 1.2, second: 2.5, through: 3.5, end: 4.4 };

interface Row {
  route: Route;
  t0: number;
  idor: boolean;
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);

/**
 * Routes scroll through an access matrix and each cell lights as the route is tried as that
 * role. Every few routes, a caregiver who isn't linked to a patient asks for that patient's
 * vitals and is refused at the access check, then a linked, consented caregiver gets a 200.
 */
export function accessmatrix(): Sim {
  let t = 0;
  let rows: Row[] = [];
  let added = 0;
  let refused = 0;
  let next = 0;
  let sinceIdor = 0;
  /** Start of the IDOR story in progress, or null. */
  let idorAt: number | null = null;
  let ri = 0;

  const push = (route: Route, idor: boolean) => {
    rows = [...rows, { route, t0: t, idor }].slice(-12);
    added += 1;
  };

  return {
    reset() {
      t = 0;
      rows = [];
      added = 0;
      refused = 0;
      next = 0.2;
      sinceIdor = 0;
      idorAt = null;
      ri = 0;
    },
    step(dt) {
      const before = t;
      t += dt;
      if (idorAt !== null) {
        if (before - idorAt < I.refused && t - idorAt >= I.refused) refused += 1;
        if (t - idorAt >= I.end) {
          idorAt = null;
          next = t + 0.3;
        }
        return;
      }
      if (t >= next) {
        if (sinceIdor >= ROWS_BEFORE_IDOR) {
          sinceIdor = 0;
          idorAt = t;
          push(VITALS, true);
        } else {
          push(ROUTES[ri % ROUTES.length], false);
          ri += 1;
          sinceIdor += 1;
          next = t + ROW_EVERY;
        }
      }
    },
    draw(c, env: SimEnv) {
      const { pal } = env;
      const compact = env.h < 200;
      const family = env.mono.replace(/^\S+ \S+ /, "");
      const font = (size: number, weight = 600) => `${weight} ${size}px ${family}`;
      const pad = compact ? 6 : 12;
      const routeW = compact ? 70 : Math.min(230, env.w * 0.3);
      const colW = (env.w - pad * 2 - routeW) / ROLES.length;
      const headY = compact ? 12 : 40;
      const gridTop = headY + (compact ? 6 : 8);
      const rh = compact ? 16 : 20;
      const stripH = compact ? 34 : 46;
      const gridBottom = env.h - stripH - (compact ? 8 : 12);
      const checked = added === 0 ? 0 : ((added - 1) % TOTAL_ROUTES) + 1;

      // Counters.
      if (!compact) {
        label(c, env, "access matrix", pad, 13);
        label(c, env, `routes checked ${checked} / ${TOTAL_ROUTES} · cross-patient attempts refused ${refused}`, env.w - pad, 13, "right");
      }

      // Column heads.
      c.font = font(compact ? 8.5 : 10.5);
      c.textBaseline = "alphabetic";
      c.fillStyle = pal.muted;
      c.textAlign = "left";
      c.fillText(compact ? `${checked}/${TOTAL_ROUTES} · ✗${refused}` : "route", pad + 2, headY);
      ROLES.forEach((r, i) => {
        c.textAlign = "center";
        c.fillStyle = i === 1 && idorAt !== null ? env.lane : pal.text;
        c.fillText(compact ? r.short : r.long, pad + routeW + colW * (i + 0.5), headY);
      });

      // Rows, newest at the bottom, sliding up as each one arrives.
      c.save();
      c.beginPath();
      c.rect(0, gridTop, env.w, gridBottom - gridTop);
      c.clip();
      const newest = rows[rows.length - 1];
      const slide = newest ? (1 - ease((t - newest.t0) / 0.3)) * rh : 0;
      for (let k = 0; k < rows.length; k++) {
        const row = rows[rows.length - 1 - k];
        const y = gridBottom - (k + 1) * rh + slide;
        if (y + rh < gridTop) break;
        const age = t - row.t0;
        const fresh = k === 0;
        if (fresh) {
          roundRect(c, pad, y + 1, env.w - pad * 2, rh - 2, 4);
          c.fillStyle = row.idor ? rgba(env.lane, 0.1) : "rgba(255, 255, 255, 0.04)";
          c.fill();
        }
        c.font = font(compact ? 8.5 : 10.5, 500);
        c.textAlign = "left";
        c.fillStyle = fresh ? pal.text : pal.muted;
        let name = compact ? row.route.short : row.route.name;
        while (c.measureText(name).width > routeW - 8 && name.length > 3) name = `${name.slice(0, -2)}…`;
        c.fillText(name, pad + 4, y + rh / 2 + 3.5);

        ROLES.forEach((_, i) => {
          const cx = pad + routeW + colW * i;
          const cw = colW - (compact ? 4 : 8);
          const ch = rh - (compact ? 5 : 7);
          const x = cx + (colW - cw) / 2;
          const cy = y + (rh - ch) / 2;
          const lit = age >= 0.1 + i * 0.09;
          let fill = "rgba(255, 255, 255, 0.02)";
          let stroke = "rgba(255, 255, 255, 0.1)";
          let mark = "";
          let markColor: string = pal.muted;
          if (row.idor && i === 1 && idorAt !== null && row === newest) {
            // The caregiver cell waits for the access check.
            const at = t - idorAt;
            if (at >= I.through) {
              fill = rgba(pal.good, 0.28);
              stroke = pal.good;
              mark = "200";
              markColor = pal.good;
            } else if (at >= I.refused) {
              const flash = at < I.second ? 0.5 + 0.5 * Math.abs(Math.sin((at - I.refused) * 9)) : 0.35;
              fill = rgba(pal.bad, 0.18 + 0.2 * flash);
              stroke = pal.bad;
              mark = "403";
              markColor = pal.bad;
            } else {
              stroke = rgba(env.lane, 0.7);
              mark = "…";
            }
          } else if (lit) {
            const ok = row.route.allow[i];
            fill = ok ? rgba(pal.good, 0.22) : "rgba(255, 255, 255, 0.07)";
            stroke = ok ? rgba(pal.good, 0.75) : "rgba(255, 255, 255, 0.16)";
            mark = ok ? "✓" : "–";
            markColor = ok ? pal.good : pal.muted;
          }
          roundRect(c, x, cy, cw, ch, 3);
          c.fillStyle = fill;
          c.fill();
          c.strokeStyle = stroke;
          c.lineWidth = 1;
          c.stroke();
          if (mark) {
            c.font = font(compact ? 8 : 10, 700);
            c.textAlign = "center";
            c.fillStyle = markColor;
            c.fillText(mark, x + cw / 2, cy + ch / 2 + (compact ? 3 : 3.5));
          }
        });
      }
      c.restore();

      // The request path: caregiver, access check, API.
      const sy = env.h - stripH - (compact ? 2 : 4);
      roundRect(c, pad, sy, env.w - pad * 2, stripH, 8);
      c.fillStyle = "rgba(255, 255, 255, 0.03)";
      c.fill();
      c.strokeStyle = "rgba(255, 255, 255, 0.14)";
      c.lineWidth = 1;
      c.stroke();
      const mid = sy + stripH / 2;
      const boxH = compact ? 16 : 22;
      const gateW = compact ? 52 : 110;
      const apiW = compact ? 30 : 56;
      const gateX = env.w * (compact ? 0.56 : 0.6) - gateW / 2;
      const apiX = env.w - pad - 8 - apiW;
      const chipX = pad + 8;

      const at = idorAt !== null ? t - idorAt : -1;
      const second = at >= I.second;
      const who = !compact
        ? second
          ? "caregiver · linked, consented"
          : "caregiver · not linked"
        : second
          ? "linked"
          : "not linked";
      c.font = font(compact ? 8.5 : 10.5);
      const chipW = c.measureText(who).width + (compact ? 10 : 16);

      if (idorAt === null) {
        c.font = font(compact ? 8.5 : 10.5, 500);
        c.textAlign = "center";
        c.fillStyle = pal.muted;
        c.fillText(compact ? "every route × every role" : "every route, tested as every role and as the wrong patient", env.w / 2, mid + 3.5);
      } else {
        // Caller.
        roundRect(c, chipX, mid - boxH / 2, chipW, boxH, 5);
        c.fillStyle = rgba(second ? pal.good : pal.warn, 0.14);
        c.fill();
        c.strokeStyle = second ? pal.good : pal.warn;
        c.stroke();
        c.fillStyle = pal.text;
        c.textAlign = "left";
        c.fillText(who, chipX + (compact ? 5 : 8), mid + (compact ? 3 : 4));
      }

      // Gate and API are always drawn while a story runs.
      if (idorAt !== null) {
        const gateState = at >= I.refused && at < I.second ? "bad" : at >= I.through - 0.2 ? "good" : "idle";
        roundRect(c, gateX, mid - boxH / 2, gateW, boxH, 5);
        c.fillStyle = gateState === "bad" ? rgba(pal.bad, 0.2) : gateState === "good" ? rgba(pal.good, 0.16) : "rgba(255, 255, 255, 0.05)";
        c.fill();
        c.strokeStyle = gateState === "bad" ? pal.bad : gateState === "good" ? pal.good : "rgba(255, 255, 255, 0.35)";
        c.stroke();
        c.font = font(compact ? 8 : 10, 600);
        c.textAlign = "center";
        c.fillStyle = pal.text;
        c.fillText(compact ? "check" : "access check", gateX + gateW / 2, mid + (compact ? 3 : 3.5));

        roundRect(c, apiX, mid - boxH / 2, apiW, boxH, 5);
        c.fillStyle = at >= I.through ? rgba(pal.good, 0.16) : "rgba(255, 255, 255, 0.05)";
        c.fill();
        c.strokeStyle = at >= I.through ? pal.good : "rgba(255, 255, 255, 0.35)";
        c.stroke();
        c.fillStyle = pal.text;
        c.fillText("API", apiX + apiW / 2, mid + (compact ? 3 : 3.5));

        // The request itself.
        const req = compact ? "GET" : "GET /api/vitals/p-417";
        c.font = font(compact ? 7.5 : 9.5, 700);
        const rw = c.measureText(req).width + 10;
        const startX = chipX + chipW + 6;
        let px: number | null = null;
        if (at < I.refused) px = startX + (gateX - rw - 4 - startX) * ease(at / I.travel);
        else if (second && at < I.through) {
          const k = ease((at - I.second) / (I.through - I.second));
          px = startX + (apiX - rw - 4 - startX) * k;
        }
        if (px !== null) {
          roundRect(c, px, mid - 7, rw, 14, 4);
          c.fillStyle = "#0f1b33";
          c.fill();
          c.strokeStyle = env.lane;
          c.stroke();
          c.fillStyle = pal.text;
          c.textAlign = "left";
          c.fillText(req, px + 5, mid + 3.5);
        }

        // Outcome.
        c.font = font(compact ? 8.5 : 10.5, 700);
        if (at >= I.refused && at < I.second) {
          c.fillStyle = pal.bad;
          if (compact) {
            c.textAlign = "center";
            c.fillText("403", (startX + gateX) / 2, mid + 3.5);
          } else {
            c.textAlign = "left";
            c.fillText("403: not linked to this patient", gateX + gateW + 10, mid + 4);
          }
        } else if (at >= I.through) {
          c.fillStyle = pal.good;
          c.textAlign = "right";
          c.fillText(compact ? "200" : "200 OK", apiX - 8, mid + 4);
        }
      }
    },
  };
}
