# AfterShift

Yesterday, an analyst became an auditor. Today, the reporting app still accepts their export requests. Would you escalate?

**[Review the first case](https://fritzsonlouis.github.io/aftershift/)** · [Read the investigation notes](CASEBOOK.md)

AfterShift is a short exercise in reading access logs. You get 12 fictional cases, a two-line access policy and a decision to make. Each case ends with a detail the logs alone couldn’t tell you.

| Role | Read a report | Export a report |
| --- | --- | --- |
| Analyst | Yes | Yes |
| Auditor | Yes | No |

## Start with three cases

1. **AS-02** — Check the role change against the app’s response. Choose **Escalate** or **Close case** to see what happened.
2. **AS-03** — Several attempts failed before the person signed in. What would you ask the account owner?
3. **AS-04** — The app blocked the export. Does that settle the question of who signed in?

Your decisions stay in the tab until you reload. You can change a decision without counting the same case twice.

## What does one point cost?

Open **Test alert rules** and select **Missed**. At four points, two cases slip through. Lower the cutoff to three, then look at **False alarms**.

| Cutoff | Cases to review | Caught out of 5 | Missed | False alarms |
| --- | ---: | ---: | ---: | ---: |
| 5 | 2 | 2 | 3 | 0 |
| 4 | 4 | 3 | 2 | 1 |
| 3 | 7 | 5 | 0 | 2 |

Three extra reviews catch two disputed sign-ins. The third turns out to be an old bookmark. The [case brief](CASEBOOK.md) explains each rule and why these numbers apply only to this exercise.

## Run it offline

Download the repository and open **docs/index.html** in a browser. Everything the exercise needs is in that file.

## Change a case

[**cases.csv**](cases.csv) sets up the events. [**investigate.py**](investigate.py) checks the inputs, builds a timeline and uses SQLite to count events around each sign-in. It scores the evidence before loading the separate [follow-up notes](outcomes.json).

The builder combines the [page](dashboard.html), [styles](style.css), [interactions](dashboard.js) and fictional records into the published file. Edit the source files and rebuild from the repository root with Python 3.10 or newer.

```sh
python3 investigate.py
python3 -m unittest -v
node test_dashboard.js
```

Windows users can use `py` in place of `python3`. The last command uses Node.js 18+ to test the interface logic. Neither test suite requires extra packages.

Use invented data only. The page includes the full dataset and every outcome. It never signs in to an account or changes anyone’s access.

[Revision history](CHANGELOG.md) · [Fritzson Louis](https://github.com/fritzsonlouis)
