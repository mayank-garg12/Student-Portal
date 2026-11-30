# Student Portal

AI-native university portal — academics, attendance, AI tutoring and campus operations in one system. Split marketing + sign-in on the public page, with student, faculty and admin dashboards behind the gate.

## Run

```bash
cd "C:\Users\ADITYA GOYAL\OneDrive\Desktop\Student_Portal"
npm install
npm run dev      # local dev server
npm run build    # typecheck + production build
```

## Routes

| Route | What it is |
| --- | --- |
| `/` | Product journey: hero with sign-in card → Understand → Live dashboard → How work flows → Capabilities → Trust → Final CTA → Footer |
| `/demo` | Full-screen product shell: sidebar, topbar, student overview, courses, attendance, AI assistant, inbox/activity, documents |
| `/sign-in` | Split marketing + sign-in page |
| `/privacy`, `/terms` | Privacy Policy and Terms of Service |
| `/trust`, `/privacy-policy` | Redirects to `/#trust` and `/privacy` |

Sign-in buttons open the portal at `/demo` (local demo auth; no external OAuth).

## Design system

- Light by default with dark and system modes (`student-portal.theme` in localStorage).
- Tokens in `src/index.css`: `bg #f4f5f7`, `fg #09090b`, `muted #71717a`, `border #e4e4e7`, `card #fff`, `panel #fafafa`, `accent #1d4ed8`, semantic `ok #15803d` / `warn #b45309` / `err #b91c1c`. Dark: `bg #09090b`, `card #111113`, `border #27272a`.
- Geist Variable, tight display tracking, 10–12px radii, soft shadows.

## Motion

Scroll fade + translate reveals, staggered sequences, connected section flow, hover elevation, subtle parallax. Live demos tick via visibility-gated intervals. `prefers-reduced-motion` is respected.

## Source map

- `src/pages/` — `Landing`, `Demo`, `SignIn`, `Legal`
- `src/components/product/` — `Nav`, `Footer`, `Hero`, `SignInCard`, `StatusStrip`, `Understand`, `DashboardDemo`, `DashboardParts`, `WorkflowDemo`, `Capabilities`, `Trust`, `FinalCta`, `ActivityFeed`, `ui`, `data`
- `src/components/product/shell/` — `Panels`, `Thread`
- `src/motion/` — `primitives` and `hooks`
