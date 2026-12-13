# HuskyBoard Tests

This directory contains the automated tests for HuskyBoard. Every test corresponds to a
requirement from **Part 4 of our project report** (CS3484 Final Project, Team 3: HuskyBoard).
The tables below shows the Part 4 tables (Functional Requirements, Data Requirements,
Interface and Interaction Requirements, and Constraint Requirements) and add a requirement ID,
the test file that covers each requirement, and its current status.

## Test Stack

As described in Part 3 of our report, we use Vitest for our unit tests and Playwright for
end-to-end (e2e) tests.

| Test type        | Tool       | Directory        | File pattern              | Command             |
| ---------------- | ---------- | ---------------- | ------------------------- | ------------------- |
| Unit             | Vitest     | [`unit/`](unit/) | `*.test.ts`, `*.test.tsx` | `npm run test:unit` |
| End-to-end (e2e) | Playwright | [`e2e/`](e2e/)   | `*.spec.ts`               | `npm run test:e2e`  |

Run both suites with `npm run test:all`. During development, `npm test` runs the unit tests.

Before running the e2e tests for the first time, the Playwright browser needs to be installed:

```bash
npx playwright install chromium
```

## Directory Structure

```
tests/
├── README.md                 This file
├── setup.ts                  Vitest setup (loads jest-dom matchers)
├── unit/
│   ├── smoke.test.tsx
│   ├── routes.test.tsx       Every route renders its page; navbar marks the current page
│   ├── studentStore.test.ts  DR-1, DR-2
│   ├── uiStore.test.ts       Store side of DR-3, DR-4
│   ├── selectors.test.ts     Calendar week + filter logic used by FR-2, FR-6
│   ├── seedData.test.ts      Seed data integrity
│   └── ics.test.ts           FR-5 (.ics calendar file contents)
├── utils/
│   └── renderWithRouter.tsx  Renders the real routes in memory for unit tests
└── e2e/
    ├── calendar.spec.ts      FR-1, FR-6, FR-10
    ├── clubs.spec.ts         FR-7
    ├── constraints.spec.ts   CR-1, CR-2, CR-3
    ├── event-page.spec.ts    FR-5, event page details
    ├── filters.spec.ts       FR-2
    ├── navigation.spec.ts    FR-8, FR-9
    ├── persistence.spec.ts   DR-3, DR-4
    ├── saved-events.spec.ts  FR-3, FR-4
    ├── smoke.spec.ts
    └── tooltips.spec.ts      IR-1
```

## Conventions

- Every test name begins with its requirement ID (for example, `FR-1: ...`), so test
  results map directly back to the tables below.
- **Implemented**: the test is written and runs as part of the suite.
- **Placeholder**: the test is declared with `test.fixme()` (Playwright) or `it.todo()`
  (Vitest) and contains the planned test steps as comments. It appears in the test report
  as skipped/todo until the feature is built.

## Functional Requirements

| ID    | Requirement                                                                                                                                                                            | Priority     | How to Test (Part 4)                                                                                                                                         | Test File                                              | Status                                                 |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------ |
| FR-1  | Clicking an event in the week calendar overview takes the user to the event page                                                                                                       | Must-have    | An e2e (end-to-end) test that clicks an event and expects the event page to appear.                                                                          | [`e2e/calendar.spec.ts`](e2e/calendar.spec.ts)         | Placeholder                                            |
| FR-2  | Apply and clear filters on the side bar filters the events listed on the overview                                                                                                      | Must-have    | An e2e test that checks on different filters, checks that events on the calendar are filtered, then clears them and rechecks events.                         | [`e2e/filters.spec.ts`](e2e/filters.spec.ts)           | Placeholder                                            |
| FR-3  | Save an event from the week calendar overview; adds the event to the user's saved events list and appears in the saved tab                                                             | Must-have    | An e2e test that clicks save from the calendar page and expects the user's saved_events list to increases/decreases                                          | [`e2e/saved-events.spec.ts`](e2e/saved-events.spec.ts) | Placeholder                                            |
| FR-4  | Save/unsave an event from the event details page; adds the event to the user's saved events list and appears in the saved tab                                                          | Must-have    | An e2e test that clicks save/unsave from the event page and expects the user's saved_events list to increase/decrease.                                       | [`e2e/saved-events.spec.ts`](e2e/saved-events.spec.ts) | Partial (Saved Events tab check waits for that page)   |
| FR-5  | Download an event from the event details page; a .ics file and download message pop-up is visible                                                                                      | Must-have    | An e2e test that downloads an event.                                                                                                                         | [`e2e/event-page.spec.ts`](e2e/event-page.spec.ts)     | Implemented                                            |
| FR-6  | Browse events on the calendar by either the arrows on either side of the week on the calendar or manually type in a date in which a month pop-up appears; scroll to look through a day | Must-have    | An e2e test that uses arrows to change the calendar week, and to use the pop up calendar to select a specific day/week.                                      | [`e2e/calendar.spec.ts`](e2e/calendar.spec.ts)         | Placeholder                                            |
| FR-7  | Follow/unfollow a club from the event details page and the club is now filterable on the overview through Following                                                                    | Must-have    | An e2e test that follows/unfollows clubs and checks that the user's following list increases/decreases and the filtering option increases/decreases as well. | [`e2e/clubs.spec.ts`](e2e/clubs.spec.ts)               | Partial (Following filter check waits for the sidebar) |
| FR-8  | Click on a clubs account from the event details page which takes the user to the club's profile                                                                                        | Must-have    | An e2e test that tests the navigation route.                                                                                                                 | [`e2e/navigation.spec.ts`](e2e/navigation.spec.ts)     | Implemented                                            |
| FR-9  | Pressing each icon on the navbar navigates to the respective page                                                                                                                      | Must-have    | An e2e test that tests navigation to each page via navbar.                                                                                                   | [`e2e/navigation.spec.ts`](e2e/navigation.spec.ts)     | Implemented                                            |
| FR-10 | Hovering over events in the calendar overview shows a preview pop-up of the event's graphic                                                                                            | Nice-To-Have | An e2e test that simulates hover behavior and expects a pop up component.                                                                                    | [`e2e/calendar.spec.ts`](e2e/calendar.spec.ts)         | Placeholder                                            |

## Data Requirements

| ID   | Requirement                                                                    | Priority  | How to Test (Part 4)                                                                            | Test File                                                | Status      |
| ---- | ------------------------------------------------------------------------------ | --------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ----------- |
| DR-1 | Saved Events must persist across sessions                                      | Must-have | A Unit test that checks that events are stored in local storage.                                | [`unit/studentStore.test.ts`](unit/studentStore.test.ts) | Implemented |
| DR-2 | Followed Clubs must persist across sessions                                    | Must-have | A Unit test that checks that followed clubs are stored in local storage.                        | [`unit/studentStore.test.ts`](unit/studentStore.test.ts) | Implemented |
| DR-3 | Filters must persist across page navigation, but not sessions.                 | Must-have | An e2e test that checks that filters are kept after navigating to different pages.              | [`e2e/persistence.spec.ts`](e2e/persistence.spec.ts)     | Placeholder |
| DR-4 | Selected calendar weeks must persist across page navigation, but not sessions. | Must-have | An e2e test that checks that the selected week is the same after navigating to different pages. | [`e2e/persistence.spec.ts`](e2e/persistence.spec.ts)     | Placeholder |

## Interface and Interaction Requirements

| ID   | Requirement                                      | Priority  | How to Test (Part 4)                                                                 | Test File                                      | Status                                                 |
| ---- | ------------------------------------------------ | --------- | ------------------------------------------------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------ |
| IR-1 | All clickable UI components must have a tool tip | Must-have | e2e tests that simulate hover behavior on clickable components and expect a tooltip. | [`e2e/tooltips.spec.ts`](e2e/tooltips.spec.ts) | Partial (navbar, event page, browse clubs implemented) |

## Constraint Requirements

| ID   | Requirement                                                                        | Priority  | How to Test (Part 4)                                                            | Test File                                            | Status      |
| ---- | ---------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------- |
| CR-1 | The interface must load and run entirely client-side, with no server required      | Must-have | This constraint is inherent to our tech stack, so we don't need to add tests.   | [`e2e/constraints.spec.ts`](e2e/constraints.spec.ts) | Implemented |
| CR-2 | Application doesn't support mobile viewport                                        | Must-have | An end-to-end test that expects a warning/error when the viewport is too small. | [`e2e/constraints.spec.ts`](e2e/constraints.spec.ts) | Placeholder |
| CR-3 | The system must not require user account creation, there is no authentication flow | Must-have | Run our end-to-end tests with clean cookies and local storage.                  | [`e2e/constraints.spec.ts`](e2e/constraints.spec.ts) | Placeholder |

**Note on CR-1:** Although Part 4 states that this constraint does not need a test, we added
one. It loads the built interface and checks that every network request goes to the app's
own origin, confirming that no external server is required.

## Additional Tests

These tests are not tied to a Part 4 requirement. They verify that the project builds and
the interface runs.

| Test                                                                               | Test File                                                                                          | Status      |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------- |
| The home page renders                                                              | [`unit/smoke.test.tsx`](unit/smoke.test.tsx)                                                       | Implemented |
| Every route renders its page; navbar marks and navigates to the current page       | [`unit/routes.test.tsx`](unit/routes.test.tsx)                                                     | Implemented |
| The interface loads in the browser without errors                                  | [`e2e/smoke.spec.ts`](e2e/smoke.spec.ts)                                                           | Implemented |
| UI store: week navigation, filters, session-only (store side of DR-3/DR-4)         | [`unit/uiStore.test.ts`](unit/uiStore.test.ts)                                                     | Implemented |
| Calendar selectors: week range, tag/club filter logic, week helpers                | [`unit/selectors.test.ts`](unit/selectors.test.ts)                                                 | Implemented |
| Seed data: unique ids, events reference real clubs, valid times                    | [`unit/seedData.test.ts`](unit/seedData.test.ts)                                                   | Implemented |
| StudentStore edge cases: empty and corrupt localStorage                            | [`unit/studentStore.test.ts`](unit/studentStore.test.ts)                                           | Implemented |
| Event page shows the event's details, and a message for an unknown event           | [`e2e/event-page.spec.ts`](e2e/event-page.spec.ts)                                                 | Implemented |
| Browse Clubs page: club cards, fuzzy search, followed clubs sidebar, navigation    | [`e2e/clubs.spec.ts`](e2e/clubs.spec.ts)                                                           | Implemented |
| Club Profile: upcoming events shown, past events in a disclosure closed by default | [`unit/clubProfile.test.tsx`](unit/clubProfile.test.tsx), [`e2e/clubs.spec.ts`](e2e/clubs.spec.ts) | Implemented |
| .ics calendar file: UTC times, escaping, line wrapping (supports FR-5)             | [`unit/ics.test.ts`](unit/ics.test.ts)                                                             | Implemented |
