"""Turn the experiment outputs (research-outputs/results/*.csv) into the small JSON files the website reads.

Usage:  python scripts/build_data.py
Every number on the website comes from this script, so re-running it after a new experiment
updates the site. Only aggregate results are written; no patient-level data.
"""
import json
import math
import os

import numpy as np
import pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "research-outputs", "results")
OUT = os.path.join(ROOT, "src", "data")

NAMES = {
    "B0_fedavg_nodp": "FedAvg (no privacy)",
    "B1_dpsgd_uniform": "DP-SGD",
    "B1e4_dpsgd_eps4": "DP-SGD at ε = 4",
    "B2_sdp_rule": "SDP rule (Zheng et al.)",
    "B9_dp_topk_ef": "DP-SGD + Top-k (EF)",
    "B10_random_tiers": "Random tiers",
    "B11_pdp_sgd": "PDP-SGD",
    "B12_dpsgdf": "DP-SGD-F",
    "F000_dp_subspace": "Random subspace",
    "F001_guided": "Guided subspace",
    "F010_colocated": "Random subspace + fairness",
    "F011_fair_guided": "Guided subspace + fairness",
    "F100_tiers": "Tiers + random subspace",
    "F101_tiers_guided": "Tiers + guided subspace",
    "F110_tiers_fair": "Tiers + fairness",
    "F111_caredp": "CARE-DP (ours)",
    "F111_uncoupled": "CARE-DP, uncoupled",
}
ROLE = {
    "B0_fedavg_nodp": "reference", "B1_dpsgd_uniform": "baseline", "B1e4_dpsgd_eps4": "baseline",
    "B2_sdp_rule": "baseline", "B9_dp_topk_ef": "baseline", "B11_pdp_sgd": "baseline", "B12_dpsgdf": "baseline",
    "B10_random_tiers": "ablation", "F000_dp_subspace": "ablation", "F001_guided": "component",
    "F010_colocated": "ablation", "F011_fair_guided": "component", "F100_tiers": "ablation",
    "F101_tiers_guided": "component", "F110_tiers_fair": "ablation", "F111_caredp": "ours",
    "F111_uncoupled": "variant",
}


def r(x, n=4):
    if x is None:
        return None
    try:
        x = float(x)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(x):
        return None
    return round(x, n)


def dump(name, obj):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
        json.dump(obj, fh, indent=1, ensure_ascii=False)
    print("wrote", name)


def csv(name, **kw):
    return pd.read_csv(os.path.join(RES, name), **kw)


# ---------- RDP accountant (same equations as the notebook, cell 2) ----------
ALPHAS = [a for a in range(2, 25)] + [a for a in range(26, 65, 2)] + [a for a in range(72, 257, 8)]


def _log_add(a, b):
    if a == -np.inf:
        return b
    if b == -np.inf:
        return a
    m, big = min(a, b), max(a, b)
    return big + math.log1p(math.exp(m - big))


def rdp_sg(q, sigma, alpha):
    la = -np.inf
    lq, l1q = math.log(q), math.log1p(-q)
    for i in range(int(alpha) + 1):
        lc = math.lgamma(alpha + 1) - math.lgamma(i + 1) - math.lgamma(alpha - i + 1)
        la = _log_add(la, lc + i * lq + (alpha - i) * l1q + (i * i - i) / (2 * sigma ** 2))
    return la / (alpha - 1)


def eps_after(q, sigma, steps, delta):
    if steps <= 0:
        return 0.0
    e = [steps * rdp_sg(q, sigma, a) + math.log1p(-1.0 / a) - (math.log(delta) + math.log(a)) / (a - 1)
         for a in ALPHAS]
    return max(min(e), 0.0)


def main():
    os.makedirs(OUT, exist_ok=True)
    res = csv("results_caredp_v19.csv")

    # ---------------- headline summary (NIH, 5 seeds for key arms) ----------------
    H = res[(res.dataset == "nih") & (res.stage.isin(["headline", "seeds", "sdp"]))]
    cols = ["auroc", "auroc_ci_lo", "auroc_ci_hi", "auroc_worst", "auroc_M", "auroc_F", "eo_std_diff",
            "eo_std_null_mean", "eo_std_null_p95", "real_eps_exposed_mean", "real_eps_typical_mean",
            "real_eps_mean", "real_eps_p95", "eps_total", "uplink_MB_per_client_round", "uplink_MB",
            "upload_mia_auc", "upload_mia_auc_vulnerable", "xai_cam_iou", "xai_shap_iou", "leak_glr_mean",
            "alt_age_eo_std_diff", "dp_diff", "tpr_M", "tpr_F", "canary_eps_lb"]
    cls = [c for c in res.columns if c.startswith("clsauc_") and H[c].notna().any()]
    arms = []
    for tag, g in H.groupby("tag", sort=False):
        row = {"tag": tag, "name": NAMES.get(tag, tag), "role": ROLE.get(tag, "other"), "seeds": int(len(g))}
        for c in cols:
            row[c] = r(g[c].mean(), 8 if c == "leak_glr_mean" else 5)
        row["auroc_sd"] = r(g["auroc"].std(ddof=1), 5)
        row["classes"] = {c.replace("clsauc_", "").replace("_", " "): r(g[c].mean(), 4) for c in cls}
        arms.append(row)
    order = list(NAMES.keys())
    arms.sort(key=lambda a: order.index(a["tag"]) if a["tag"] in order else 99)
    dump("arms.json", arms)

    # ---------------- epsilon frontier (Table 4) ----------------
    t4 = csv("TABLE4_epsilon_frontier.csv")
    dump("frontier.json", [{"arm": a, "name": NAMES[a], "eps": r(x.eps_target, 1), "auroc": r(x.auroc),
                            "auroc_worst": r(x.auroc_worst), "attack_exposed": r(x.upload_mia_vulnerable),
                            "attack_all": r(x.upload_mia_auc), "eps_exposed": r(x.eps_realised_exposed, 3),
                            "eo": r(x.eo_std)}
                           for a, x in zip(t4.arm, t4.itertuples())])

    # ---------------- iso bytes (Table 8b) ----------------
    t8b = csv("TABLE8b_iso_bytes.csv")
    dump("isobytes.json", [{"arm": x.arm, "name": NAMES[x.arm], "keep": r(x.keep_frac, 2),
                            "mb": r(x.uplink_MB_per_client_round, 3), "auroc": r(x.auroc),
                            "auroc_worst": r(x.auroc_worst)} for x in t8b.itertuples()])

    # ---------------- factorial (Table 2) ----------------
    t2 = csv("TABLE2_factorial_regression.csv")
    tcrit = 2.1448  # t(0.975, df=14)
    fac = []
    for x in t2.itertuples():
        if x.metric not in ("auroc", "auroc_worst", "eo_std_diff", "real_eps_exposed_mean", "real_eps_p95"):
            continue
        e, se = float(x.effect_level1_minus_level0), float(x.se)
        fac.append({"metric": x.metric, "term": x.term, "effect": r(e, 5), "lo": r(e - tcrit * se, 5),
                    "hi": r(e + tcrit * se, 5), "p_holm": r(x.p_holm, 5)})
    dump("factorial.json", fac)
    t2b = csv("TABLE2b_factorial_cells.csv")
    dump("factorial_cells.json", [{"tag": x.tag, "name": NAMES[x.tag], "auroc": r(x.auroc), "eo": r(x.eo_std_diff),
                                   "eps_exposed": r(x.real_eps_exposed_mean, 3)} for x in t2b.itertuples()])

    # ---------------- paired contrasts (Table 3) ----------------
    t3 = csv("TABLE3_paired_contrasts.csv")
    keep = {"auroc", "auroc_worst", "eo_std_diff", "real_eps_exposed_mean", "upload_mia_auc_vulnerable"}
    dump("contrasts.json", [{"contrast": x.contrast, "arm": x.arm, "versus": x.versus, "metric": x.metric,
                             "seeds": int(x.paired_seeds), "diff": r(x.mean_difference, 5),
                             "lo": r(x.ci95_lo, 5), "hi": r(x.ci95_hi, 5), "p": r(x.p, 5),
                             "verdict": x.verdict} for x in t3.itertuples() if x.metric in keep])

    # ---------------- hypotheses (Table 3a) ----------------
    t3a = csv("TABLE3a_primary_hypotheses.csv")
    dump("hypotheses.json", [{"id": x.id, "claim": x.claim, "arm": NAMES[x.arm], "versus": NAMES[x.versus],
                              "metric": x.metric, "diff": r(x.mean_difference, 5), "lo": r(x.ci95_lo, 5),
                              "hi": r(x.ci95_hi, 5), "p_holm": r(x.p_holm, 5), "supported": bool(x.supported)}
                             for x in t3a.itertuples()])

    # ---------------- explainability (Table 9) ----------------
    t9 = csv("TABLE9_xai.csv")
    dump("xai.json", [{"tag": x.tag, "cam": r(x.GradCAM_IoU_vs_ref), "shap": r(x.SHAP_IoU_vs_ref),
                       "floor": r(x.floor_model_to_model_IoU), "n": int(x.n)} for x in t9.itertuples()])

    # ---------------- CheXpert (Table 10) + transfer ----------------
    C = res[res.dataset == "chexpert"]
    chex = []
    for tag, g in C.groupby("tag", sort=False):
        base = tag.replace("CHEX_", "")
        chex.append({"tag": base, "name": NAMES[base], "seeds": int(len(g)), "auroc": r(g.auroc.mean()),
                     "auroc_sd": r(g.auroc.std(ddof=1)), "auroc_worst": r(g.auroc_worst.mean()),
                     "mb": r(g.uplink_MB_per_client_round.mean(), 3),
                     "eps_exposed": r(g.real_eps_exposed_mean.mean(), 3)})
    tr = csv("TABLE_transfer.csv")
    transfer = [{"tag": x.arm, "name": NAMES[x.arm], "transfer": r(x.transfer_macro_auroc_7),
                 "in_domain": r(x.in_domain_macro_auroc_7)} for x in tr.itertuples()]
    dump("chexpert.json", {"arms": chex, "transfer": transfer})

    # ---------------- ablations (Table 11) ----------------
    t11 = csv("TABLE11_ablations.csv")
    ab_names = {"A_unit_image": "Privacy unit = image instead of patient",
                "A_iid": "Identical (IID) hospitals instead of non-IID",
                "A_no_quant": "Float32 upload instead of 8-bit",
                "A_three_tiers": "Three privacy tiers instead of two",
                "A_thr_global": "Global instead of per-group thresholds",
                "A_guided_half": "50% instead of 80% guided coordinates",
                "A_risk_knn": "k-NN atypicality instead of gradient exposure",
                "A_no_norm": "No release normalisation",
                "A_fair_hard": "Hard instead of soft fairness deadband"}
    abl = []
    for x in t11.itertuples():
        if x.tag in ab_names:
            abl.append({"tag": x.tag, "name": ab_names[x.tag], "auroc": r(x.auroc), "d_auroc": r(x.delta_auroc),
                        "eps_exposed": r(x.real_eps_exposed_mean, 3), "mb": r(x.uplink_MB_per_client_round, 3)})
    dump("ablations.json", abl)

    # ---------------- audits ----------------
    op = csv("audit_opacus.csv")
    cm = csv("audit_canary_mu.csv")
    cb = csv("audit_canary_bound.csv")
    s64 = csv("audit_sensitivity.csv")
    glr = csv("audit_glr_selftest.csv")
    sdp = csv("audit_sdp_collapse.csv")
    rc = csv("readiness_checklist.csv")
    dump("audits.json", {
        "opacus": [{"q": r(x.q, 3), "sigma": r(x.sigma, 2), "steps": int(x.steps), "ours": r(x.eps_ours, 3),
                    "opacus": r(x.eps_opacus, 3), "rel": r(x.rel_diff, 4)} for x in op.itertuples()],
        "canary_mu": [{"mechanism": x.mechanism, "tier": int(x.tier), "measured": r(x.mu_empirical, 3),
                       "theory": r(x.mu_theory, 3)} for x in cm.itertuples()],
        "canary_bound": [{"mechanism": x.mechanism, "lower": r(x.eps_lower_bound, 3), "reported": r(x.eps_reported, 2)}
                         for x in cb.itertuples()],
        "sensitivity": {"tests": int(len(s64)), "passed": int(s64.within_bound.sum()),
                        "max_change_over_bound": r((s64.change_norm / s64.bound_C_times_w).max(), 8)},
        "glr": [{"sigma": r(x.sigma, 2), "glr": float(f"{x.glr_mean:.3g}")} for x in glr.itertuples()],
        "sdp_collapse": [{"records": int(x.records), "ratio": r(x.sdp_sigma_ratio_max_over_min, 5)}
                         for x in sdp.itertuples()],
        "checks": [{"check": x.check, "status": x.status} for x in rc.itertuples()],
    })

    # ---------------- data facts used by the experiments ----------------
    cs = csv("data_client_summary.csv")
    sig = csv("controller_sigma.csv")
    lp = csv("data_label_prevalence.csv", index_col=0)
    la = csv("data_label_prevalence_age.csv", index_col=0)
    sx = csv("data_sex.csv")
    hospitals = []
    for i, (c, s) in enumerate(zip(cs.itertuples(), sig.itertuples())):
        hospitals.append({"id": i + 1, "images": int(c.n_images), "patients": int(c.n_patients),
                          "female_pct": r(c.pct_female, 1), "mean_age": r(c.mean_age, 1),
                          "labels_per_image": r(c.mean_labels, 3), "q": r(s.q, 4), "steps": int(s.steps),
                          "sigma": r(s.sigma_tier0, 4)})
    leak = {}
    for ds in ("nih", "chexpert"):
        m = csv(f"leakage_patient_overlap_{ds}.csv", index_col=0)
        leak[ds] = {"names": list(m.index), "matrix": m.values.astype(int).tolist()}
    share = la.loc["share_of_images_pct"]
    labs = [i for i in la.index if i != "share_of_images_pct"]
    dump("experiment_data.json", {
        "hospitals": hospitals,
        "prevalence": [{"label": k.replace("_", " "), "all": r(v.prevalence_pct, 2), "male": r(v.male_pct, 2),
                        "female": r(v.female_pct, 2)} for k, v in lp.iterrows()],
        "prevalence_age": [{"label": k.replace("_", " "), "lt40": r(la.loc[k, "age_lt40"], 2),
                            "40to59": r(la.loc[k, "age_40to59"], 2), "ge60": r(la.loc[k, "age_ge60"], 2)}
                           for k in labs],
        "age_share": {"lt40": r(share.age_lt40, 1), "40to59": r(share.age_40to59, 1), "ge60": r(share.age_ge60, 1)},
        "sex": {x.sex: {"count": int(x.count), "pct": r(x.pct, 1)} for x in sx.itertuples()},
        "leakage": leak,
    })

    # ---------------- console replay (seed 1337) ----------------
    hist = csv("histories_caredp_v19.csv", low_memory=False)
    runs = {"F111_caredp": "F111_caredp|s1337", "B1_dpsgd_uniform": "B1_dpsgd_uniform|s1337",
            "B0_fedavg_nodp": "B0_fedavg_nodp|s1337"}
    replay = {}
    for tag, key in runs.items():
        h = hist[hist.run == key].sort_values("round")
        rows = []
        for x in h.to_dict("records"):
            rows.append({"round": int(x["round"]), "uplink": r(x["uplink_MB"], 2), "public_auroc": r(x.get("public_auroc")),
                         "auroc": r(x.get("auroc")), "auroc_worst": r(x.get("auroc_worst")),
                         "clip": r(x.get("clip_C"), 3), "tier_scale": r(x.get("mean_tier_scale"), 4),
                         "w_M": r(x.get("w_M"), 4), "w_F": r(x.get("w_F"), 4),
                         "gap": r(x.get("signal_gap"), 4), "threshold": r(x.get("signal_threshold"), 4),
                         "acting": bool(x.get("fair_acting")) if isinstance(x.get("fair_acting"), (bool, np.bool_)) else (str(x.get("fair_acting")) == "True"),
                         "tier1": r(x.get("private_tier1_frac"), 4),
                         "worst_mask": r(x.get("mask_from_worst_group"), 1)})
        replay[tag] = {"name": NAMES[tag], "rows": rows}
    # privacy budget spent per hospital per round (same accountant; delta = 1e-5)
    budget = []
    for s in sig.itertuples():
        spr = int(s.steps) // 25
        budget.append({"hospital": int(s.client) + 1,
                       "standard": [r(eps_after(float(s.q), float(s.sigma_tier0), spr * k, 1e-5), 3) for k in range(1, 26)],
                       "protected": [r(eps_after(float(s.q), float(s.sigma_tier0) * 2.25, spr * k, 1e-5), 3) for k in range(1, 26)]})
    dump("console.json", {"runs": replay, "budget": budget, "mb_full": 33.604, "mb_caredp": 1.680})
    print("done")


if __name__ == "__main__":
    main()
