export const blindAgreement = [
  { label: "Quality (ρ)", value: 0.797 },
  { label: "Success (κ)", value: 0.72 },
  { label: "Smoothness (κ)", value: 0.532 },
  { label: "Efficiency (κ)", value: 0.49 },
  { label: "Safety (κ)", value: 0.467 },
  { label: "Quality residual (ρ)", value: 0.173 },
];

export const cameraLeaks = [
  { label: "Rig lookup (val)", value: 1.0 },
  { label: "Rig lookup (test)", value: 0.961 },
  { label: "Bar-height cutoff", value: 0.889 },
  { label: "Majority baseline", value: 0.75 },
];

export const runwayProgression = [
  { label: "Schema only", coverage: 0.0, taskCompleted: 0.0 },
  { label: "+ User questions", coverage: 0.423, taskCompleted: 0.0 },
  { label: "+ Unbriefed summary", coverage: 0.812, taskCompleted: 0.333 },
  { label: "+ Briefed summary", coverage: 0.965, taskCompleted: 1.0 },
];

export const qwenPassComparison = [
  { label: "Qwen3.5-4B", noLog16: 0.638, noLog160: 0.703, ownLog: 0.686, frontierLog: 0.764 },
  { label: "Qwen3.5-9B", noLog16: 0.606, noLog160: 0.664, ownLog: 0.665, frontierLog: 0.818 },
  { label: "Qwen 27B", noLog16: 0.638, noLog160: 0.702, ownLog: 0.665, frontierLog: 0.817 },
];

export const gripperTruth = [
  { label: "Frontier judge", graspRatio: 0.46, noMotionAuc: 0.4 },
  { label: "Qwen3.5-4B", graspRatio: 0.44, noMotionAuc: 0.44 },
  { label: "Qwen 27B (video)", graspRatio: 0.86, noMotionAuc: 0.84 },
];

export const gcpJobBreakdown = [
  { label: "Window calls", share: 0.634, dollars: 23.59 },
  { label: "ffmpeg slicing", share: 0.145, dollars: 5.41 },
  { label: "Naming pass", share: 0.085, dollars: 3.15 },
  { label: "vLLM load", share: 0.065, dollars: 2.42 },
  { label: "Other overhead", share: 0.071, dollars: 2.63 },
];

export const evalTailBatching = [
  { label: "Batch 1", wallMinutes: 44.2, tokPerSec: 11.0, stepMs: 91.0, peakGb: 12.8 },
  { label: "Batch 3", wallMinutes: 34.0, tokPerSec: 15.5, stepMs: 100.9, peakGb: 18.6 },
  { label: "Batch 9", wallMinutes: 15.5, tokPerSec: 36.1, stepMs: 108.5, peakGb: 36.1 },
];

export const warmupDistortion = [
  { label: "Step 1 (JIT)", seconds: 138.0 },
  { label: "Step 2", seconds: 63.0 },
  { label: "Step 3", seconds: 22.0 },
  { label: "3-step avg", seconds: 74.3 },
  { label: "Steady (4-21)", seconds: 20.9 },
];
