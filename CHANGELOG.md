# AfterShift revisions

## December 24, 2026 · 1.1

- Open on AS-02 and show the previous role alongside the new assignment. The transfer adds no points.
- Separate individual decisions from rule evaluation. Keep choices in memory and count each reviewed case once.
- Show the follow-up after a decision. Link each row in the alert comparison to the original evidence.
- Split the page source into HTML, CSS and JavaScript. Keep the published page self-contained.
- Verify with `python3 -m unittest -v` and `node test_dashboard.js`. At four points expect four alerts, two misses and one false alarm. At three points expect seven alerts, zero misses and two false alarms.

A second request in one session would require a request identifier and a decision about counting repeated attempts. The current query assumes a single request per case.

## December 23, 2026 · 1.0

[Original release](https://github.com/fritzsonlouis/aftershift/tree/c156eec7cf8b2695243cc27f9f50e5156882353f) · Added the synthetic event generator, SQLite query, interactive dashboard, evaluation cases and tests.
