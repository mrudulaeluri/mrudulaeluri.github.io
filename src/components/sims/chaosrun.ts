import { label, mulberry32, rgba, roundRect, type Sim, type SimEnv } from "./types";

const SERVICES = ["Orders", "Inventory", "Payment", "Shipping"];
const PAY = 2;

/** Seconds into each loop. */
const T = {
  kill: 3.0,
  compensate: 4.0,
  alert: 5.6,
  restart: 6.5,
  recovered: 8.5,
  cause: 7.2,
  reconcile: 10.5,
  out: 13.0,
  end: 13.8,
};
/** Seconds an order takes from Orders to Shipping. */
const TRIP = 2.4;
const SPAWN = 0.28;

interface Dot {
  t0: number;
  /** Stalled at Payment since this time. */
  stalledAt?: number;
  /** Rolling back since this time. */
  backAt?: number;
  /** Where it stood when it started rolling back, as 0..1 along the bar. */
  backFrom?: number;
}

interface Line {
  text: string;
  level: "info" | "warn" | "error";
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);

const NORMAL = [
  (id: string) => `INFO  order-svc saga ${id} completed`,
  (id: string) => `INFO  inventory-svc reserved ${id}`,
  (id: string) => `INFO  payment-svc charged ${id}`,
  (id: string) => `INFO  shipping-svc created ${id}`,
];
const FAILING = [
  () => "ERROR order-svc payment call refused",
  (id: string) => `WARN  inventory-svc releasing ${id}`,
  () => "ERROR order-svc saga step timeout",
  (id: string) => `WARN  payment-svc refund ${id}`,
];

/**
 * Orders flow from the Orders service through Kafka to Inventory, Payment and Shipping. The
 * chaos tool kills Payment: orders stall, the saga rolls the stuck ones back, Payment restarts
 * and throughput recovers. Beside it, the log system scores the stream, fires an alert and
 * explains the cause, and a reconciliation check closes the loop.
 */
export function chaosrun(): Sim {
  let t = 0;
  let dots: Dot[] = [];
  let spawn = 0;
  let spark: number[] = [];
  let sparkAcc = 0;
  let logs: Line[] = [];
  let logAcc = 0;
  let rand = mulberry32(7);
  let compensated = 0;

  const down = () => t >= T.kill && t < T.restart;
  const id = () => Math.floor(rand() * 0xffff).toString(16).padStart(4, "0");

  return {
    reset() {
      t = 0;
      dots = [];
      spawn = 0;
      spark = Array.from({ length: 60 }, () => 0.92 + rand() * 0.08);
      sparkAcc = 0;
      logs = [];
      logAcc = 0;
      rand = mulberry32(7);
      compensated = 0;
    },
    step(dt) {
      t += dt;
      if (t >= T.end) {
        t = 0;
        dots = [];
        compensated = 0;
      }
      // New orders, fewer while Payment is down.
      spawn += dt;
      const every = down() ? SPAWN * 2.2 : SPAWN;
      while (spawn > every) {
        spawn -= every;
        if (t < T.out) dots.push({ t0: t });
      }
      // Orders that reach a dead Payment stall there; the saga rolls them back.
      for (const d of dots) {
        const k = (t - d.t0) / TRIP;
        if (down() && d.stalledAt === undefined && d.backAt === undefined && k >= 0.62 && k < 0.7) d.stalledAt = t;
        if (d.stalledAt !== undefined && d.backAt === undefined && t >= T.compensate) {
          d.backAt = t + rand() * 0.6;
          d.backFrom = 0.66;
          compensated += 1;
        }
      }
      dots = dots.filter((d) => {
        if (d.backAt !== undefined) return t - d.backAt < 1.3;
        if (d.stalledAt !== undefined) return true;
        return t - d.t0 < TRIP;
      });
      // Throughput samples.
      sparkAcc += dt;
      while (sparkAcc > 0.12) {
        sparkAcc -= 0.12;
        let target = 0.95;
        if (down()) target = 0.32;
        else if (t >= T.restart && t < T.recovered) target = 0.32 + 0.63 * ease((t - T.restart) / (T.recovered - T.restart));
        spark = [...spark.slice(1), Math.max(0.05, target + (rand() - 0.5) * 0.08)];
      }
      // Log lines.
      logAcc += dt;
      const failing = t >= T.kill && t < T.recovered;
      const logEvery = failing ? 0.22 : 0.45;
      while (logAcc > logEvery) {
        logAcc -= logEvery;
        const pool = failing ? FAILING : NORMAL;
        const text = pool[Math.floor(rand() * pool.length)](id());
        const level: Line["level"] = text.startsWith("ERROR") ? "error" : text.startsWith("WARN") ? "warn" : "info";
        logs = [...logs, { text, level }].slice(-12);
      }
    },
    draw(c, env: SimEnv) {
      const { pal } = env;
      const compact = env.h < 200;
      const family = env.mono.replace(/^\S+ \S+ /, "");
      const font = (size: number, weight = 600) => `${weight} ${size}px ${family}`;
      const pad = compact ? 6 : 12;
      const fade = t > T.out ? 1 - clamp((t - T.out) / (T.end - T.out)) : 1;
      const leftW = compact ? env.w - pad * 2 : env.w * 0.56;
      const lx = pad;
      c.textBaseline = "alphabetic";

      if (!compact) label(c, env, "chaos run", pad, 13);

      // Throughput sparkline.
      const sy = compact ? 4 : 24;
      const sh = compact ? 12 : 22;
      const sx = compact ? lx + 60 : lx + 92;
      const sw = (compact ? leftW : leftW - 10) - (sx - lx);
      c.font = font(compact ? 7.5 : 9.5, 600);
      c.textAlign = "left";
      c.fillStyle = pal.muted;
      c.fillText("orders / s", lx, sy + sh / 2 + 3);
      c.beginPath();
      spark.forEach((v, i) => {
        const x = sx + (sw * i) / (spark.length - 1);
        const y = sy + sh - v * sh;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      });
      c.strokeStyle = down() ? pal.bad : env.lane;
      c.lineWidth = 1.5;
      c.stroke();

      // Services above the Kafka bar.
      const boxY = compact ? 22 : 56;
      const boxH = compact ? 18 : 40;
      const barY = compact ? 52 : 118;
      const gap = compact ? 5 : 10;
      const bw = (leftW - gap * 3) / 4;
      const cx = SERVICES.map((_, i) => lx + i * (bw + gap) + bw / 2);
      SERVICES.forEach((name, i) => {
        const x = lx + i * (bw + gap);
        const dead = i === PAY && down();
        const back = i === PAY && t >= T.restart && t < T.restart + 1.2;
        roundRect(c, x, boxY, bw, boxH, 6);
        c.fillStyle = dead ? rgba(pal.bad, 0.22) : back ? rgba(pal.good, 0.16) : "rgba(255, 255, 255, 0.05)";
        c.fill();
        c.strokeStyle = dead ? pal.bad : back ? pal.good : "rgba(255, 255, 255, 0.3)";
        c.lineWidth = dead ? 1.6 : 1.1;
        if (dead) c.setLineDash([4, 3]);
        c.stroke();
        c.setLineDash([]);
        c.font = font(compact ? 8 : 10.5, 700);
        c.textAlign = "center";
        c.fillStyle = dead ? pal.bad : pal.text;
        let n = name;
        while (c.measureText(n).width > bw - 6 && n.length > 3) n = n.slice(0, -1);
        c.fillText(n, cx[i], boxY + (compact ? boxH / 2 + 3 : 17));
        if (!compact) {
          c.font = font(8.5, 600);
          c.fillStyle = dead ? pal.bad : back ? pal.good : pal.muted;
          c.fillText(dead ? "killed" : back ? "restarted" : "up", cx[i], boxY + boxH - 7);
        }
        // Stub down to Kafka.
        c.strokeStyle = "rgba(255, 255, 255, 0.25)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(cx[i], boxY + boxH);
        c.lineTo(cx[i], barY - 4);
        c.stroke();
      });

      // Kafka.
      roundRect(c, lx, barY - 4, leftW, 8, 4);
      c.fillStyle = "rgba(255, 255, 255, 0.08)";
      c.fill();
      if (!compact) {
        c.font = font(8.5, 600);
        c.textAlign = "right";
        c.fillStyle = pal.muted;
        c.fillText("Kafka · outbox · idempotent consumers", lx + leftW, barY + 16);
      }

      // Orders on the move.
      const along = (k: number) => cx[0] + (cx[3] - cx[0]) * k;
      let stallIndex = 0;
      for (const d of dots) {
        let x: number;
        let color = env.lane;
        let y = barY;
        if (d.backAt !== undefined) {
          if (t < d.backAt) {
            x = along(0.66) - stallIndex * 5;
            stallIndex += 1;
            color = pal.warn;
          } else {
            const k = d.backFrom! * (1 - ease((t - d.backAt) / 1.2));
            x = along(k);
            color = pal.warn;
          }
        } else if (d.stalledAt !== undefined) {
          x = along(0.66) - stallIndex * 5;
          stallIndex += 1;
          color = pal.bad;
        } else {
          const k = (t - d.t0) / TRIP;
          x = along(k);
          // A small hop into each service it passes.
          const near = [1, 2, 3].map((i) => Math.abs(x - cx[i]));
          if (Math.min(...near) < 6) y = barY - 3;
        }
        c.globalAlpha = fade;
        c.beginPath();
        c.arc(x, y, compact ? 2.4 : 3.2, 0, Math.PI * 2);
        c.fillStyle = color;
        c.fill();
        c.globalAlpha = 1;
      }

      // Saga status lines under the bar.
      const st = barY + (compact ? 14 : 34);
      const lh = compact ? 11 : 15;
      c.font = font(compact ? 8 : 10.5, 600);
      c.textAlign = "left";
      const status: [string, string][] = [];
      status.push(["saga: reserve → charge → ship", pal.muted]);
      if (t >= T.compensate) status.push([`compensated ${compensated}: stock released, charges refunded`, pal.warn]);
      if (t >= T.recovered) status.push(["recovered in 18 s", pal.good]);
      if (t >= T.reconcile) status.push([compact ? "✓ reconciled: 0 lost, 0 duplicated" : "✓ orders = payments = inventory changes, 0 lost, 0 duplicated", pal.good]);
      const statusShown = compact ? status.slice(-1) : status;
      statusShown.forEach(([s, col], i) => {
        c.globalAlpha = fade;
        c.fillStyle = col;
        let text = s;
        while (c.measureText(text).width > leftW && text.length > 4) text = `${text.slice(0, -2)}…`;
        c.fillText(text, lx, st + i * lh);
      });
      c.globalAlpha = 1;

      // Log intelligence panel.
      const px = compact ? pad : lx + leftW + 14;
      const py = compact ? st + 8 : 24;
      const pw = compact ? env.w - pad * 2 : env.w - pad - px;
      const ph = env.h - py - (compact ? 4 : 6);
      roundRect(c, px, py, pw, ph, 8);
      c.fillStyle = "rgba(255, 255, 255, 0.03)";
      c.fill();
      c.strokeStyle = t >= T.alert && t < T.recovered + 2 ? rgba(pal.bad, 0.7) : "rgba(255, 255, 255, 0.16)";
      c.lineWidth = 1;
      c.stroke();

      const inner = px + 8;
      const innerW = pw - 16;
      let y = py + (compact ? 11 : 15);
      c.font = font(compact ? 8 : 10, 700);
      c.fillStyle = env.lane;
      c.fillText("log intelligence", inner, y);
      // Anomaly score.
      const score = t < T.kill ? 0.12 : t < T.recovered ? 0.12 + 0.8 * ease((t - T.kill) / (T.alert - T.kill)) : 0.92 - 0.8 * ease((t - T.recovered) / 1.5);
      y += compact ? 11 : 15;
      const barX = inner + (compact ? 48 : 58);
      const barW = innerW - (barX - inner);
      c.font = font(compact ? 7.5 : 9, 600);
      c.fillStyle = pal.muted;
      c.textAlign = "left";
      c.fillText("anomaly", inner, y);
      roundRect(c, barX, y - 7, barW, 6, 3);
      c.fillStyle = "rgba(255, 255, 255, 0.08)";
      c.fill();
      roundRect(c, barX, y - 7, Math.max(6, barW * score), 6, 3);
      c.fillStyle = score > 0.6 ? pal.bad : score > 0.35 ? pal.warn : pal.good;
      c.fill();
      c.textAlign = "left";
      y += compact ? 4 : 8;

      // Streaming logs, or the alert and its explanation once it fires.
      const room = py + ph - y - 4;
      const ll = compact ? 9.5 : 12;
      const alertOn = t >= T.alert;
      const causeOn = t >= T.cause;
      const alertLines = alertOn ? (causeOn ? (compact ? 3 : 5) : compact ? 1 : 2) : 0;
      const logRows = Math.max(0, Math.floor(room / ll) - alertLines - (alertOn ? 1 : 0));
      c.font = font(compact ? 7.5 : 9, 500);
      logs.slice(-logRows).forEach((l, i) => {
        c.fillStyle = l.level === "error" ? pal.bad : l.level === "warn" ? pal.warn : pal.muted;
        let text = l.text;
        while (c.measureText(text).width > innerW && text.length > 4) text = text.slice(0, -1);
        c.fillText(text, inner, y + ll + i * ll);
      });
      if (alertOn) {
        let ay = y + ll * (logRows + 1) + 2;
        c.globalAlpha = fade * clamp((t - T.alert) / 0.3);
        const alert = compact ? "Incident: payment crash, 41 s" : "Incident: payment-service crash, 41 s after injection";
        c.font = font(compact ? 8 : 9.5, 700);
        c.fillStyle = pal.bad;
        c.fillText(alert, inner, ay);
        if (causeOn) {
          ay += ll + 1;
          c.globalAlpha = fade * clamp((t - T.cause) / 0.3);
          c.font = font(compact ? 7.5 : 9, 500);
          c.fillStyle = pal.text;
          const why = compact
            ? ["Cause: payment-service killed;", "sagas compensated"]
            : ["Cause: payment-service stopped; order sagas", "timed out at charge and were compensated."];
          why.forEach((w, i) => c.fillText(w, inner, ay + i * ll));
          ay += why.length * ll + 2;
          if (!compact) {
            // Links to the traces and a similar past incident.
            let x = inner;
            for (const chip of ["trace 7f3a…", "similar: INC-0412"]) {
              c.font = font(8.5, 700);
              const w = c.measureText(chip).width + 10;
              roundRect(c, x, ay - 9, w, 13, 3);
              c.fillStyle = rgba(env.lane, 0.16);
              c.fill();
              c.strokeStyle = rgba(env.lane, 0.6);
              c.stroke();
              c.fillStyle = env.lane;
              c.fillText(chip, x + 5, ay + 1);
              x += w + 6;
            }
          }
        }
        c.globalAlpha = 1;
      }
    },
  };
}
