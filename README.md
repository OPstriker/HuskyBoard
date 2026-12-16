# HuskyBoard

HuskyBoard is a web-based bulletin board for Northeastern campus events, organized around
when events happen. Students can browse campus events on a weekly calendar, filter them by
followed clubs or tags, save the events they care about, download events to their calendar
(.ics), and browse and follow Northeastern clubs.

HuskyBoard runs entirely in the browser. There is no backend and no login: club and event
data comes from JSON stub data, and saved events and followed clubs are stored in the
browser's local storage.

## Documentation

| File                               | Contents                                                        |
| ---------------------------------- | --------------------------------------------------------------- |
| [README.md](README.md)             | Project overview, setup, scripts, and project structure         |
| [Instructions.md](Instructions.md) | How to use HuskyBoard, task by task                             |
| [Testing.md](Testing.md)           | How to run the tests, current results, and requirement coverage |
| [Changelog.md](Changelog.md)       | What changed in each merged pull request                        |
| [tests/README.md](tests/README.md) | Test directory structure and the full requirement tables        |

## Team

Team 3, CS3484

- Alayna Fu
- Motto Sereeyothin
- Ashley Yoon
- Gulnas Moshkovich
- Sanjith Sunil

## Features

| Screen       | Route              | What it does                                                                                                                                                                              | Status |
| ------------ | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Home         | `/`                | "All Campus Events" weekly calendar with previous/next week arrows, a Today button, a date picker, save buttons on event cards, hover previews, and a filter sidebar (Following and Tags) | Built  |
| Event Page   | `/events/:eventId` | Club (with Follow button), date, time, location, poster, description and tags, plus Save and Download (.ics) buttons with confirmation messages                                           | Built  |
| Saved Events | `/saved`           | The student's saved events, most recently saved first, with remove buttons and an empty state                                                                                             | Built  |
| Browse Clubs | `/clubs`           | Searchable list of clubs with Follow buttons and a Followed Clubs sidebar                                                                                                                 | Built  |
| Club Profile | `/clubs/:clubId`   | A club's picture, name, description and Follow button, its upcoming events, and its past events in a collapsible section, with a Back button                                              | Built  |

Every page shares a navigation bar with labeled links to Home, Browse Clubs and Saved
Events, and the current page is highlighted. Clickable controls show a tooltip on hover.

The app uses a shared theme (`src/theme.ts`) with Northeastern red as its main color and the
Figtree font, which is bundled with the app so it loads offline. Each event tag has its own
color (`src/utils/tagColors.ts`), used for tag badges, the side stripe on calendar cards and
the filter sidebar.

The weekly calendar needs a window at least 1024px wide. On smaller screens the Home page
shows a "Calendar is not supported on mobile viewports" message, while the other pages stay
usable.

## Tech Stack

- TypeScript and React, built with Vite
- Chakra UI (components), React Router (routing), react-icons (Tabler and Phosphor icon
  sets)
- Figtree font, bundled through `@fontsource-variable/figtree`
- Zustand (state management, with its persist middleware for local storage)
- Vitest (unit tests) and Playwright (end-to-end tests)
- ESLint (linting) and Prettier (formatting)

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

`npx playwright install chromium` downloads the browser used by the end-to-end tests. It is
only needed to run `npm run test:e2e` or `npm run test:all`.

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

## Scripts

| Command                | Description                                |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Start the development server               |
| `npm run build`        | Type-check and build the app into `dist/`  |
| `npm run preview`      | Serve the production build locally         |
| `npm test`             | Run unit tests in watch mode               |
| `npm run test:unit`    | Run unit tests once                        |
| `npm run test:e2e`     | Build the app and run the end-to-end tests |
| `npm run test:all`     | Run unit tests, then end-to-end tests      |
| `npm run lint`         | Lint the project with ESLint               |
| `npm run format`       | Format the project with Prettier           |
| `npm run format:check` | Check formatting without changing files    |

See [Testing.md](Testing.md) for test results and requirement coverage.

## Architecture

Components + Flux: React components build the UI, and Zustand stores hold the data. Any
component can read a store or call its actions, and components re-render when the data they
read changes.

| Layer      | Location                  | Responsibility                                                                                                                                                                                       |
| ---------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Types      | `src/types/`              | `CampusEvent`, `Club`, `SavedEvent`, `Student`                                                                                                                                                       |
| Seed data  | `src/data/`               | JSON stub data for clubs and events                                                                                                                                                                  |
| Stores     | `src/stores/`             | `useEventStore` and `useClubStore` (seeded from the JSON), `useStudentStore` (saved events and followed clubs, persisted to local storage), `useUiStore` (selected week and filters, in memory only) |
| Selectors  | `src/stores/selectors.ts` | Pure functions that derive which events the calendar shows for the selected week and filters, and split a club's events into upcoming and past for its profile                                       |
| Theme      | `src/theme.ts`            | Chakra UI theme: brand colors, fonts and page background                                                                                                                                             |
| Routes     | `src/routes/`             | The route tree and path helpers (`eventPath`, `clubPath`)                                                                                                                                            |
| Layout     | `src/layouts/`            | `DefaultLayout`: the navbar, the current page, and the toast messages                                                                                                                                |
| Pages      | `src/pages/`              | One component per screen, plus "Event not found", "Club not found", "Page not found" and route error pages                                                                                           |
| Components | `src/components/`         | Reusable UI: calendar, event card, hover preview, event poster, date picker, filter sidebar, club card, Follow button, tag badge, navbar, tooltip                                                    |
| Utilities  | `src/utils/`              | Week and calendar date helpers, `.ics` file generation, fuzzy club search, tag colors, toast setup                                                                                                   |

Saved events and followed clubs persist across sessions. The selected week and filters
persist while moving between pages but reset when the app is reopened.

## Project Structure

```
HuskyBoard/
├── public/
│   ├── clubs/            Club logos, referenced by logoUrl in clubs.json
│   └── events/           Event posters, referenced by posterUrl in events.json
├── src/
│   ├── components/       Reusable UI components
│   ├── data/             clubs.json and events.json (seed data)
│   ├── layouts/          DefaultLayout (navbar + page)
│   ├── pages/            One component per route
│   ├── routes/           Route tree and path helpers
│   ├── stores/           Zustand stores and selectors
│   ├── types/            Shared TypeScript types
│   ├── utils/            Date, .ics, search, tag color and toast helpers
│   ├── theme.ts          Chakra UI theme (colors and fonts)
│   └── main.tsx          App entry point (font, Chakra provider and router)
└── tests/
    ├── unit/             Vitest unit tests
    ├── e2e/              Playwright end-to-end tests
    └── utils/            Test helpers
```

## Seed Data

`src/data/clubs.json` holds 11 Northeastern clubs and `src/data/events.json` holds 14
events, using names, descriptions and event details from the clubs' Instagram pages. Each
club's logo is stored in `public/clubs/` and each event's poster in `public/events/`, and
they are referenced by path (for example `"/clubs/kasa.jpg"` or
`"/events/kasa-hwachae-night.png"`), so images load without an internet connection. Three
clubs (Sigma Psi Zeta, CASE Northeastern and Council for University Programs) have no
events, so they appear on Browse Clubs and their profiles show "No upcoming events."

Each entry must match the types in `src/types/index.ts`. `tests/unit/seedData.test.ts`
checks that ids are unique, that every event belongs to a club that exists, and that every
event's end time is after its start time.

Event dates are fixed between December 2 and December 19, 2026. The calendar opens on the
current week, so after December 19, 2026 it opens on an empty week; use the date picker or
arrows to go back to December 2026.

## Known Limitations

- The weekly calendar is not available below 1024px wide.
- Event dates are fixed in December 2026 (see Seed Data).
- If an event has no `posterUrl`, the event page and hover preview show a generated flyer
  built from the event's title, club and date. Every event in the current seed data has a
  poster.
- Some end-to-end tests fail and five are placeholders. See [Testing.md](Testing.md).
