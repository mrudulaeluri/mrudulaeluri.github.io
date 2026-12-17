import { label, mulberry32, rgba, roundRect, type Sim, type SimEnv } from "./types";

type Kind = "clean" | "fixed" | "dup" | "bad" | "late";

interface Row {
  t0: number;
  kind: Kind;
  lane: number;
}

const TAGS: Record<Kind, string> = { clean: "", fixed: "null → fixed", dup: "duplicate", bad: "bad date", late: "late +5d" };

/** Seconds into each loop. */
const T = { rowsEnd: 5.4, rules: 5.6, late: 5.2, scd: 6.6, race: 8.2, raceEnd: 11.4, out: 13.2, end: 13.8 };
/** Seconds a row takes to reach PySpark, be checked there, and move on. */
const TO_SPARK = 0.5;
const CHECK = 0.45;
const ONWARD = 0.6;

const WAREHOUSES = [
  { name: "ClickHouse", s: 0.21, why: "columnar, ordered by date" },
  { name: "Redshift", s: 0.9, why: "dist + sort keys" },
  { name: "Snowflake", s: 1.1, why: "clustered micro-partitions" },
  { name: "DuckDB", s: 1.6, why: "local, single node" },
];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);

/**
 * Parquet files land in S3 and rows stream into PySpark, where clean rows pass, fixable rows are
 * repaired and duplicates and impossible dates drop into quarantine. dbt assembles the star,
 * a late booking lands on its past date and a hotel's rating change adds a new dimension
 * version. Then one report query races across four warehouses.
 */
export function pipelinerun(): Sim {
  let t = 0;
  let rand = mulberry32(31);
  let rows: Row[] = [];
  let spawn = 0;

  const pick = (): Kind => {
    const r = rand();
    if (r < 0.9) return "clean";
    if (r < 0.97) return "fixed";
    if (r < 0.985) return "dup";
    return "bad";
  };

  return {
    reset() {
      t = 0;
      rand = mulberry32(31);
      rows = [];
      spawn = 0;
    },
    step(dt) {
      t += dt;
      if (t >= T.end) {
        t = 0;
        rows = [];
        spawn = 0;
      }
      spawn += dt;
      while (spawn > 0.05) {
        spawn -= 0.05;
        if (t > 0.3 && t < T.rowsEnd) rows.push({ t0: t, kind: pick(), lane: Math.floor(rand() * 5) });
      }
      // One late booking, so it can be followed to its past date.
      if (t >= 3.6 && !rows.some((r) => r.kind === "late")) rows.push({ t0: t, kind: "late", lane: 2 });
    },
    draw(c, env: SimEnv) {
      const { pal } = env;
      const compact = env.h < 200;
      const family = env.mono.replace(/^\S+ \S+ /, "");
      const font = (size: number, weight = 600) => `${weight} ${size}px ${family}`;
      const pad = compact ? 6 : 12;
      const fade = t > T.out ? 1 - clamp((t - T.out) / (T.end - T.out)) : clamp(t / 0.3);
      c.textBaseline = "alphabetic";
      if (!compact) label(c, env, "pipeline run", pad, 13);

      const top = compact ? 14 : 40;
      const bottom = env.h - (compact ? 16 : 32);
      const mid = (top + bottom) / 2;
      // Columns: S3, PySpark (with quarantine), dbt star, warehouse race.
      const s3x = pad;
      const s3w = compact ? env.w * 0.12 : env.w * 0.09;
      const spx = s3x + s3w + (compact ? 10 : 26);
      const spw = compact ? env.w * 0.2 : env.w * 0.16;
      const qH = compact ? 20 : 34;
      const spTop = top;
      const spBot = bottom - qH - (compact ? 6 : 10);
      const dbx = spx + spw + (compact ? 10 : 26);
      const dbw = compact ? env.w - pad - dbx : env.w * 0.3;
      const rx = dbx + dbw + 26;
      const rw = env.w - pad - rx;
      const inRace = !compact && t >= T.race;

      c.globalAlpha = fade;
      const heading = (text: string, x: number) => {
        c.font = font(compact ? 7.5 : 10, 600);
        c.textAlign = "left";
        c.fillStyle = pal.muted;
        c.fillText(text, x, top - (compact ? 4 : 8));
      };

      // S3: date-partitioned Parquet files.
      heading(compact ? "S3" : "S3 · Parquet", s3x);
      const files = Math.min(5, Math.floor(t / 0.9) + 1);
      for (let i = 0; i < 5; i++) {
        const fh = compact ? 14 : 22;
        const y = top + i * (fh + (compact ? 4 : 8));
        if (y + fh > bottom) break;
        const on = i < files;
        roundRect(c, s3x, y, s3w, fh, 3);
        c.fillStyle = on ? rgba(env.lane, 0.16) : "rgba(255, 255, 255, 0.03)";
        c.fill();
        c.strokeStyle = on ? rgba(env.lane, 0.6) : "rgba(255, 255, 255, 0.15)";
        c.lineWidth = 1;
        c.stroke();
        if (!compact) {
          c.font = font(9, 600);
          c.fillStyle = on ? pal.text : pal.muted;
          c.textAlign = "left";
          c.fillText(`d=07-0${i + 1}`, s3x + 6, y + fh / 2 + 3);
        }
      }

      // PySpark and its quarantine.
      heading("PySpark", spx);
      roundRect(c, spx, spTop, spw, spBot - spTop, 6);
      c.fillStyle = "rgba(255, 255, 255, 0.04)";
      c.fill();
      c.strokeStyle = rgba(env.lane, 0.7);
      c.stroke();
      const qy = spBot + (compact ? 6 : 10);
      roundRect(c, spx, qy, spw, qH, 6);
      c.fillStyle = rgba(pal.bad, 0.1);
      c.fill();
      c.strokeStyle = rgba(pal.bad, 0.6);
      c.setLineDash([3, 3]);
      c.stroke();
      c.setLineDash([]);
      const seen = rows.filter((r) => t - r.t0 > TO_SPARK + CHECK);
      const quarantined = seen.filter((r) => r.kind === "dup" || r.kind === "bad").length;
      c.font = font(compact ? 7.5 : 9.5, 700);
      c.textAlign = "left";
      c.fillStyle = pal.bad;
      c.fillText(`quarantine ${quarantined}`, spx + 6, qy + qH / 2 + 3);

      // The star schema.
      heading(compact ? "dbt star" : "dbt · staging → intermediate → mart", dbx);
      const cx = dbx + dbw / 2;
      const cy = mid - (compact ? 0 : 6);
      const fw = compact ? 54 : 92;
      const fh2 = compact ? 18 : 28;
      const built = clamp((t - 1.2) / 3);
      const dims = [
        { name: "guest", dx: -1, dy: -1 },
        { name: "hotel", dx: 1, dy: -1 },
        { name: "date", dx: -1, dy: 1 },
        { name: "channel", dx: 1, dy: 1 },
      ];
      const dw = compact ? 44 : 72;
      const dh = compact ? 15 : 22;
      const ox = compact ? dbw * 0.3 : dbw * 0.32;
      const oy = compact ? (bottom - top) * 0.3 : (bottom - top) * 0.3;
      const dimAt = (d: (typeof dims)[number]) => ({ x: cx + d.dx * ox - dw / 2, y: cy + d.dy * oy - dh / 2 });
      dims.forEach((d, i) => {
        const a = clamp(built * 4 - i);
        if (a <= 0) return;
        const p = dimAt(d);
        c.globalAlpha = fade * a;
        c.strokeStyle = "rgba(255, 255, 255, 0.3)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(p.x + dw / 2, p.y + dh / 2);
        c.stroke();
        roundRect(c, p.x, p.y, dw, dh, 4);
        c.fillStyle = "rgba(255, 255, 255, 0.06)";
        c.fill();
        c.strokeStyle = "rgba(255, 255, 255, 0.4)";
        c.stroke();
        c.font = font(compact ? 7.5 : 9.5, 600);
        c.textAlign = "center";
        c.fillStyle = pal.text;
        c.fillText(compact ? d.name : `dim_${d.name}`, p.x + dw / 2, p.y + dh / 2 + 3);
      });
      c.globalAlpha = fade;
      roundRect(c, cx - fw / 2, cy - fh2 / 2, fw, fh2, 5);
      c.fillStyle = rgba(env.lane, 0.2 + 0.2 * built);
      c.fill();
      c.strokeStyle = env.lane;
      c.lineWidth = 1.3;
      c.stroke();
      c.font = font(compact ? 8 : 10, 700);
      c.textAlign = "center";
      c.fillStyle = pal.text;
      c.fillText(compact ? "fact" : "fct_bookings", cx, cy + 4);

      // A hotel's rating changes: a new version, the old one kept with an end date.
      if (!compact && t >= T.scd) {
        const p = dimAt(dims[1]);
        const a = clamp((t - T.scd) / 0.4);
        c.globalAlpha = fade * a;
        c.font = font(8.5, 600);
        c.textAlign = "left";
        c.fillStyle = pal.muted;
        c.fillText("v1 ★4.1 · until 07-03", p.x - 20, p.y - 16);
        c.fillStyle = pal.good;
        c.fillText("v2 ★4.5 · current", p.x - 20, p.y - 5);
        c.globalAlpha = fade;
      }

      // Rows on the move.
      for (const r of rows) {
        const age = t - r.t0;
        const ly = spTop + 10 + r.lane * ((spBot - spTop - 20) / 4);
        let x: number;
        let y = ly;
        let color: string = pal.good;
        let alpha = 1;
        if (age < TO_SPARK) {
          x = s3x + s3w + (spx + 8 - s3x - s3w) * (age / TO_SPARK);
          color = pal.muted;
        } else if (age < TO_SPARK + CHECK) {
          x = spx + 8 + (spw - 16) * ((age - TO_SPARK) / CHECK);
          color = r.kind === "clean" ? pal.good : r.kind === "late" ? pal.warn : pal.bad;
          if (!compact && r.kind !== "clean" && age > TO_SPARK + 0.1) {
            c.font = font(8.5, 700);
            c.textAlign = "left";
            c.fillStyle = r.kind === "fixed" ? pal.warn : r.kind === "late" ? pal.warn : pal.bad;
            c.fillText(TAGS[r.kind], x + 6, y - 4);
          }
        } else if (r.kind === "dup" || r.kind === "bad") {
          const k = clamp((age - TO_SPARK - CHECK) / 0.4);
          x = spx + spw - 12;
          y = ly + (qy + qH / 2 - ly) * ease(k);
          color = pal.bad;
          alpha = 1 - clamp((age - TO_SPARK - CHECK - 0.4) / 0.3);
        } else {
          const k = clamp((age - TO_SPARK - CHECK) / ONWARD);
          if (k >= 1) continue;
          // Clean and repaired rows go to the fact table; the late one goes to its past date.
          const target =
            r.kind === "late" ? { x: dimAt(dims[2]).x + dw / 2, y: dimAt(dims[2]).y + dh / 2 } : { x: cx - fw / 2, y: cy };
          x = spx + spw + (target.x - spx - spw) * ease(k);
          y = ly + (target.y - ly) * ease(k);
          color = r.kind === "late" ? pal.warn : pal.good;
        }
        if (alpha <= 0) continue;
        c.globalAlpha = fade * alpha;
        c.beginPath();
        c.arc(x, y, r.kind === "late" ? 4 : compact ? 2 : 2.6, 0, Math.PI * 2);
        c.fillStyle = color;
        c.fill();
      }
      c.globalAlpha = fade;
      if (!compact && t >= T.late + 0.9 && t < T.race + 1) {
        const p = dimAt(dims[2]);
        c.font = font(8.5, 600);
        c.textAlign = "left";
        c.fillStyle = pal.warn;
        c.fillText("late booking → lands on 07-01", p.x - 20, p.y + dh + 12);
      }

      // The same query on four warehouses.
      if (!compact) {
        c.font = font(10, 600);
        c.textAlign = "left";
        c.fillStyle = pal.muted;
        c.fillText(inRace ? "same report query · warm median" : "warehouses · same marts", rx, top - 8);
        const rowH = (bottom - top) / WAREHOUSES.length;
        const max = 1.6;
        WAREHOUSES.forEach((wh, i) => {
          const y = top + i * rowH;
          c.font = font(10, 700);
          c.fillStyle = pal.text;
          c.textAlign = "left";
          c.fillText(wh.name, rx, y + 12);
          const by = y + 18;
          const bw = rw;
          roundRect(c, rx, by, bw, 7, 3);
          c.fillStyle = "rgba(255, 255, 255, 0.07)";
          c.fill();
          if (inRace) {
            const k = clamp((t - T.race) / ((T.raceEnd - T.race) * (wh.s / max)));
            roundRect(c, rx, by, Math.max(6, bw * (wh.s / max) * k), 7, 3);
            c.fillStyle = i === 0 ? pal.good : env.lane;
            c.fill();
            c.font = font(9, 600);
            c.textAlign = "right";
            c.fillStyle = k >= 1 ? pal.text : pal.muted;
            c.fillText(k >= 1 ? `${wh.s} s` : "…", rx + bw, y + 12);
            if (k >= 1) {
              c.textAlign = "left";
              c.fillStyle = pal.muted;
              c.fillText(wh.why, rx, by + 18);
            }
          }
        });
      }

      // Counters.
      const loaded = (12.4 * clamp(t / T.rowsEnd)).toFixed(1);
      const pct = seen.length ? ((quarantined / seen.length) * 100).toFixed(1) : "0.0";
      const rules = Math.round(46 * clamp((t - T.rules) / 2));
      const sy = env.h - (compact ? 4 : 10);
      c.font = font(compact ? 7.5 : 10, 600);
      c.textAlign = "left";
      const parts: [string, string][] = [
        [`rows loaded ${loaded}M`, pal.text],
        [`quarantined ${pct}%`, pal.bad],
        [`rules ${rules}/46`, rules === 46 ? pal.good : pal.muted],
      ];
      let x = pad;
      for (const [text, col] of parts) {
        c.fillStyle = col;
        c.fillText(text, x, sy);
        x += c.measureText(text).width + (compact ? 10 : 18);
      }
      c.globalAlpha = 1;
    },
  };
}
