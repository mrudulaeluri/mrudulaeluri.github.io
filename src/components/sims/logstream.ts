import { label, mulberry32, rgba, roundRect, type Sim } from "./types";

interface Line {
  text: string;
  anomaly: boolean;
  y: number;
}

const SERVICES = ["api", "auth", "orders", "cache", "db"];
const NORMAL = [
  "GET /v1/orders 200 12ms",
  "POST /v1/login 200 41ms",
  "GET /v1/items 200 8ms",
  "cache hit key=order:8812",
  "query ok 3ms rows=14",
  "PUT /v1/cart 204 17ms",
  "token refreshed uid=4421",
  "GET /health 200 1ms",
];
const ANOMALIES = [
  "connection pool exhausted (50/50)",
  "upstream timeout after 5001ms",
  "retry storm: 312 retries in 10s",
  "deadlock detected on orders_pk",
  "GET /v1/orders 503 5002ms",
];
const CAUSES = [
  "db pool exhausted -> runbook #12",
  "orders deadlock -> runbook #7",
  "retry storm from auth -> runbook #3",
];

/** A scrolling log stream with anomalies highlighted and a root-cause tag appearing. */
export function logstream(): Sim {
  let lines: Line[] = [];
  let rand = mulberry32(3);
  let acc = 0;
  let clock = 0;
  let burstIn = 3.2;
  let burstLeft = 0;
  let causeT = -1;
  let cause = CAUSES[0];
  const LH = 15;
  let seconds = 7471;

  const stamp = () => {
    const s = seconds % 60;
    const m = Math.floor(seconds / 60) % 60;
    const h = 2 + Math.floor(seconds / 3600);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const push = (anomaly: boolean, h: number) => {
    const svc = SERVICES[Math.floor(rand() * SERVICES.length)];
    const msg = anomaly ? ANOMALIES[Math.floor(rand() * ANOMALIES.length)] : NORMAL[Math.floor(rand() * NORMAL.length)];
    lines.push({ text: `${stamp()} ${svc.padEnd(6)} ${msg}`, anomaly, y: h + LH });
    seconds += 1 + Math.floor(rand() * 2);
    if (lines.length > 40) lines.shift();
  };

  return {
    reset(env) {
      lines = [];
      rand = mulberry32(3);
      acc = 0;
      clock = 0;
      burstIn = 3.2;
      burstLeft = 0;
      causeT = -1;
      seconds = 7471;
      const rows = Math.floor((env.h - 30) / LH);
      for (let i = 0; i < rows; i++) {
        push(false, env.h);
        lines[lines.length - 1].y = 18 + i * LH;
      }
    },
    step(dt, env) {
      acc += dt;
      clock += dt;
      burstIn -= dt;
      if (causeT >= 0) causeT += dt;
      if (causeT > 3.2) causeT = -1;
      if (burstIn < 0 && burstLeft === 0) {
        burstLeft = 3;
        burstIn = 6 + rand() * 2;
        cause = CAUSES[Math.floor(rand() * CAUSES.length)];
      }
      const interval = burstLeft > 0 ? 0.22 : 0.16;
      while (acc > interval) {
        acc -= interval;
        if (burstLeft > 0) {
          push(true, env.h);
          burstLeft -= 1;
          if (burstLeft === 0) causeT = 0;
        } else {
          push(false, env.h);
        }
        for (const l of lines) l.y -= LH;
      }
      for (const l of lines) l.y -= dt * (LH / interval) * 0.0;
    },
    draw(c, env) {
      const { pal, w, h } = env;
      c.save();
      c.beginPath();
      c.rect(0, 0, w, h - 22);
      c.clip();
      c.font = env.monoSmall;
      c.textAlign = "left";
      c.textBaseline = "middle";
      for (const l of lines) {
        if (l.y < -LH || l.y > h) continue;
        const flagged = l.anomaly;
        if (flagged) {
          c.fillStyle = rgba(pal.bad === "#fb7185" ? "#fb7185" : "#be123c", 0.14);
          roundRect(c, 6, l.y - LH / 2 + 1, w - 12, LH - 2, 3);
          c.fill();
        }
        c.fillStyle = flagged ? pal.bad : pal.muted;
        c.fillText(l.text, 12, l.y);
      }
      c.restore();
      if (causeT >= 0) {
        const t = Math.min(1, causeT / 0.3);
        const e = 1 - Math.pow(1 - t, 3);
        const text = `root cause: ${cause}`;
        c.font = env.mono;
        const tw = c.measureText(text).width + 20;
        const x = w - 10 - tw * e;
        const y = h - 42;
        roundRect(c, x, y, tw, 22, 11);
        c.fillStyle = pal.glow ? rgba(env.lane, 0.22) : rgba(env.lane, 0.14);
        c.fill();
        c.strokeStyle = env.lane;
        c.lineWidth = 1;
        c.stroke();
        c.fillStyle = pal.text;
        c.textAlign = "left";
        c.textBaseline = "middle";
        c.fillText(text, x + 10, y + 11);
      }
      c.fillStyle = pal.glow ? pal.bg : pal.bg;
      c.fillRect(0, h - 22, w, 22);
      label(c, env, "kafka -> anomaly detector -> pgvector RAG", 12, h - 8);
      label(c, env, "50K lines/min", w - 12, h - 8, "right");
    },
  };
}
