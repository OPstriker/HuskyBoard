# HuskyBoard

HuskyBoard is a web-based bulletin board for Northeastern campus events, organized around
when events happen. Students can browse campus events by day on a weekly calendar, filter
them by followed clubs or tags, save the events they care about, download events to their
calendar (.ics), and browse and follow Northeastern clubs.

HuskyBoard runs entirely in the browser. There is no backend and no login: club and event
data is supplied by stub data, and saved events and followed clubs are stored in local
storage.

## Team

Team 3, CS3484

- Alayna Fu
- Motto Sereeyothin
- Ashley Yoon
- Gulnas Moshkovich
- Sanjith Sunil

## Tech Stack

- TypeScript and React, built with Vite
- Vitest (unit tests) and Playwright (end-to-end tests)
- ESLint for linting

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 22 or later (includes npm)

### Install

```bash
git clone https://github.com/OPstriker/HuskyBoard.git
cd HuskyBoard
npm install
npx playwright install chromium
```

### Run the development server

```bash
npm run dev
```

Then open http://localhost:5173 in your browser.

### Build for production

```bash
npm run build
npm run preview
```

## Tests

| Command | Description |
|---|---|
| `npm test` | Run unit tests in watch mode |
| `npm run test:unit` | Run unit tests once |
| `npm run test:e2e` | Build the app and run end-to-end tests |
| `npm run test:all` | Run all tests |

See [tests/README.md](tests/README.md) for the test directory structure and how each
test corresponds to the requirements in Part 4 of our report.

## Linting

```bash
npm run lint
```