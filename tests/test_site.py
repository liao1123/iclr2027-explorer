"""Check the published files without downloading a second copy of the dataset."""

import hashlib
import json
import re
import unittest
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
DATA = DOCS / "data"


class PublishedSite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.meta = json.loads((DATA / "meta.json").read_text())
        cls.rows = json.loads((DATA / "papers.json").read_text())
        cls.trends = json.loads((DATA / "trends.json").read_text())

    def test_decisions(self):
        statuses = self.meta["statuses"]
        counts = Counter(statuses[r[5]] for r in self.rows)
        decisions = Counter(r[7] for r in self.rows if r[7])
        self.assertEqual(len({r[0] for r in self.rows}), len(self.rows))
        self.assertEqual(len(self.rows), self.meta["total"])
        self.assertEqual(counts, self.meta["statusCounts"])
        self.assertEqual(decisions, self.meta["decisionCounts"])
        self.assertTrue(all((statuses[r[5]] == "active") == bool(r[7]) for r in self.rows))
        self.assertEqual(decisions, {"Accept": 10876, "Conditional Accept": 19, "Reject": 22056})
        self.assertEqual(counts, {"active": 32951, "withdrawn": 7561, "desk_rejected": 2250})

    def test_areas_tags_and_trends(self):
        active = [r for r in self.rows if self.meta["statuses"][r[5]] == "active"]
        self.assertEqual(len(active), self.trends["n"])
        self.assertEqual(len(active), sum(self.trends["timeline"]["counts"]))
        areas = Counter(r[4] for r in active)
        self.assertEqual(self.meta["areaCounts"], [areas[i] for i in range(len(self.meta["areas"]))])
        tags = self.meta["tags"]
        assignments = json.loads((ROOT / "data/tags.json").read_text())
        self.assertEqual(assignments, {r[0]: [tags[i]["id"] for i in r[6]] for r in self.rows})
        counts = Counter(i for r in active for i in r[6])
        self.assertEqual([t["count"] for t in tags], [counts[i] for i in range(len(tags))])
        for item in self.trends["groups"]:
            group = set(item["tags"])
            n = sum(not group.isdisjoint(assignments[r[0]]) for r in active)
            self.assertEqual(item["value"], round(100 * n / len(active), 1))

    def test_status_lists_and_abstract_offsets(self):
        order = ["accept", "conditional_accept", "reject", "withdrawn", "desk_rejected"]
        html = (DOCS / "index.html").read_text()
        self.assertEqual(re.findall(r'type="radio" name="status" value="([^"]+)"', html), order)
        self.assertEqual(set(self.meta["lists"]), set(order))
        seen = set()
        for key, files in self.meta["lists"].items():
            for name in files:
                for row in json.loads((DATA / "lists" / name).read_text()):
                    index = row[-1]
                    self.assertNotIn(index, seen)
                    seen.add(index)
                    self.assertEqual(row[:-1], self.rows[index])
                    self.assertRegex(row[0], r"^[a-zA-Z0-9_-]+$")
                    result = row[7] or self.meta["statuses"][row[5]]
                    self.assertEqual(result.lower().replace(" ", "_"), key)
        self.assertEqual(seen, set(range(len(self.rows))))

    def test_shards_and_assets(self):
        size = self.meta["shardSize"]
        shards = sorted((DATA / "abs").glob("*.json"), key=lambda path: int(path.stem))
        self.assertEqual(len(shards), (len(self.rows) + size - 1) // size)
        for i, path in enumerate(shards):
            self.assertEqual(path.stem, str(i))
            self.assertEqual(len(json.loads(path.read_text())), min(size, len(self.rows) - i * size))
        for page, script in [("index.html", "app.js"), ("trends.html", "trends.js")]:
            html = (DOCS / page).read_text()
            for name in [script, "style.css"]:
                version = hashlib.sha1((DOCS / name).read_bytes()).hexdigest()[:10]
                self.assertIn(f'"{name}?v={version}"', html)
