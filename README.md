# MathChrono 🧮

A daily math quiz app built for kids. 40 questions, 2 min 15 s, every night.

Designed for a 5th grader learning multiplication and division tables progressively — one table per school test — while keeping last year's addition and subtraction fresh. Runs entirely in the browser with no backend or database required.

---

## Features

- **Timed quiz** — 40 questions in 2 min 15 s, shown all at once like the paper sheet; tap a cell to jump to it
- **The kid picks the level** — `/niveau` lists the 5e année tables and the 4e année addition/subtraction levels; the level of the week is preselected
- **Rappels** — each quiz is 30 new questions + 10 review questions from the other réussi levels of the same family (25 review for Table du 10 and Table du 0)
- **No duplicate questions** — `0×5` and `5×0` are the same fact; facts only repeat when a level is too small to fill the quiz
- **Custom numpad** — large tap-friendly numpad optimised for iPad (no native keyboard popup)
- **Weekly dashboard** — home screen shows this week's quiz count, best score, and average; resets every Friday at 17:00
- **Results history** — all past quizzes saved locally with score, time and level
- **Parent settings page** — mark tables as réussi at `/settings` (the Monday prompt does it too)
- **PWA ready** — can be added to the iPad/iPhone home screen for a full-screen app experience
- **Fully in French**

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Vue 3 + Vite |
| Styling | Tailwind CSS v4 |
| State | Pinia + `pinia-plugin-persistedstate` (localStorage) |
| Routing | Vue Router 4 |
| Hosting | Vercel (free static site) |
| Data | Hardcoded in source — no backend, no database |

---

## Project Structure

```
MathChrono/
├── frontend/
│   ├── src/
│   │   ├── data/
│   │   │   ├── levels.js          # 5e and 4e levels + quiz builder (new questions + rappels)
│   │   │   └── quiz.js            # Quiz length, duration, question text helpers
│   │   ├── stores/
│   │   │   └── appStore.js        # Pinia store — réussi levels, chosen level, results history
│   │   ├── views/
│   │   │   ├── HomeView.vue       # Dashboard with weekly stats
│   │   │   ├── QuizView.vue       # Live quiz with custom numpad
│   │   │   ├── ResultView.vue     # Score + answer breakdown after each quiz
│   │   │   ├── ResultsHistoryView.vue  # /results — full history table
│   │   │   └── SettingsView.vue   # /settings — mark tables as réussi
│   │   ├── router/index.js
│   │   ├── App.vue
│   │   ├── main.js
│   │   └── style.css
│   ├── public/
│   │   └── manifest.json          # PWA manifest
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── vercel.json                    # Vercel build + SPA routing config
├── DEPLOYMENT.md                  # Step-by-step deployment guide
└── README.md
```

---

## Levels

**5e année — multiplication et division** (school order). Each table mixes `n × k`, `n·k ÷ n`, `n·k ÷ k` and `n × _ = n·k`, with k from 0 to 10.

Table du 1 · Table du 2 · Table du 10 · Les jumeaux (k × k) · Table du 5 · Table du 0 · Table du 4 · Table du 3 · Table du 9 · Table du 6 · Table du 7 · Table du 8

A table becomes **réussi** when the Friday school test is passed (Monday prompt or `/settings`). The **level of the week** is the first table not yet réussi.

**4e année — addition et soustraction** (all réussi):

| Addition | Soustraction |
|---|---|
| +0 et +1, +2, les doubles, presque-doubles, amis de 10, +10, +9, jusqu'à 20 | −0 et −1, −2, les moitiés, amis de 10, −10, −9, jusqu'à 20 |

**Rappels** come only from the same family: a table never pulls addition or subtraction, and vice versa. With no other réussi level in the family, the quiz is 40 new questions.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 18 or later

### Run locally

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for production

```bash
cd frontend
npm run build
# Output is in frontend/dist/
```

---

## Routes

| Route | Description |
|---|---|
| `/` | Home — level of the week, weekly stats, start button |
| `/niveau` | Level picker |
| `/quiz` | Active quiz |
| `/result` | Score and answer review after a quiz |
| `/results` | Full quiz history |
| `/settings` | Parent page — mark tables as réussi |

---

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the full step-by-step guide.

**Short version:**
1. Push the repo to GitHub
2. Import into [Vercel](https://vercel.com) — no environment variables needed
3. Vercel reads `vercel.json` and deploys automatically
4. Share the URL with your child

> All quiz history is stored in the browser's `localStorage`. It persists across visits on the same device but does not sync between devices.

---

## iPad / Mobile

- Custom numpad replaces the native keyboard — no keyboard popup during quizzes
- `touch-action: manipulation` on all buttons eliminates the 300ms tap delay
- `maximum-scale=1.0` prevents accidental zoom
- PWA manifest included — open the site in Safari on iPad, tap **Share → Add to Home Screen** for a full-screen app experience
