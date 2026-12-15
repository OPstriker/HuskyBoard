# HuskyBoard: Testing Guide

This guide explains what HuskyBoard's automated tests cover, how to run them, and how to read
the results. Every requirement below comes from **Part 4 of our Requirements Specification**
(CS3484 Final Project, Team 3: HuskyBoard). The specification's tables don't number the
requirements, so we numbered them in the order they appear there (FR-1 to FR-10, DR-1 to DR-4,
IR-1, CR-1 to CR-3). Every test name starts with the ID of the requirement it checks.

## How to Run the Tests

These commands match [Instructions.md](Instructions.md). Run them from the repository root
after `npm ci`.

```bash
npx playwright install chromium   # once, before the first end-to-end run
npm run test:all                  # unit tests, then end-to-end tests
```

| Command             | What it runs                                                                  |
| ------------------- | ----------------------------------------------------------------------------- |
| `npm run test:all`  | Unit tests, then end-to-end tests                                             |
| `npm run test:unit` | Unit tests only (Vitest), once                                                |
| `npm test`          | Unit tests in watch mode (reruns on save; for development)                    |
| `npm run test:e2e`  | End-to-end tests only (Playwright). Builds the app and serves it on port 4173 |

Useful options:

```bash
npx vitest run tests/unit/studentStore.test.ts   # one unit test file
npx playwright test tests/e2e/filters.spec.ts    # one end-to-end file
npx playwright test -g "FR-2"                    # every end-to-end test for one requirement
npx playwright test --ui                         # watch the browser while tests run
```

## How to Read the Results

**Unit tests (Vitest)** print each file with a check mark, then a summary:

```
 Test Files  9 passed (9)
      Tests  57 passed (57)
```

A failing test is marked `×` and shows the expected and received values under its name.

**End-to-end tests (Playwright)** print one line per test:

```
  ✓  12 [chromium] › tests/e2e/filters.spec.ts:5:1 › FR-2: applying and clearing sidebar filters filters the calendar (1.2s)
  -  3 [chromium] › tests/e2e/calendar.spec.ts:3:1 › FR-1: clicking an event card opens the event page
  ✘  35 [chromium] › tests/e2e/tooltips.spec.ts:59:1 › IR-1: browse clubs page buttons and links show a tooltip on hover (5.3s)
```

- `✓` passed. `✘` failed. `-` skipped (a placeholder marked `test.fixme`).
- The text after the last `›` is the test name. Its prefix (`FR-2`) is the requirement in the
  tables below.
- The run ends with a count, for example `32 passed, 5 skipped`. For a failure, Playwright
  prints the step that failed and saves a screenshot and trace in `test-results/`. Run
  `npx playwright show-report` to browse them.

Tests that depend on the date (the calendar week, upcoming versus past events) set a fixed
date of December 9 or 10, 2026, so they give the same result whenever they are run.

## Test Organization

We use two frameworks, as planned in Part 3 of the specification:

| Test type        | Framework                               | Directory                    | File pattern              | What it checks                                                                     |
| ---------------- | --------------------------------------- | ---------------------------- | ------------------------- | ---------------------------------------------------------------------------------- |
| Unit             | Vitest + React Testing Library (jsdom)  | [`tests/unit/`](tests/unit/) | `*.test.ts`, `*.test.tsx` | Stores, selectors and helpers on their own, and pages rendered in memory           |
| End-to-end (e2e) | Playwright (Chromium, desktop viewport) | [`tests/e2e/`](tests/e2e/)   | `*.spec.ts`               | The built app in a real browser, used the way a student would (click, type, hover) |

Every test starts from a clean state. Store tests create a fresh store and clear localStorage
before each test. Playwright gives each test a new browser context with empty cookies and
localStorage. Tests don't depend on each other and can run in any order.

```
tests/
├── setup.ts                  Vitest setup (loads jest-dom matchers)
├── utils/
│   └── renderWithRouter.tsx  Renders the real routes in memory for unit tests
├── unit/
│   ├── smoke.test.tsx        The home page renders
│   ├── routes.test.tsx       Every route renders its page; navbar marks the current page
│   ├── studentStore.test.ts  DR-1, DR-2 (saved events and followed clubs in localStorage)
│   ├── uiStore.test.ts       Store side of DR-3, DR-4 (week and filters kept in memory only)
│   ├── selectors.test.ts     Calendar week + filter logic behind FR-2 and FR-6; upcoming/past split
│   ├── clubProfile.test.tsx  Club Profile upcoming events and past-events disclosure
│   ├── seedData.test.ts      Seed data integrity (unique ids, real clubs, valid times)
│   ├── tagColors.test.ts     Every tag has its own color
│   └── ics.test.ts           FR-5 (.ics calendar file contents)
└── e2e/
    ├── smoke.spec.ts         The app loads in the browser without errors
    ├── calendar.spec.ts      FR-1, FR-6, FR-10
    ├── filters.spec.ts       FR-2
    ├── saved-events.spec.ts  FR-3, FR-4, Saved Events page
    ├── event-page.spec.ts    FR-5, event page details
    ├── clubs.spec.ts         FR-7, Browse Clubs, Club Profile
    ├── navigation.spec.ts    FR-8, FR-9
    ├── persistence.spec.ts   DR-3, DR-4
    ├── tooltips.spec.ts      IR-1
    └── constraints.spec.ts   CR-1, CR-2, CR-3
```

## What Is Tested

**Status key:** **Automated** = the test is written and runs in the suite.
**Placeholder** = declared with `test.fixme()`, so it is reported as skipped and the
requirement is checked by hand for now (see [What Is Not Tested
Automatically](#what-is-not-tested-automatically)).

### Functional Requirements

| ID    | Requirement                                                                                                       | Priority     | Tests                                                                                                                                                                                                                                         | Status                                         |
| ----- | ----------------------------------------------------------------------------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| FR-1  | Clicking an event in the week calendar overview takes the user to the event page                                  | Must-have    | [`e2e/calendar.spec.ts`](tests/e2e/calendar.spec.ts)                                                                                                                                                                                          | Placeholder                                    |
| FR-2  | Applying and clearing filters on the sidebar filters the events listed on the overview                            | Must-have    | [`e2e/filters.spec.ts`](tests/e2e/filters.spec.ts): apply and clear tag and club filters; a filter with no matches shows an empty notice; the sidebar doesn't shift. Filter logic in [`unit/selectors.test.ts`](tests/unit/selectors.test.ts) | Automated                                      |
| FR-3  | Saving an event from the week calendar overview adds it to the saved events list and the Saved tab                | Must-have    | [`e2e/saved-events.spec.ts`](tests/e2e/saved-events.spec.ts)                                                                                                                                                                                  | Placeholder                                    |
| FR-4  | Saving/unsaving an event from the event details page adds/removes it from the saved events list and the Saved tab | Must-have    | [`e2e/saved-events.spec.ts`](tests/e2e/saved-events.spec.ts): save and unsave from the event page; Saved Events order, row click, unsave, and empty state                                                                                     | Automated                                      |
| FR-5  | Downloading an event from the event details page creates a .ics file and shows a download message                 | Must-have    | [`e2e/event-page.spec.ts`](tests/e2e/event-page.spec.ts): file name and message. [`unit/ics.test.ts`](tests/unit/ics.test.ts): file contents (UTC times, escaping, line wrapping)                                                             | Automated                                      |
| FR-6  | Browsing weeks with the arrows or by typing a date in the month pop-up; scrolling through a day                   | Must-have    | [`e2e/calendar.spec.ts`](tests/e2e/calendar.spec.ts). Week math in [`unit/selectors.test.ts`](tests/unit/selectors.test.ts) and [`unit/uiStore.test.ts`](tests/unit/uiStore.test.ts)                                                          | Placeholder (store and helper logic automated) |
| FR-7  | Following/unfollowing a club from the event details page makes it filterable through Following                    | Must-have    | [`e2e/clubs.spec.ts`](tests/e2e/clubs.spec.ts): follow/unfollow updates the followed list and the Following filter                                                                                                                            | Automated                                      |
| FR-8  | Clicking a club on the event details page opens the club's profile                                                | Must-have    | [`e2e/navigation.spec.ts`](tests/e2e/navigation.spec.ts): the correct club opens; Back returns to the previous page                                                                                                                           | Automated                                      |
| FR-9  | Each navbar icon navigates to its page                                                                            | Must-have    | [`e2e/navigation.spec.ts`](tests/e2e/navigation.spec.ts), [`unit/routes.test.tsx`](tests/unit/routes.test.tsx)                                                                                                                                | Automated                                      |
| FR-10 | Hovering over an event in the calendar shows a preview pop-up of the event's graphic                              | Nice-to-have | [`e2e/calendar.spec.ts`](tests/e2e/calendar.spec.ts)                                                                                                                                                                                          | Automated                                      |

### Data Requirements

| ID   | Requirement                                                                  | Priority  | Tests                                                                                                                                                                                                | Status                             |
| ---- | ---------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| DR-1 | Saved events persist across sessions                                         | Must-have | [`unit/studentStore.test.ts`](tests/unit/studentStore.test.ts): saving writes to localStorage, unsaving removes it, reload restores it; empty and corrupt storage                                    | Automated                          |
| DR-2 | Followed clubs persist across sessions                                       | Must-have | [`unit/studentStore.test.ts`](tests/unit/studentStore.test.ts): same cases as DR-1                                                                                                                   | Automated                          |
| DR-3 | Filters persist across page navigation, but not sessions                     | Must-have | [`e2e/persistence.spec.ts`](tests/e2e/persistence.spec.ts), [`unit/uiStore.test.ts`](tests/unit/uiStore.test.ts)                                                                                     | Automated                          |
| DR-4 | The selected calendar week persists across page navigation, but not sessions | Must-have | [`e2e/persistence.spec.ts`](tests/e2e/persistence.spec.ts), [`unit/uiStore.test.ts`](tests/unit/uiStore.test.ts): the week is never written to storage, and a new session starts on the current week | Placeholder (store side automated) |

### Interface and Interaction Requirements

| ID   | Requirement                                     | Priority  | Tests                                                                                                                                                                                     | Status    |
| ---- | ----------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| IR-1 | All clickable UI components must have a tooltip | Must-have | [`e2e/tooltips.spec.ts`](tests/e2e/tooltips.spec.ts): one test per page (navbar, Home filter sidebar, event page, Browse Clubs, Saved Events) hovers each control and expects its tooltip | Automated |

### Constraint Requirements

| ID   | Requirement                                                                                | Priority  | Tests                                                                                                                                                 | Status    |
| ---- | ------------------------------------------------------------------------------------------ | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| CR-1 | The interface loads and runs entirely client-side, with no server required                 | Must-have | [`e2e/constraints.spec.ts`](tests/e2e/constraints.spec.ts): every network request goes to the app's own origin                                        | Automated |
| CR-2 | The calendar does not support mobile viewports (revised, see [Changelog.md](Changelog.md)) | Must-have | [`e2e/constraints.spec.ts`](tests/e2e/constraints.spec.ts): a phone-sized window shows a warning instead of the calendar, and other pages stay usable | Automated |
| CR-3 | No account creation and no authentication flow                                             | Must-have | [`e2e/constraints.spec.ts`](tests/e2e/constraints.spec.ts): the app works with clean cookies and storage and has no login                             | Automated |

**CR-1:** the specification said this constraint didn't need a test. We added one anyway
(see [Changelog.md](Changelog.md)).

### Error Cases and Edge Cases

Beyond the happy path, the suite checks:

- **Empty states:** a filter combination with no matching events, Saved Events with nothing
  saved, a Browse Clubs search with no results, and a club with no upcoming events.
- **Bad input:** a URL for an event or club that doesn't exist, and corrupt or missing
  localStorage data.
- **Edge cases:** an event that is still happening counts as upcoming; week navigation across
  months and years; .ics text with commas, semicolons, and new lines; tags missing from the
  color list fall back to gray.

### Other Tests

These aren't tied to one requirement. They check that the app builds, runs, and has valid
data.

| Test                                                                                 | Test File                                                                                                      |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| The home page renders; the app loads in a browser without errors                     | [`unit/smoke.test.tsx`](tests/unit/smoke.test.tsx), [`e2e/smoke.spec.ts`](tests/e2e/smoke.spec.ts)             |
| Every route renders its page; navbar marks and navigates to the current page         | [`unit/routes.test.tsx`](tests/unit/routes.test.tsx)                                                           |
| Seed data: unique ids, every event belongs to a real club, end time after start      | [`unit/seedData.test.ts`](tests/unit/seedData.test.ts)                                                         |
| Every tag has its own color                                                          | [`unit/tagColors.test.ts`](tests/unit/tagColors.test.ts)                                                       |
| Event page shows the event's details, and a message for an unknown event             | [`e2e/event-page.spec.ts`](tests/e2e/event-page.spec.ts)                                                       |
| Browse Clubs: club cards, fuzzy search, Escape clears, empty state, followed sidebar | [`e2e/clubs.spec.ts`](tests/e2e/clubs.spec.ts)                                                                 |
| Club Profile: upcoming events shown, past events in a disclosure closed by default   | [`unit/clubProfile.test.tsx`](tests/unit/clubProfile.test.tsx), [`e2e/clubs.spec.ts`](tests/e2e/clubs.spec.ts) |

## What Is Not Tested Automatically

The requirements below are still placeholders in the suite. Until their tests are written,
check them by hand with `npm run dev` (see [Instructions.md](Instructions.md)). Use a window at
least 1024 px wide and go to the week of **December 6–12, 2026** (click the date range button
above the calendar, type `12/09/2026`, click **Go**).

| ID   | How to check it manually                                                                                                                                                                                                                                                                                                     |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-1 | Click any event card on the calendar. The event page opens with that event's title, club, date, time, location, poster, and description.                                                                                                                                                                                     |
| FR-3 | Click the bookmark on a calendar event card. It fills in. Open **Saved Events**: the event is at the top. Go back to Home and click the bookmark again. It empties, and the event is gone from Saved Events.                                                                                                                 |
| FR-6 | Click **Next week** and **Previous week**: the date range and events change by one week. Click the date range button, type `12/16/2026`, click **Go**: the calendar shows December 13–19. Pick a day in the month grid instead: the calendar jumps to that week. In a day with several events, scroll inside the day column. |
| DR-4 | Move to a different week, open **Browse Clubs**, then click **Home**. The calendar is still on the week you picked. Reload the page: it is back on the current week.                                                                                                                                                         |

## Known Test Issue

`IR-1: browse clubs page buttons and links show a tooltip on hover`
([`tests/e2e/tooltips.spec.ts`](tests/e2e/tooltips.spec.ts)) currently fails. The
tooltips are in the code; the test fails because the page scrolls while Playwright moves the
mouse, which closes the tooltip before the test checks for it. Hover over the Follow buttons
and the search box's clear button on Browse Clubs to check them by hand.
