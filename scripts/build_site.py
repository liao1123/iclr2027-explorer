"""Build the static site data under docs/data/ from the classified papers.

    python3 scripts/refresh_status.py         # rebuild the decision snapshot
    python3 scripts/build_site.py             # original raw-data workflow
    python3 scripts/build_site.py --stamp-only # JS or CSS changes only

The asset stamp refreshes JS and CSS content hashes in both HTML pages.

Outputs
  docs/data/meta.json      taxonomy, areas, statuses, counts
  docs/data/papers.json    one row per paper:
                           [id, number, title, keywords, area_idx, status_idx, [tag_idx...], decision]
  docs/data/abs/<k>.json   abstracts for rows k*SHARD .. (k+1)*SHARD-1, loaded lazily
  docs/data/lists/         per-status pages with the original row index appended
"""

import argparse
import hashlib
import json
import re
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

import build_trends

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "data"
SHARD = 500
LIST_SIZE = 1800
STATUSES = ["active", "withdrawn", "desk_rejected"]


def dump(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")))


def write_lists(rows):
    """Fetch only the selected status while keeping abstract offsets stable."""
    folder = OUT / "lists"
    folder.mkdir(exist_ok=True)
    buckets = defaultdict(list)
    for i, row in enumerate(rows):
        key = (row[7] or STATUSES[row[5]]).lower().replace(" ", "_")
        buckets[key].append([*row, i])
    parts = {}
    for key, items in buckets.items():
        parts[key] = []
        for start in range(0, len(items), LIST_SIZE):
            name = f"{key}-{start // LIST_SIZE}.json"
            dump(folder / name, items[start:start + LIST_SIZE])
            parts[key].append(name)
    current = {name for names in parts.values() for name in names}
    for path in folder.glob("*-[0-9]*.json"):
        if path.name not in current:
            path.unlink()
    return parts


def stamp_assets():
    """Append a content hash to JS / CSS references so browsers drop stale copies."""
    for page in ("index.html", "trends.html"):
        path = ROOT / "docs" / page
        html = path.read_text()
        for name in ("app.js", "trends.js", "style.css"):
            digest = hashlib.sha1((ROOT / "docs" / name).read_bytes()).hexdigest()[:10]
            html = re.sub(rf'"{re.escape(name)}(\?v=[0-9a-f]*)?"', f'"{name}?v={digest}"', html)
        path.write_text(html)


def build(papers, *, snapshot=None, area_order=()):
    assigned = json.loads((ROOT / "data" / "tags.json").read_text())
    taxonomy = json.loads((ROOT / "data" / "taxonomy.json").read_text())

    papers.sort(key=lambda p: (STATUSES.index(p["status"]), p["number"]))

    tags, groups = [], []
    for gi, g in enumerate(taxonomy):
        idx = []
        for t in g["tags"]:
            idx.append(len(tags))
            tags.append(dict(id=t["id"], zh=t["zh"], en=t["en"], g=gi, count=t["count"], includes=t.get("includes", [])))
        groups.append(dict(id=g["id"], zh=g["zh"], en=g["en"], tags=idx))
    tag_index = {t["id"]: i for i, t in enumerate(tags)}
    for t in tags:
        children = [tag_index[c] for c in t.pop("includes")]
        if children:
            t["children"] = children

    area_counts = Counter(p["primary_area"] for p in papers if p["status"] == "active")
    # Area indices are part of bookmarked URLs. Keep them stable across refreshes.
    areas = list(area_order) or [a for a, _ in area_counts.most_common()]
    areas += sorted({p["primary_area"] for p in papers} - set(areas))
    area_index = {a: i for i, a in enumerate(areas)}

    rows, abstracts = [], []
    for p in papers:
        kws = "; ".join(k.strip() for k in p.get("keywords") or [] if k.strip())
        rows.append([
            p["id"], p["number"], p["title"].strip(), kws,
            area_index[p["primary_area"]], STATUSES.index(p["status"]),
            [tag_index[t] for t in assigned[p["id"]]],
            p.get("decision"),
        ])
        abstract = (p.get("abstract") or "").strip()
        if p.get("TLDR"):
            abstract += "\n\nTL;DR: " + p["TLDR"].strip()
        abstracts.append(abstract)

    (OUT / "abs").mkdir(parents=True, exist_ok=True)
    dump(OUT / "papers.json", rows)
    parts = write_lists(rows)
    for k in range(0, len(abstracts), SHARD):
        dump(OUT / "abs" / f"{k // SHARD}.json", abstracts[k:k + SHARD])

    shard_count = (len(rows) + SHARD - 1) // SHARD
    for path in (OUT / "abs").glob("*.json"):
        if path.stem.isdigit() and int(path.stem) >= shard_count:
            path.unlink()

    build_trends.main(papers)
    digest = hashlib.sha1((OUT / "papers.json").read_bytes())
    digest.update((OUT / "trends.json").read_bytes())
    digest.update(str(LIST_SIZE).encode())
    status_counts = Counter(p["status"] for p in papers)
    dump(OUT / "meta.json", dict(
        version=digest.hexdigest()[:10],
        built=date.today().isoformat(),
        snapshot=snapshot,
        decisionCounts=Counter(p["decision"] for p in papers if p.get("decision")),
        lists=parts,
        total=len(papers),
        statuses=STATUSES,
        statusCounts={s: status_counts[s] for s in STATUSES},
        areas=areas,
        areaCounts=[area_counts[a] for a in areas],
        groups=groups,
        tags=tags,
        shardSize=SHARD,
    ))
    stamp_assets()
    size = sum(f.stat().st_size for f in OUT.rglob("*.json")) / 1e6
    print(f"{len(rows)} papers, {len(tags)} tags, {shard_count} abstract shards, {size:.1f} MB total")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stamp-only", action="store_true", help="Refresh only JS and CSS hashes")
    if parser.parse_args().stamp_only:
        stamp_assets()
    else:
        build(json.loads((ROOT / "data" / "raw" / "papers.json").read_text()))
