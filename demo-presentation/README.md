# WIJHA — Demo Presentation

Assets for presenting the WIJHA career-guidance app.

## Walkthrough recording

![WIJHA demo walkthrough](./wijha-demo-walkthrough.gif)

Two formats are provided:

- `wijha-demo-walkthrough.mp4` — H.264 video (smaller, best for slides/players).
- `wijha-demo-walkthrough.gif` — animated GIF (inline preview above).

Both are the same screen recording of the **live demo mode**
(`/demo`), captured on the production deployment
(https://wijha-frontend-five.vercel.app). It shows the five main screens the
authenticated `/spaces` experience also uses:

1. **Tableau de bord** — overview stats (average grade, careers explored, best
   match, goals) with live charts.
2. **Carrières** — recommended careers with compatibility scores.
3. **Bulletins** — latest report-card results per subject.
4. **Objectifs** — goal progress and monthly cohort achievement.
5. **Assistant** — the guidance chat with suggested questions.

> Demo mode uses shared, fictional data and a scripted assistant. The signed-in
> `/spaces` experience uses the same UI with the student's real data and the
> Gemini-powered assistant.

## Test account for `/spaces`

A confirmed demo student account exists for the authenticated experience at
https://wijha-frontend-five.vercel.app/sign-in.

> Credentials are **not** stored in this repository. Ask the project maintainer
> for the test login, or create a new account from the sign-up page.
