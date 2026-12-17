# HuskyBoard: Setup Instructions

These steps take you from a fresh clone to a running HuskyBoard and a passing test suite. You
only need a terminal and a desktop browser (Chrome, Firefox, Edge, or Safari).

## Access / Hosting

HuskyBoard is not deployed to a public URL. Please run it locally with the steps below. It
takes about two minutes.

## Local Setup

### Prerequisites

| Tool    | Version                              | Check with |
| ------- | ------------------------------------ | ---------- |
| Node.js | **22.12 or later** (tested on 24.13) | `node -v`  |
| npm     | 10 or later (comes with Node.js)     | `npm -v`   |
| git     | any recent version                   | `git -v`   |

If you need Node.js, download the LTS version from https://nodejs.org/.

No database, backend, API key, or `.env` file is needed. HuskyBoard runs entirely in the
browser.

### 1. Clone and install

```bash
git clone https://github.com/OPstriker/HuskyBoard.git
cd HuskyBoard
npm ci
```

`npm ci` installs the exact dependency versions in `package-lock.json`. It takes under a
minute.

### 2. Start the app

```bash
npm run dev
```

The terminal prints:

```
  VITE v8.x.x  ready in ... ms

  ➜  Local:   http://localhost:5173/
```

Open **http://localhost:5173** in your browser. (If port 5173 is already in use, Vite picks
the next free port, so open the `Local:` URL the terminal prints.)

### 3. What you should see

- A navigation bar at the top with the **HuskyBoard** logo and three links: **Home**,
  **Browse Clubs**, and **Saved Events**.
- The Home page, titled **All Campus Events**: a filter sidebar on the left (Following and
  Tags) and a weekly calendar from Sunday to Saturday on the right.
- **The calendar opens on the current week.** The sample events are scheduled from
  **December 2 to December 19, 2026**. If the current week has no events, click the date
  range button above the calendar (it has a calendar icon), replace the date in the box with `12/09/2026`,
  and click **Go**. You can also use the **Previous week** / **Next week** arrows.

Press `Ctrl+C` in the terminal to stop the app.

### Optional: production build

```bash
npm run build
npm run preview
```

This type-checks and builds the app into `dist/`, then serves it at
**http://localhost:4173**.

## Running the Tests

Install the Playwright browser once (needed for the end-to-end tests):

```bash
npx playwright install chromium
```

Then run:

| Command             | What it runs                                                                  |
| ------------------- | ----------------------------------------------------------------------------- |
| `npm run test:all`  | **Everything**: unit tests, then end-to-end tests                             |
| `npm run test:unit` | Unit tests only (Vitest), about 5 seconds                                     |
| `npm run test:e2e`  | End-to-end tests only (Playwright). Builds the app and serves it on port 4173 |

See [Testing.md](Testing.md) for what each test covers and how to read the results.

Other checks:

```bash
npm run lint           # ESLint
npm run format:check   # Prettier
```

## Known Issues

- **Narrow windows hide the calendar.** On screens narrower than 1024 px (phones, small
  tablets, or a narrow browser window) the Home page shows "Calendar is not supported on
  mobile viewports" instead of the calendar. This is intentional (constraint CR-2). Widen the
  window to see the calendar. The other pages still work at any width.
- **The sample events are in December 2026.** See "What you should see" above for how to jump
  to those weeks. The tests fix the date themselves, so they pass on any day.
- **Port 4173 must be free for `npm run test:e2e`.** Playwright reuses whatever is already
  running on port 4173. If another app is using that port (for example, a leftover
  `npm run preview`), stop it first, or the tests will run against the wrong app.
- **Saved events and followed clubs are stored in your browser** (localStorage) and stay after
  a reload. To start fresh, clear the site data for `localhost` in your browser's settings, or
  open a private window.
- **Times are shown in your computer's time zone.** The sample events are in Boston time
  (EST), so they appear shifted if your computer uses a different time zone.
