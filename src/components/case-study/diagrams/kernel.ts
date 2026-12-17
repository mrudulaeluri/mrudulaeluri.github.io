import type { HandSpec, Layout } from "../HandDiagram";

/**
 * Linux Kernel Modules: user-space test programs drive the block driver through ioctl, input
 * validation, per-open-file state and the bio builder to a block device opened once. Beside it,
 * the zombie reaper's producer threads walk the process list under RCU into a bounded buffer,
 * and consumer threads signal only safe parents. GitHub Actions boots a debug kernel under KVM
 * to run both test suites.
 */

const desktop: Layout = {
  label: 14,
  w: 1044,
  h: 500,
  top: 18,
  frame: { x: 192, y: 40, w: 846, h: 340 },
  frameLabels: [{ x: 1024, y: 372, lines: ["kernel space"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "tests", x: 20, y: 70, w: 160, h: 86, look: "strip", title: ["Test programs"], detail: ["drive each module", "check every result"] },
    { id: "ioctl", x: 205, y: 70, w: 160, h: 86, look: "strip", title: ["ioctl"], detail: ["64-bit offsets", "ENOTTY if unknown"] },
    { id: "validate", x: 390, y: 70, w: 160, h: 86, look: "key", title: ["Input validation"], detail: ["size, alignment,", "bounds → EINVAL"] },
    { id: "state", x: 575, y: 70, w: 150, h: 86, look: "strip", title: ["Per-file state"], detail: ["own offset", "own lock"] },
    { id: "bio", x: 750, y: 70, w: 130, h: 86, look: "strip", title: ["Bio builder"], detail: ["≤ 256 pages", "per bio"] },
    { id: "dev", x: 905, y: 70, w: 125, h: 86, look: "strip", title: ["Block device"], detail: ["opened once", "at load"] },
    { id: "producer", x: 205, y: 230, w: 200, h: 86, look: "key", title: ["Producer threads"], detail: ["RCU walk + task refs", "skip queued PIDs"] },
    { id: "buffer", x: 450, y: 230, w: 200, h: 86, look: "strip", title: ["Bounded buffer"], detail: ["shared, bounded", "waits check unload"] },
    { id: "consumer", x: 695, y: 230, w: 200, h: 86, look: "key", title: ["Consumer threads"], detail: ["safe parents only", "drop the reference"] },
    { id: "gha", node: "ci", x: 20, y: 410, w: 160, h: 70, look: "plain", title: ["GitHub Actions"] },
    { id: "ci", x: 205, y: 410, w: 420, h: 70, look: "dashed", title: ["Debug kernel under KVM", "KASAN · lockdep · kmemleak"] },
  ],
  wires: [
    { id: "tests-ioctl", d: "M 180 113 H 205", kind: "lane" },
    { id: "ioctl-validate", d: "M 365 113 H 390", kind: "lane" },
    { id: "validate-state", d: "M 550 113 H 575", kind: "lane" },
    { id: "state-bio", d: "M 725 113 H 750", kind: "lane" },
    { id: "bio-dev", d: "M 880 113 H 905", kind: "lane" },
    { id: "procs-producer", d: "M 305 196 V 230", kind: "ink" },
    { id: "producer-buffer", d: "M 405 273 H 450", kind: "lane" },
    { id: "buffer-consumer", d: "M 650 273 H 695", kind: "lane" },
    { id: "consumer-parent", d: "M 895 273 H 930", kind: "lane" },
    { id: "gha-ci", d: "M 180 445 H 205", kind: "ink" },
    { id: "ci-frame", d: "M 415 410 V 380", kind: "dashed" },
  ],
  labels: [
    { x: 20, y: 56, lines: ["user space"], mono: true, of: ["tests"] },
    { x: 317, y: 210, lines: ["process list, under RCU"], of: ["procs-producer"] },
    { x: 936, y: 268, lines: ["signal", "the parent"], lane: true, of: ["consumer-parent"] },
    { x: 427, y: 398, lines: ["boots, runs both test suites"], of: ["ci-frame"] },
  ],
};

const mobile: Layout = {
  label: 13,
  w: 350,
  h: 736,
  top: 2,
  frame: { x: 2, y: 96, w: 346, h: 548 },
  frameLabels: [{ x: 340, y: 638, lines: ["kernel space"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "tests", x: 14, y: 20, w: 326, h: 56, look: "plain", title: ["Test programs"] },
    { id: "ioctl", x: 14, y: 110, w: 156, h: 68, look: "plain", title: ["ioctl"] },
    { id: "validate", x: 184, y: 110, w: 156, h: 68, look: "key", title: ["Validation"], detail: ["→ EINVAL"] },
    { id: "state", x: 14, y: 200, w: 156, h: 68, look: "strip", title: ["Per-file state"], detail: ["offset + lock"] },
    { id: "bio", x: 184, y: 200, w: 156, h: 68, look: "strip", title: ["Bio builder"], detail: ["≤ 256 pages"] },
    { id: "dev", x: 184, y: 290, w: 156, h: 56, look: "plain", title: ["Block device"] },
    { id: "producer", x: 14, y: 380, w: 326, h: 68, look: "key", title: ["Producer threads"], detail: ["RCU walk + task refs"] },
    { id: "buffer", x: 14, y: 476, w: 326, h: 56, look: "plain", title: ["Bounded buffer"] },
    { id: "consumer", x: 14, y: 556, w: 326, h: 68, look: "key", title: ["Consumer threads"], detail: ["signal safe parents only"] },
    { id: "ci", x: 14, y: 664, w: 326, h: 56, look: "dashed", title: ["Debug kernel in CI"] },
  ],
  wires: [
    { id: "tests-ioctl", d: "M 92 76 V 110", kind: "lane" },
    { id: "ioctl-validate", d: "M 170 144 H 184", kind: "lane" },
    { id: "validate-state", d: "M 262 178 V 189 H 92 V 200", kind: "lane" },
    { id: "state-bio", d: "M 170 234 H 184", kind: "lane" },
    { id: "bio-dev", d: "M 262 268 V 290", kind: "lane" },
    { id: "procs-producer", d: "M 176 360 V 380", kind: "ink" },
    { id: "producer-buffer", d: "M 176 448 V 476", kind: "lane" },
    { id: "buffer-consumer", d: "M 176 532 V 556", kind: "lane" },
    { id: "ci-frame", d: "M 176 664 V 644", kind: "dashed" },
  ],
  labels: [{ x: 26, y: 370, lines: ["process list (RCU)"], of: ["procs-producer"] }],
};

const lights: Record<string, string[]> = {
  tests: ["tests", "ioctl", "tests-ioctl"],
  ioctl: ["ioctl", "tests", "validate", "tests-ioctl", "ioctl-validate"],
  validate: ["validate", "ioctl", "state", "ioctl-validate", "validate-state"],
  state: ["state", "validate", "bio", "validate-state", "state-bio"],
  bio: ["bio", "state", "dev", "state-bio", "bio-dev"],
  dev: ["dev", "bio", "bio-dev"],
  producer: ["producer", "buffer", "procs-producer", "producer-buffer"],
  buffer: ["buffer", "producer", "consumer", "producer-buffer", "buffer-consumer"],
  consumer: ["consumer", "buffer", "buffer-consumer", "consumer-parent"],
  ci: ["ci", "gha", "gha-ci", "ci-frame", "frame"],
  gha: ["ci", "gha", "gha-ci", "ci-frame", "frame"],
};

export const kernel: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. In user space, test programs drive the block driver through its ioctl interface. In kernel space, input validation rejects bad sizes, offsets and out-of-range requests, per-open-file state gives each caller its own offset and lock, and the bio builder fills each bio with up to 256 pages for a block device opened once at load. Beside it, the zombie reaper's producer threads walk the process list under RCU, holding a reference on each zombie, into a bounded buffer, and consumer threads signal only safe parents. GitHub Actions boots a KASAN, lockdep and kmemleak debug kernel under KVM to run both test suites. Hover or tap a component to see why it is there.",
};
