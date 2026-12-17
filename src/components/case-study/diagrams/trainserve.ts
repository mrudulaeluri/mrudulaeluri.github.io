import type { HandSpec, Layout } from "../HandDiagram";

/**
 * Train-and-Serve LLM: on ASU Sol, FineWeb-Edu shards feed distributed training across A100s,
 * tracked in MLflow and profiled, producing GPT-style checkpoints; a LoRA fine-tune adapts
 * Llama 3.2 1B to text-to-SQL. Both models load into the FastAPI inference server, where a
 * Redis queue feeds the batching scheduler and the GPU with its KV cache streams tokens out.
 * Queue depth drives Kubernetes autoscaling, Prometheus and Grafana watch serving, and a k6
 * harness loads both this server and vLLM.
 */

const desktop: Layout = {
  label: 14,
  w: 1044,
  h: 600,
  top: 18,
  frame: { x: 8, y: 20, w: 1028, h: 282 },
  frameLabels: [{ x: 24, y: 292, lines: ["ASU Sol · Slurm · NVIDIA A100s"], mono: true, of: ["frame"] }],
  boxes: [
    { id: "data", x: 24, y: 56, w: 190, h: 86, look: "strip", title: ["Data pipeline"], detail: ["FineWeb-Edu shards", "overlap-checked splits"] },
    { id: "ddp", x: 250, y: 56, w: 210, h: 86, look: "key", title: ["Distributed training"], detail: ["DDP · bf16 · FlashAttention", "up to 4 A100s"] },
    { id: "model", x: 496, y: 56, w: 190, h: 86, look: "strip", title: ["GPT-style model"], detail: ["4 sizes, 20M–125M", "checkpoints"] },
    { id: "lora", x: 760, y: 56, w: 250, h: 86, look: "strip", title: ["LoRA fine-tune"], detail: ["Llama 3.2 1B → text-to-SQL", "adapter weights"] },
    { id: "mlflow", x: 24, y: 190, w: 190, h: 70, look: "strip", title: ["MLflow"], detail: ["config, loss, MFU"] },
    { id: "profiler", x: 250, y: 190, w: 210, h: 70, look: "strip", title: ["PyTorch profiler"], detail: ["where a step's time goes"] },
    { id: "server", x: 24, y: 350, w: 190, h: 86, look: "key", title: ["Inference server"], detail: ["FastAPI", "token streaming"] },
    { id: "redis", x: 250, y: 350, w: 170, h: 86, look: "strip", title: ["Redis queue"], detail: ["depth drives", "autoscaling"] },
    { id: "sched", node: "server", x: 456, y: 350, w: 190, h: 86, look: "strip", title: ["Batching scheduler"], detail: ["requests share a step", "wait limit in ms"] },
    { id: "gpu", node: "server", x: 682, y: 350, w: 190, h: 86, look: "strip", title: ["GPU + KV cache"], detail: ["one block per token", "freed when done"] },
    { id: "k8s", x: 24, y: 510, w: 220, h: 64, look: "dashed", title: ["Kubernetes + Helm", "autoscaled on queue"] },
    { id: "prom", x: 270, y: 510, w: 220, h: 70, look: "strip", title: ["Prometheus + Grafana"], detail: ["TTFT · tok/s · GPU util"] },
    { id: "bench", x: 520, y: 510, w: 220, h: 64, look: "dashed", title: ["k6 benchmark", "same model + GPU"] },
    { id: "vllm", node: "bench", x: 790, y: 510, w: 180, h: 64, look: "plain", title: ["vLLM baseline"] },
  ],
  wires: [
    { id: "fineweb-data", d: "M 119 36 V 56", kind: "lane" },
    { id: "data-ddp", d: "M 214 99 H 250", kind: "lane" },
    { id: "ddp-model", d: "M 460 99 H 496", kind: "lane" },
    { id: "ddp-profiler", d: "M 355 142 V 190", kind: "ink" },
    { id: "ddp-mlflow", d: "M 290 142 V 166 H 119 V 190", kind: "ink" },
    { id: "model-server", d: "M 591 142 V 316 H 150 V 350", kind: "lane" },
    { id: "lora-server", d: "M 885 142 V 316 H 150 V 350", kind: "lane" },
    { id: "client-server", d: "M 60 330 V 350", kind: "lane" },
    { id: "server-redis", d: "M 214 393 H 250", kind: "lane" },
    { id: "redis-sched", d: "M 420 393 H 456", kind: "lane" },
    { id: "sched-gpu", d: "M 646 393 H 682", kind: "lane" },
    { id: "gpu-out", d: "M 872 393 H 912", kind: "lane" },
    { id: "redis-k8s", d: "M 335 436 V 470 H 134 V 510", kind: "dashed" },
    { id: "sched-prom", d: "M 500 436 V 480 H 380 V 510", kind: "ink" },
    { id: "bench-server", d: "M 600 510 V 436", kind: "dashed" },
    { id: "bench-vllm", d: "M 740 542 H 790", kind: "dashed" },
  ],
  labels: [
    { x: 131, y: 46, lines: ["FineWeb-Edu"], lane: true, of: ["fineweb-data"] },
    { x: 72, y: 340, lines: ["client"], lane: true, of: ["client-server"] },
    { x: 603, y: 334, lines: ["checkpoints + adapter"], lane: true, of: ["model-server", "lora-server"] },
    { x: 918, y: 388, lines: ["tokens", "streamed out"], lane: true, of: ["gpu-out"] },
    { x: 146, y: 490, lines: ["queue depth"], of: ["redis-k8s"] },
    { x: 392, y: 496, lines: ["metrics"], of: ["sched-prom"] },
    { x: 612, y: 476, lines: ["load at rising", "concurrency"], of: ["bench-server"] },
  ],
};

const mobile: Layout = {
  label: 13,
  w: 350,
  h: 960,
  top: 2,
  frame: { x: 2, y: 8, w: 346, h: 392 },
  frameLabels: [{ x: 340, y: 394, lines: ["ASU Sol · A100s"], mono: true, anchor: "end", of: ["frame"] }],
  boxes: [
    { id: "data", x: 14, y: 24, w: 156, h: 56, look: "plain", title: ["Data pipeline"] },
    { id: "mlflow", x: 184, y: 24, w: 156, h: 56, look: "plain", title: ["MLflow"] },
    { id: "ddp", x: 14, y: 110, w: 326, h: 68, look: "key", title: ["Distributed training"], detail: ["DDP · bf16 · FlashAttention"] },
    { id: "model", x: 14, y: 210, w: 156, h: 68, look: "strip", title: ["GPT model"], detail: ["20M–125M"] },
    { id: "profiler", x: 184, y: 210, w: 156, h: 68, look: "strip", title: ["Profiler"], detail: ["per-step time"] },
    { id: "lora", x: 14, y: 310, w: 326, h: 68, look: "strip", title: ["LoRA fine-tune"], detail: ["Llama 3.2 1B → text-to-SQL"] },
    { id: "server", x: 14, y: 430, w: 326, h: 68, look: "key", title: ["Inference server"], detail: ["FastAPI · streaming"] },
    { id: "redis", x: 14, y: 530, w: 156, h: 56, look: "plain", title: ["Redis queue"] },
    { id: "k8s", x: 184, y: 530, w: 156, h: 56, look: "dashed", title: ["K8s + Helm"] },
    { id: "sched", node: "server", x: 14, y: 620, w: 326, h: 68, look: "strip", title: ["Batching scheduler"], detail: ["wait limit in ms"] },
    { id: "gpu", node: "server", x: 14, y: 720, w: 326, h: 48, look: "tint", title: ["GPU + KV cache"] },
    { id: "prom", x: 14, y: 800, w: 156, h: 68, look: "strip", title: ["Prometheus"], detail: ["Grafana"] },
    { id: "bench", x: 184, y: 800, w: 156, h: 56, look: "dashed", title: ["k6 bench"] },
    { id: "vllm", node: "bench", x: 184, y: 890, w: 156, h: 56, look: "plain", title: ["vLLM"] },
  ],
  wires: [
    { id: "data-ddp", d: "M 92 80 V 110", kind: "lane" },
    { id: "ddp-mlflow", d: "M 262 110 V 80", kind: "ink" },
    { id: "ddp-model", d: "M 92 178 V 210", kind: "lane" },
    { id: "ddp-profiler", d: "M 262 178 V 210", kind: "ink" },
    { id: "model-server", d: "M 14 244 H 7 V 464 H 14", kind: "lane" },
    { id: "lora-server", d: "M 176 378 V 430", kind: "lane" },
    { id: "server-redis", d: "M 92 498 V 530", kind: "lane" },
    { id: "redis-k8s", d: "M 170 558 H 184", kind: "dashed" },
    { id: "redis-sched", d: "M 92 586 V 620", kind: "lane" },
    { id: "sched-gpu", d: "M 176 688 V 720", kind: "lane" },
    { id: "sched-prom", d: "M 92 768 V 800", kind: "ink" },
    { id: "bench-server", d: "M 340 828 H 346 V 464 H 340", kind: "dashed" },
    { id: "bench-vllm", d: "M 262 856 V 890", kind: "dashed" },
  ],
  labels: [{ x: 188, y: 412, lines: ["checkpoints + adapter"], lane: true, of: ["lora-server", "model-server"] }],
};

const lights: Record<string, string[]> = {
  data: ["data", "ddp", "fineweb-data", "data-ddp"],
  ddp: ["ddp", "data", "model", "profiler", "mlflow", "data-ddp", "ddp-model", "ddp-profiler", "ddp-mlflow", "frame"],
  model: ["model", "ddp", "server", "ddp-model", "model-server"],
  lora: ["lora", "server", "lora-server"],
  mlflow: ["mlflow", "ddp", "ddp-mlflow"],
  profiler: ["profiler", "ddp", "ddp-profiler"],
  server: ["server", "redis", "sched", "gpu", "model", "lora", "client-server", "server-redis", "redis-sched", "sched-gpu", "gpu-out", "model-server", "lora-server"],
  sched: ["sched", "redis", "gpu", "redis-sched", "sched-gpu"],
  gpu: ["gpu", "sched", "sched-gpu", "gpu-out"],
  redis: ["redis", "server", "sched", "k8s", "server-redis", "redis-sched", "redis-k8s"],
  k8s: ["k8s", "redis", "redis-k8s"],
  prom: ["prom", "sched", "sched-prom"],
  bench: ["bench", "vllm", "sched", "bench-server", "bench-vllm"],
  vllm: ["vllm", "bench", "bench-vllm"],
};

export const trainserve: HandSpec = {
  desktop,
  mobile,
  lights,
  ariaLabel:
    "Architecture diagram. On ASU's Sol supercomputer, FineWeb-Edu shards feed distributed training across up to four A100 GPUs with DDP, bf16 and FlashAttention, tracked in MLflow and profiled with the PyTorch profiler, producing GPT-style checkpoints at four sizes. A LoRA fine-tune adapts Llama 3.2 1B to text-to-SQL. Both models load into a FastAPI inference server, where a Redis queue feeds the batching scheduler and the GPU with its KV cache streams tokens out. Queue depth drives Kubernetes autoscaling, deployed with Helm; Prometheus and Grafana track serving; and a k6 benchmark harness loads both this server and vLLM on the same model and GPU. Hover or tap a component to see why it is there.",
};
