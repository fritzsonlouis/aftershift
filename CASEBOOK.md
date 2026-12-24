# AfterShift investigation brief

[Dashboard](https://fritzsonlouis.github.io/aftershift/) · [Project overview](README.md)

## AS-02 · A quiet policy mismatch

**Decision** — Escalate for entitlement review. Data exposure remains unconfirmed.

| UTC, June 2026 | Observation | What it establishes |
| --- | --- | --- |
| June 7, 09:20 | Directory assigns auditor | Expected rights include read only. |
| June 8, 09:20 | Managed device signs in over SSH | The remote session succeeded. The record does not identify the person at the keyboard. |
| June 8, 09:22 | Reporting service returns 200 for export | The simulated service accepted an action outside policy. The response does not show contents or bytes delivered. |

**Competing explanations.** A cached entitlement, an approved exception or incorrect role mapping might explain the mismatch. The fictional follow-up identifies a cached grant. The three observations alone cannot distinguish those causes.

**Handoff.** Request the effective grant at the event time, the role-change record and the application request identifier. Check the export job result before estimating exposure. Preserve the original evidence and record who approved any action. In a controlled test, refresh the entitlement, confirm that export is blocked and verify that ordinary reading still works.

## A second path through the evidence

AS-04 has a blocked export after a recent recovery. A denial can show that one control worked while the account owner still disputes the session. Verify recovery with the owner through a previously established channel. Avoid asking the person to repeat sensitive details. Record the verification result and reference the case ID.

AS-03 has a successful export after multiple failures and recovery. The analyst has export rights. The fictional owner confirms the task. A policy violation and a suspicious sign-in are separate questions.

## Rule design

| Observation | Points | Reason |
| --- | ---: | --- |
| Out-of-role request returned 200 | 5 | Direct policy mismatch |
| Out-of-role request returned 403 | 2 | Attempt blocked, intent unclear |
| Recovery in the preceding 30 minutes | 2 | Check who initiated the recovery |
| At least three failures in the preceding five minutes | 1 | Context that can also reflect user error |
| Unmanaged device | 1 | Device assurance is limited |

The two response rules are mutually exclusive. Time windows include both endpoints. Each recipe produces one directory event, one login and one request. Failures are spaced 30 seconds apart. The query groups by synthetic session ID. It does not infer identity from a shared network address. Device state and role are assumed trustworthy for this exercise. Channel alone adds no points.

## Where the model can fail

- **Service boundaries.** A gateway can authenticate a session while the application uses stale permissions. Check the application decision separately from the directory change. Device labels do not establish hardware integrity.
- **Privacy.** Use only invented case IDs. The published page embeds every field needed for review. Collapsing an outcome hides it visually only. Never add live logs, reset tokens, personal identifiers or private records.
- **Software assurance.** The builder rejects unsupported fields, duplicate sessions and invalid ranges. SQLite receives bound values. The generator escapes opening angle brackets in embedded JSON and the interface inserts case text with textContent. A modified template remains executable code. Review source changes before rebuilding.
- **Evidence quality.** Missing records, clock drift, multiple roles, temporary exceptions and incomplete event delivery are outside this model. An absent recovery event means none was supplied.
- **Measurement.** A review is one session scoring at least the threshold. Recall divides caught escalations by all labeled escalations. False alarms count flagged sessions labeled for closure. The set deliberately includes difficult examples. It cannot support prevalence estimates or comparisons of VPN and SSH safety.

## Repeatable experiment

Keep outcomes fixed. Change AS-09 recovery from 30 to 31 minutes in a local copy of cases.csv, rebuild, and inspect its score. The score falls from three to one. The owner still disputes the session. This shows how a one-minute timing difference can change triage without changing the underlying event. Restore the original value and rebuild before running the baseline checks.

For a larger evaluation, freeze the rules before collecting a separate test set. Have two reviewers independently label sessions without seeing scores. Resolve disagreements, track missed cases by reason and compare the workload with available review capacity.
