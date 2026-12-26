"""Join a pinned OpenReview snapshot to the published papers by forum ID.

    python3 scripts/refresh_status.py
    python3 scripts/refresh_status.py data/raw/papers_full.csv.gz

The original raw papers are not in Git. Read abstracts, keywords, area indices
and topic assignments from the existing site before changing the row order.
"""

import argparse
import csv
import gzip
import hashlib
import json
import shutil
import tempfile
from collections import Counter
from pathlib import Path
from urllib.request import urlopen

import build_site
import classify

DATASET = "https://huggingface.co/datasets/ngocquanofficial/iclr2027-submissions"
REVISION = "063d1e8e2404221fee796fbeb90058763265818e"
SHA256 = "e44e9a968d1339399f86c1d44986c27b20450c7ebbac51b87b457db5fc3a3ad9"
SNAPSHOT = {"date": "2026-12-21", "url": f"{DATASET}/blob/{REVISION}/README.md"}
DECISIONS = ("Accept", "Conditional Accept", "Reject")


def parse_status(row):
    status, decision = row["status"], row["decision"]
    # In this export all decided papers still have the venue "under_review".
    if status in ("withdrawn", "desk_rejected") and not decision:
        return status, None
    if decision in DECISIONS and status in ("under_review", "accepted", "rejected"):
        return "active", decision
    raise ValueError(f"Unexpected status for {row['forum']}: {status!r}, {decision!r}")


def read_snapshot(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA256:
        raise ValueError("Snapshot checksum mismatch. Verify the file and pinned revision.")
    csv.field_size_limit(5_000_000)
    records = {}
    with gzip.open(path, "rt", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            fid = row["forum"]
            if not fid or fid in records:
                raise ValueError(f"Missing or duplicate forum ID: {fid!r}")
            if row["url"] != f"https://openreview.net/forum?id={fid}":
                raise ValueError(f"Forum URL does not match {fid}")
            status, decision = parse_status(row)
            records[fid] = (status, decision, int(row["cdate"]), row["paper_number"], row["title"].strip())
    return records


def join_papers(records, site):
    meta = json.loads((site / "meta.json").read_text())
    rows = json.loads((site / "papers.json").read_text())
    papers, assigned = [], {}
    updated_titles = 0
    for i, row in enumerate(rows):
        if i % meta["shardSize"] == 0:
            shard = i // meta["shardSize"]
            abstracts = json.loads((site / "abs" / f"{shard}.json").read_text())
            if len(abstracts) != min(meta["shardSize"], len(rows) - i):
                raise ValueError(f"Incorrect size of abstract shard {shard}")
        fid, number, old_title, keywords, area, _, tags = row[:7]
        if fid not in records:
            continue
        status, decision, cdate, source_number, title = records[fid]
        if fid in assigned or (source_number and int(source_number) != number):
            raise ValueError(f"Inconsistent ID or paper number for {fid}")
        updated_titles += title != old_title
        abstract, _, tldr = abstracts[i % meta["shardSize"]].partition("\n\nTL;DR: ")
        papers.append(dict(
            id=fid, number=number, title=title, keywords=[keywords],
            primary_area=meta["areas"][area], abstract=abstract, TLDR=tldr,
            status=status, decision=decision, cdate=cdate,
        ))
        assigned[fid] = [meta["tags"][t]["id"] for t in tags]
    missing = records.keys() - assigned.keys()
    if missing:
        raise ValueError(f"{len(missing)} new IDs need text and tags, including {sorted(missing)[:3]}")
    print(f"Matched {len(papers)} papers. Excluded {len(rows) - len(papers)} absent from snapshot.")
    print(f"Updated {updated_titles} titles from the snapshot.")
    papers.sort(key=lambda p: p["number"])
    return papers, {p["id"]: assigned[p["id"]] for p in papers}, meta["areas"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv_gz", nargs="?", type=Path, help="Local copy of the pinned .csv.gz")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        path = args.csv_gz
        if path is None:
            path = Path(tmp) / "papers_full.csv.gz"
            with urlopen(f"{DATASET}/resolve/{REVISION}/data/{path.name}", timeout=120) as src:
                with path.open("wb") as out:
                    shutil.copyfileobj(src, out)
        records = read_snapshot(path)

    papers, assigned, areas = join_papers(records, build_site.OUT)
    print(Counter(p["decision"] or p["status"] for p in papers))
    classify.write_outputs(papers, classify.load_tags(), assigned, snapshot=SNAPSHOT)
    build_site.build(papers, snapshot=SNAPSHOT, area_order=areas)


if __name__ == "__main__":
    main()
