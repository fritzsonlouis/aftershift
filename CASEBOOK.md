# AfterShift field notes

[Open AfterShift](https://fritzsonlouis.github.io/aftershift/) · [Project overview](README.md)

These notes reveal the first three outcomes. Try the cases first if you want to make your own call.

## AS-02 · The export that should have stopped

| Time in UTC | What the system recorded | What we know |
| --- | --- | --- |
| June 7, 09:20 | The directory changed the role from analyst to auditor. | The person should still be able to read reports. Export permission should end. |
| June 8, 09:20 | A managed device signed in over SSH. | The session opened. We still don’t know who was at the keyboard. |
| June 8, 09:22 | The app accepted an export request and returned HTTP 200. | The app allowed an action outside the current role. We don’t know whether a file was delivered. |

**Escalate.** The sign-in looks ordinary. The reason to investigate is the gap between the directory and the app.

An approved exception could explain the request. The app could also be using an old copy of the permissions. The follow-up in this exercise confirms the second explanation.

### What I’d put in the ticket

> The account changed to auditor on June 7. The next day the app accepted an export request. Please preserve the request and job records, check which permissions the app used at 09:22 UTC and confirm whether the job delivered a file. After correcting access, verify that reading still works and exporting is blocked.

## AS-03 and AS-04 · Same score, different decisions

**AS-03** earned two points for recent account recovery, one for failed attempts and one for an unmanaged device. The analyst confirmed the recovery and the scheduled export. A loaner computer explained the device. Close the case.

**AS-04** earned two points for recent recovery and two for a blocked export. The owner never requested recovery. Escalate even though the export failed. A useful first question on a call to a known number is “Did you ask for help getting back into your account today?”

## How a case earns points

| Signal | Points |
| --- | ---: |
| The app accepted an action outside the role | 5 |
| The app blocked an action outside the role | 2 |
| Account recovery occurred within 30 minutes before sign-in | 2 |
| At least three sign-in attempts failed in the preceding five minutes | 1 |
| The device was unmanaged | 1 |

Only one of the first two rows can apply. Both time windows include the cutoff. A session scores at most nine points. Set the cutoff to ten to see what happens when no alerts fire.

A **caught** case needed investigation and triggered an alert. A **missed** case needed investigation and went unflagged. A **false alarm** triggered an alert and was later closed. A **routine** case was closed without triggering an alert.

At four points, the rules catch three of the five cases that needed investigation. That gives 60% recall. Follow-up findings determine these counts. Your choices let you practice making the call with less information.

## A one-minute experiment

In a local copy of [cases.csv](cases.csv), change the recovery interval for AS-09 from 30 to 31. Rebuild with `python3 investigate.py` and reopen the page. The score drops from three to one. The owner still disputes the session. Restore the original value and rebuild before running the baseline tests.

## Limits of the exercise

Each case has one role assignment, one successful sign-in and one report request. A previous role is supplied only when a change is known. Failed attempts are spaced 30 seconds apart. The simulation links events by case ID and assumes the clocks agree. VPN and SSH describe the connection. Neither adds points.

The 12 examples were chosen to test specific decisions. They cannot tell us how often incidents occur or which remote connection is safer. A real evaluation would need separate cases, independent reviewers and a record of disagreements.
