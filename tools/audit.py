"""Independently audit gross geometry in a PlotCraft exported project JSON.
Usage: python3 tools/audit.py project.json
This checks rectangle arithmetic only, not structural or regulatory suitability.
"""
import argparse
import json
import math
from pathlib import Path

def audit(data):
    p = data["plan"]
    b = p["boundary"]
    rooms = p["rooms"]
    def positive(rect):
        return all(isinstance(rect[k], (int, float)) and not isinstance(rect[k], bool)
                   and math.isfinite(rect[k]) for k in ("x", "y", "w", "h")) and rect["w"] > 0 and rect["h"] > 0
    if not positive(b) or not rooms or not all(positive(r) for r in rooms):
        raise ValueError("Invalid rectangles")
    total = sum(r["w"] * r["h"] for r in rooms)
    area = b["w"] * b["h"]
    tolerance = 1e-7 * max(1, b["w"], b["h"])
    outside = [r["name"] for r in rooms if r["x"] < b["x"] - tolerance or r["y"] < b["y"] - tolerance or r["x"] + r["w"] > b["x"] + b["w"] + tolerance or r["y"] + r["h"] > b["y"] + b["h"] + tolerance]
    overlaps = []
    for i, a in enumerate(rooms):
        for c in rooms[i+1:]:
            if min(a["x"]+a["w"], c["x"]+c["w"])-max(a["x"], c["x"]) > tolerance and min(a["y"]+a["h"], c["y"]+c["h"])-max(a["y"], c["y"]) > tolerance:
                overlaps.append([a["name"], c["name"]])
    reconciled = math.isclose(total, area, rel_tol=1e-7, abs_tol=1e-7)
    return {"unit": p["unit"], "room_count": len(rooms), "room_area": total, "envelope_area": area, "outside": outside, "overlaps": overlaps, "area_reconciled": reconciled, "passed": reconciled and not outside and not overlaps}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    args = parser.parse_args()
    try:
        result = audit(json.loads(args.project.read_text(encoding="utf-8")))
    except (OSError, ValueError, KeyError, TypeError, OverflowError) as exc:
        parser.exit(2, f"Invalid project: {exc}\n")
    print(json.dumps(result, indent=2))
    return 0 if result["passed"] else 1

if __name__ == "__main__":
    raise SystemExit(main())
