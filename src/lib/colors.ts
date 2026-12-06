// One colour per meaning, used on every page (Okabe-Ito colour-blind-safe base).
export const dim = {
  privacy: "#0072B2",
  fairness: "#CC79A7",
  efficiency: "#009E73",
  explain: "#E69F00",
  validation: "#56B4E9",
  tradeoff: "#475569",
};

// Methods in charts. Ours is the brand navy; the standard baseline is neutral slate.
export const arm: Record<string, string> = {
  F111_caredp: "#1B4F8A",
  F111_uncoupled: "#E8A27A",
  F001_guided: "#009E73",
  F011_fair_guided: "#5BBF9F",
  F000_dp_subspace: "#9AA5B1",
  B1_dpsgd_uniform: "#64748B",
  B1e4_dpsgd_eps4: "#56B4E9",
  B0_fedavg_nodp: "#6B7280",
  B9_dp_topk_ef: "#E69F00",
  B2_sdp_rule: "#CC79A7",
  B11_pdp_sgd: "#8C6D8A",
  B12_dpsgdf: "#3F7F9F",
  B10_random_tiers: "#B7A16A",
};

// Groups: deliberately not pink/blue.
export const group = {
  M: "#3F6E8C",
  F: "#E69F00",
  lt40: "#3B528B",
  "40to59": "#21918C",
  ge60: "#7AC46A",
};

export const ink = { 900: "#0F1B2D", 600: "#3B4A60", 400: "#6B778A", line: "#DDE3EB", grid: "#E9EDF2" };
