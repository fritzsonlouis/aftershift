# AfterShift

**When an analyst becomes an auditor, can they still export reports?**

A change in the directory looks complete. A day later the reporting service accepts an export from an auditor. AfterShift lets you trace what happened and decide which sessions deserve investigation.

[**Open the interactive investigation**](https://fritzsonlouis.github.io/aftershift/) · [Read the case brief](CASEBOOK.md) · [Review the rules](investigate.py)

## Try it in two minutes

1. Start with **AS-02**. A managed device, a clean sign-in and a successful request look routine. Compare the request with the role. What would you verify before calling this a data exposure?
2. Compare **AS-03** with **AS-04**. Both score four. Reveal each outcome to see why an approved action can be benign and a blocked action can still deserve attention.
3. Choose **Missed** at threshold 4. Inspect both sessions, then lower the threshold to 3. Switch to **False alarms** to see the cost of that choice.

## Is the extra review worth it?

| Alert threshold | Reviews | Escalations caught | False alarms | Missed | Recall |
| --- | ---: | ---: | ---: | ---: | ---: |
| 5 | 2 | 2 of 5 | 0 | 3 | 40% |
| 4 | 4 | 3 of 5 | 1 | 2 | 60% |
| 3 | 7 | 5 of 5 | 2 | 0 | 100% |

Lowering the threshold from four to three adds three reviews. Two catch disputed sessions and one follows a harmless saved link. If only four reviews fit in a shift, which additional evidence would help you choose?

These are 12 hand-designed scenarios with five fictional escalations. The figures describe this exercise only. The labels include facts discovered during follow-up and are kept out of the scoring query.

## Run locally

Download the repository and open [docs/index.html](docs/index.html) from disk. The generated page works offline. No accounts, services or packages are required.

Rebuild with Python 3.10+ and run the checks from the repository root. The optional dashboard logic test uses Node.js 18+.

```sh
python3 investigate.py
python3 -m unittest -v
node test_dashboard.js
```

On Windows, replace `python3` with `py`.

## How it works

| Layer | What it does |
| --- | --- |
| [Fictional sessions](cases.csv) | Specify role, device, remote channel, recovery timing, failed attempts and a report request. |
| [Python and SQLite](investigate.py) | Validate inputs, generate UTC events, correlate by session, compare observed behavior with policy and explain each score. |
| [Analyst interface](dashboard.html) | Show the evidence before the outcome. Filter the queue, change the threshold and see the review burden. |
| [Outcome key](outcomes.json) | Supply follow-up findings for evaluation after scoring. |
| [Checks](test_investigate.py) | Cover boundary times, malformed records, policy decisions, isolation and reproducible output. [Dashboard checks](test_dashboard.js) exercise the generated script with a minimal DOM. |

## Scope and revisions

Independent simulation by Fritzson Louis. All records are invented. VPN and SSH are event labels. The exercise makes no network connections, changes no permissions and collects no user information. Anyone with the page can inspect its embedded cases and outcomes. Use fictional inputs only.

**December 23, 2026 · v1.0** — Added the event generator, correlation query, review dashboard, evaluation cases and tests. A useful next experiment is to model a second request after a blocked export. That requires an explicit request identifier and a rule for counting multiple requests in a session.
