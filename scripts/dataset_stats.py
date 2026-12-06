"""Compute the dataset facts shown on the website's Dataset page.

Usage (only needed if you want to recompute; the output is already committed):
    python scripts/dataset_stats.py --nih-csv Data_Entry_2017.csv --nih-bbox BBox_List_2017.csv \
        --nih-split train_val_list.txt --chex-csv train.csv

Writes src/data/dataset_stats.json. Only aggregate counts are written, never patient IDs.
"""
import argparse
import json
import os

import numpy as np
import pandas as pd

NIH_LABELS = ["Atelectasis", "Cardiomegaly", "Consolidation", "Edema", "Effusion", "Emphysema", "Fibrosis",
              "Hernia", "Infiltration", "Mass", "Nodule", "Pleural_Thickening", "Pneumonia", "Pneumothorax"]


def nih_stats(csv, bbox, split):
    d = pd.read_csv(csv)
    out = {"images": int(len(d)), "patients": int(d["Patient ID"].nunique())}
    out["sex"] = {k: int(v) for k, v in d["Patient Gender"].value_counts().items()}
    out["view"] = {k: int(v) for k, v in d["View Position"].value_counts().items()}
    out["no_finding"] = int((d["Finding Labels"] == "No Finding").sum())
    out["labels"] = {lab: int(d["Finding Labels"].str.contains(lab, regex=False).sum()) for lab in NIH_LABELS}
    nl = d["Finding Labels"].apply(lambda s: 0 if s == "No Finding" else len(s.split("|")))
    out["labels_per_image"] = {"0": int((nl == 0).sum()), "1": int((nl == 1).sum()), "2": int((nl == 2).sum()),
                               "3+": int((nl >= 3).sum())}
    age = d["Patient Age"].clip(upper=100)
    bins = list(range(0, 101, 10))
    h, _ = np.histogram(age, bins=bins + [1000])
    out["age_hist"] = [{"bin": f"{b}-{b + 9}" if b < 90 else "90+", "count": int(c)}
                       for b, c in zip(bins[:-1] + [90], list(h[:9]) + [int(h[9:].sum())])]
    out["age_median"] = float(d["Patient Age"].median())
    ipp = d.groupby("Patient ID").size()
    out["images_per_patient_mean"] = round(float(ipp.mean()), 2)
    out["images_per_patient_max"] = int(ipp.max())
    if split and os.path.isfile(split):
        tv = set(open(split).read().split())
        out["official_trainval"] = int(len(tv))
        out["official_test"] = int(len(d) - len(tv))
    if bbox and os.path.isfile(bbox):
        b = pd.read_csv(bbox)
        out["bbox_boxes"] = int(len(b))
        out["bbox_images"] = int(b["Image Index"].nunique())
        out["bbox_by_label"] = {k: int(v) for k, v in b["Finding Label"].value_counts().items()}
    out["resolution"] = "1024 x 1024 PNG (downsampled from original scans)"
    return out


def chex_stats(csv):
    c = pd.read_csv(csv)
    c["pid"] = c["Path"].str.extract(r"(patient\d+)")[0]
    out = {"images": int(len(c)), "patients": int(c["pid"].nunique())}
    out["view"] = {k: int(v) for k, v in c["Frontal/Lateral"].value_counts().items()}
    f = c[c["Frontal/Lateral"] == "Frontal"]
    out["frontal_images"] = int(len(f))
    out["sex"] = {k: int(v) for k, v in f["Sex"].value_counts().items() if k in ("Male", "Female")}
    out["age_median"] = float(f["Age"].median())
    labs = list(c.columns[5:19])
    rows = []
    for lab in labs:
        v = f[lab]
        rows.append({"label": lab, "positive": int((v == 1).sum()), "uncertain": int((v == -1).sum()),
                     "negative": int((v == 0).sum()), "blank": int(v.isna().sum())})
    out["labels"] = rows
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--nih-csv", required=True)
    ap.add_argument("--nih-bbox", default=None)
    ap.add_argument("--nih-split", default=None)
    ap.add_argument("--chex-csv", required=True)
    ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "src", "data", "dataset_stats.json"))
    a = ap.parse_args()
    res = {"nih": nih_stats(a.nih_csv, a.nih_bbox, a.nih_split), "chexpert": chex_stats(a.chex_csv)}
    with open(a.out, "w", encoding="utf-8") as fh:
        json.dump(res, fh, indent=1)
    print("wrote", os.path.abspath(a.out))


if __name__ == "__main__":
    main()
