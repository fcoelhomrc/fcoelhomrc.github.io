export const SLOTS = [
  "#68b5d4",
  "#eb6f92",
  "#f6c177",
  "#58b786",
  "#c4a7e7",
  "#e8956b",
];

export const MODE_COLORS: Record<string, string> = {
  Dense: SLOTS[0],
  "Postgres ts_rank": SLOTS[5],
  BM25: SLOTS[3],
  "Hybrid (dense + ts_rank)": SLOTS[2],
  "Hybrid (dense + BM25)": SLOTS[1],
};

export const ARM_COLORS: Record<string, string> = {
  "Original query": SLOTS[0],
  "Decomposition + original": SLOTS[3],
  Decomposition: SLOTS[2],
  "Multi-query + original": SLOTS[4],
  "Multi-query": SLOTS[1],
  HyDE: SLOTS[5],
};

export const fmt = (v: number, digits = 3) => v.toFixed(digits);
