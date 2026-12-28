export const evalActionsBenchmarks = [
  { label: "Binary pass or fail", value: 0.53 },
  { label: "Hand-weighted kinematics", value: 0.78 },
  { label: "Expert-calibrated metrics", value: 0.90 },
  { label: "Human expert consensus", value: 0.91 },
];

export const blindAgreement = [
  { label: "Overall 1 to 10 quality", value: 0.797 },
  { label: "Task success", value: 0.720 },
  { label: "Motion smoothness", value: 0.532 },
  { label: "Path efficiency", value: 0.490 },
  { label: "Safety", value: 0.467 },
  { label: "Quality past 4 axes", value: 0.173 },
];

export const runwayProgression = [
  { label: "Schema only", coverage: 0.0, taskCompleted: 0.0 },
  { label: "+ Prompt questions", coverage: 0.423, taskCompleted: 0.0 },
  { label: "+ Blank summary", coverage: 0.812, taskCompleted: 0.333 },
  { label: "+ Guided summary", coverage: 0.965, taskCompleted: 1.0 },
];

export const mistakeRecallComparison = [
  { label: "Position-only chance", value: 0.234 },
  { label: "Windowed VLM (no belief)", value: 0.167 },
  { label: "Belief + gripper sensor", value: 0.476 },
];

export const qwenPassComparison = [
  { label: "Qwen3.5-4B", noLog16: 0.638, noLog160: 0.703, ownLog: 0.686, frontierLog: 0.764 },
  { label: "Qwen3.5-9B", noLog16: 0.606, noLog160: 0.664, ownLog: 0.665, frontierLog: 0.818 },
  { label: "Qwen 27B", noLog16: 0.638, noLog160: 0.702, ownLog: 0.665, frontierLog: 0.817 },
];

export const modelCostPer1k = [
  { label: "Qwen3.5-4B (1x L4)", dollars: 5.0 },
  { label: "Qwen3.5-9B (1x A100)", dollars: 10.0 },
  { label: "Claude Opus (API)", dollars: 105.1 },
];

export const gcpJobBreakdown = [
  { label: "Model video calls", share: 0.634, dollars: 23.59 },
  { label: "Blocking ffmpeg slicing", share: 0.145, dollars: 5.41 },
  { label: "Goal naming pass", share: 0.085, dollars: 3.15 },
  { label: "vLLM model load", share: 0.065, dollars: 2.42 },
  { label: "Other overhead", share: 0.071, dollars: 2.63 },
];

export const l4TrainingConfigs = [
  { label: "Stacked 3-cam (8 frames)", peakGb: 20.0, secPerStep: 91.7 },
  { label: "Stacked 3-cam (16 frames)", peakGb: 20.6, secPerStep: 177.7 },
  { label: "Separate 3-cam (8 frames)", peakGb: 20.5, secPerStep: 211.8 },
];

export const evalTailBatching = [
  { label: "Batch 1", wallMinutes: 44.2, tokPerSec: 11.0, stepMs: 91.0, peakGb: 12.8 },
  { label: "Batch 3", wallMinutes: 34.0, tokPerSec: 15.5, stepMs: 100.9, peakGb: 18.6 },
  { label: "Batch 9", wallMinutes: 15.5, tokPerSec: 36.1, stepMs: 108.5, peakGb: 36.1 },
];

export const cameraLeaks = [
  { label: "Camera rig (val split)", value: 1.0 },
  { label: "Camera rig (test split)", value: 0.961 },
  { label: "Black-bar height", value: 0.889 },
  { label: "Always guess pass", value: 0.75 },
];
