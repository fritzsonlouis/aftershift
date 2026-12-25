"""Build a deterministic, offline investigation from fictional session recipes."""
import csv
import json
import re
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FIELDS = "case role channel device failures recovery_minutes action status previous_role".split()
POLICY = {"auditor": {"read"}, "analyst": {"read", "export"}}


def number(value, limit):
    if not re.fullmatch(r"[0-9]{1,3}", value) or int(value) > limit:
        raise ValueError("Invalid count or interval")
    return int(value)


def expand(row):
    if set(row) != set(FIELDS) or None in row.values():
        raise ValueError("Invalid columns")
    key, role, channel, device, failures, minutes, action, status, previous = (
        row[field] for field in FIELDS)
    if not (re.fullmatch(r"AS-[0-9]{2}", key) and role in POLICY
            and (not previous or previous in POLICY and previous != role)
            and channel in ("VPN", "SSH") and device in ("managed", "unmanaged")
            and action in ("read", "export") and status in ("200", "403")):
        raise ValueError("Unknown session value")
    count = number(failures, 20)
    start = datetime(2026, 6, 8, 9, 0, tzinfo=timezone.utc) + timedelta(minutes=int(key[-2:])*10)
    events = []

    def record(seconds, source, kind, detail):
        stamp = (start + timedelta(seconds=seconds)).isoformat()
        events.append((key, stamp, source, kind, detail))

    if previous:
        record(-86400, "Directory", "previous", previous)
    record(-86400, "Directory", "role", role)
    if minutes:
        record(-60 * number(minutes, 720), "Help desk", "recovery", "Account recovery completed")
    for n in range(count, 0, -1):
        record(-30*n, channel, "failure", "Sign-in failed")
    record(0, channel, "login", device)
    record(120, "Reports", action, status)
    return events


QUERY = """
WITH login AS (
  SELECT session, CAST(strftime('%s',stamp) AS INTEGER) AS t, source, detail AS device
  FROM events WHERE kind='login'
)
SELECT l.session, l.source, l.device,
       max(e.kind='recovery' AND l.t-CAST(strftime('%s',e.stamp) AS INTEGER) BETWEEN 0 AND 1800),
       sum(e.kind='failure' AND l.t-CAST(strftime('%s',e.stamp) AS INTEGER) BETWEEN 0 AND 300),
       max(CASE WHEN e.kind='role' THEN e.detail END),
       max(CASE WHEN e.kind IN ('read','export') THEN e.kind END),
       max(CASE WHEN e.kind IN ('read','export') THEN e.detail END)
FROM login l JOIN events e ON e.session=l.session
GROUP BY l.session ORDER BY l.session
"""


def investigate(rows):
    db = sqlite3.connect(":memory:")
    try:
        db.execute("CREATE TABLE events(session, stamp, source, kind, detail)")
        seen = set()
        for row in rows:
            events = expand(row)
            if row["case"] in seen:
                raise ValueError("Duplicate case")
            seen.add(row["case"])
            db.executemany("INSERT INTO events VALUES(?,?,?,?,?)", events)
        result = []
        for key, channel, device, recent, failures, role, action, status in db.execute(QUERY):
            signals = {}
            mismatch = action not in POLICY[role]
            if mismatch:
                if status == "200":
                    signals["App allowed an action outside the role"] = 5
                else:
                    signals["App blocked an action outside the role"] = 2
            if recent:
                signals["Recovery within 30 minutes"] = 2
            if failures >= 3:
                signals["3+ failures within 5 minutes"] = 1
            if device == "unmanaged":
                signals["Unmanaged device"] = 1
            timeline = db.execute(
                "SELECT stamp,source,kind,detail FROM events WHERE session=? ORDER BY stamp,rowid",
                (key,)).fetchall()
            if mismatch and status == "200":
                follow = "Check the permissions in effect at the time. Look up the export job to see whether it delivered a file."
            elif recent:
                follow = "Contact the owner through a known number. Ask whether they recovered the account and signed in."
            elif mismatch:
                follow = "Check for a saved link or an old menu option. Look for a later export that succeeded."
            else:
                follow = "Check the work order. Did the person need this report for the task?"
            result.append(dict(id=key, role=role, channel=channel, device=device,
                               action=action, status=status, signals=signals,
                               score=sum(signals.values()), timeline=timeline, follow=follow))
        return sorted(result, key=lambda r: -r["score"])
    finally:
        db.close()


def build():
    with (ROOT / "cases.csv").open(newline="", encoding="utf8") as f:
        rows = csv.DictReader(f, strict=True)
        if rows.fieldnames != FIELDS:
            raise ValueError("Invalid header")
        cases = investigate(rows)
    labels = json.loads((ROOT / "outcomes.json").read_text(encoding="utf8"))
    if not cases or set(labels) != {c["id"] for c in cases}:
        raise ValueError("Missing or extra outcome")
    for case in cases:
        flag, note = labels[case["id"]]
        if type(flag) is not bool or not isinstance(note, str):
            raise ValueError("Invalid outcome")
        case.update(expected=flag, note=note)
    payload = json.dumps(cases, indent=2).replace("<", r"\u003c")
    template = (ROOT / "dashboard.html").read_text(encoding="utf8")
    return (template.replace("__STYLE__", (ROOT / "style.css").read_text(encoding="utf8"))
            .replace("__SCRIPT__", (ROOT / "dashboard.js").read_text(encoding="utf8"))
            .replace("__CASES__", payload))


if __name__ == "__main__":
    (ROOT / "docs").mkdir(exist_ok=True)
    (ROOT / "docs/index.html").write_text(build(), encoding="utf8")
