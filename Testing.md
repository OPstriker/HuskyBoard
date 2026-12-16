# HuskyBoard Testing

HuskyBoard uses Vitest for unit tests and Playwright for end-to-end (e2e) tests, as
described in Part 3 of our project report. Each test is named after the Part 4 requirement
it covers (for example `FR-2: ...`), so results map directly back to the report.

For the test directory structure and the full text of each requirement, see
[tests/README.md](tests/README.md).

## Running the Tests

Install dependencies and the Playwright browser once:

```bash
npm install
npx playwright install chromium
```

| Command             | What it runs                                                               |
| ------------------- | -------------------------------------------------------------------------- |
| `npm test`          | Unit tests in watch mode (reruns when files change)                        |
| `npm run test:unit` | Unit tests once                                                            |
| `npm run test:e2e`  | Builds the app, serves it on port 4173, and runs the e2e tests in Chromium |
| `npm run test:all`  | Unit tests, then e2e tests                                                 |

To run a single file:

```bash
npx vitest run tests/unit/seedData.test.ts
npx playwright test tests/e2e/filters.spec.ts
```

## Current Results

Results from running the suites on `main` at commit `253ab05` (Merge pull request #21),
December 15, 2026. The e2e suite was run three times:

| Suite            | Files | Tests | Passed | Failed | Skipped (placeholders) |
| ---------------- | ----- | ----- | ------ | ------ | ---------------------- |
| Unit (Vitest)    | 9     | 57    | 57     | 0      | 0                      |
| E2E (Playwright) | 10    | 38    | 31–32  | 1–2    | 5                      |

`npm run lint` and `npm run build` also pass.

### Failing Tests

**FR-10 (nice-to-have): hovering an event shows a preview pop-up** in
`tests/e2e/calendar.spec.ts` fails some of the time. It failed in two of three full e2e
runs, and passed every time it was run on its own (four runs). When it fails, the preview
is still visible 5 seconds after the test moves the mouse away to the page heading, so the
`toBeHidden()` check fails. Because it only fails when the whole suite runs in parallel, the
likely cause is timing under load, not a missing feature.

**IR-1: browse clubs page buttons and links show a tooltip on hover** in
`tests/e2e/tooltips.spec.ts` fails every time it runs. The tooltip itself works: hovering the **Follow** button
on the Cheese Club card in a browser shows "Follow Cheese Club to see its events in the
Following filter". The failure comes from how the test hovers. Cheese Club is below the
bottom of the window when the page loads, so Playwright scrolls the page as part of
`hover()`. Chakra UI tooltips close when the page scrolls by default, which is the likely
reason the tooltip never stays open. When the test scrolls the button
into view first and then hovers, the tooltip appears and the check passes. The other IR-1
tooltip tests pass.

### Placeholder Tests

These are declared with `test.fixme()`, so Playwright reports them as skipped. Their
planned steps are written as comments in each test.

| Requirement | Test                                                        | File                             |
| ----------- | ----------------------------------------------------------- | -------------------------------- |
| FR-1        | Clicking an event card opens the event page                 | `tests/e2e/calendar.spec.ts`     |
| FR-3        | Saving an event from the calendar adds it to Saved Events   | `tests/e2e/saved-events.spec.ts` |
| FR-6        | Change weeks with the arrows or the date-picker pop-up      | `tests/e2e/calendar.spec.ts`     |
| DR-4        | Selected week persists across page navigation, not sessions | `tests/e2e/persistence.spec.ts`  |
| IR-1        | Every clickable component has a tooltip (full sweep)        | `tests/e2e/tooltips.spec.ts`     |

The features behind FR-1, FR-3 and FR-6 are built (event cards link to the event page, the
cards have save buttons, and the calendar has arrows and a date picker), and the store logic
behind DR-4 is unit tested in `tests/unit/uiStore.test.ts`. Only the e2e tests are missing.

## Requirement Coverage

| ID    | Requirement (Part 4, shortened)                             | Priority     | Test file                                    | Status              |
| ----- | ----------------------------------------------------------- | ------------ | -------------------------------------------- | ------------------- |
| FR-1  | Clicking an event opens the event page                      | Must-have    | `e2e/calendar.spec.ts`                       | Placeholder         |
| FR-2  | Applying and clearing sidebar filters filters the calendar  | Must-have    | `e2e/filters.spec.ts`                        | Passing             |
| FR-3  | Save an event from the calendar                             | Must-have    | `e2e/saved-events.spec.ts`                   | Placeholder         |
| FR-4  | Save/unsave an event from the event page                    | Must-have    | `e2e/saved-events.spec.ts`                   | Passing             |
| FR-5  | Download an event as .ics with a confirmation message       | Must-have    | `e2e/event-page.spec.ts`, `unit/ics.test.ts` | Passing             |
| FR-6  | Change weeks with arrows or the date picker                 | Must-have    | `e2e/calendar.spec.ts`                       | Placeholder         |
| FR-7  | Follow/unfollow a club; it appears in the Following filter  | Must-have    | `e2e/clubs.spec.ts`                          | Passing             |
| FR-8  | Clicking the club on an event page opens its profile        | Must-have    | `e2e/navigation.spec.ts`                     | Passing             |
| FR-9  | Each navbar icon navigates to its page                      | Must-have    | `e2e/navigation.spec.ts`                     | Passing             |
| FR-10 | Hovering an event shows a preview pop-up                    | Nice-to-have | `e2e/calendar.spec.ts`                       | Intermittent        |
| DR-1  | Saved events persist across sessions                        | Must-have    | `unit/studentStore.test.ts`                  | Passing             |
| DR-2  | Followed clubs persist across sessions                      | Must-have    | `unit/studentStore.test.ts`                  | Passing             |
| DR-3  | Filters persist across page navigation, not sessions        | Must-have    | `e2e/persistence.spec.ts`                    | Passing             |
| DR-4  | Selected week persists across page navigation, not sessions | Must-have    | `e2e/persistence.spec.ts`                    | Placeholder         |
| IR-1  | All clickable components have a tooltip                     | Must-have    | `e2e/tooltips.spec.ts`                       | Partial (see below) |
| CR-1  | Runs entirely client-side                                   | Must-have    | `e2e/constraints.spec.ts`                    | Passing             |
| CR-2  | Mobile viewports are not supported (warning shown)          | Must-have    | `e2e/constraints.spec.ts`                    | Passing             |
| CR-3  | No account creation or authentication                       | Must-have    | `e2e/constraints.spec.ts`                    | Passing             |

**IR-1:** Tooltip tests pass for the navbar, the event page, the Home filter sidebar and
Saved Events. The Browse Clubs tooltip test fails (see above), and the full sweep of every
clickable component is a placeholder.

**CR-1:** Part 4 says this constraint does not need a test, but we added one. It loads the
built app and checks that every network request goes to the app's own origin.

**FR-8:** The test clicks the club on an event page and checks that the Club Profile opens
with the club's name. A second test checks that **Back** on a club profile returns to the
page the student came from.

## Other Tests

These tests are not tied to a single requirement.

| What it checks                                                                                                      | File                                             |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| The home page renders                                                                                               | `unit/smoke.test.tsx`                            |
| Every route renders its page, and the navbar marks and navigates to the current page                                | `unit/routes.test.tsx`                           |
| Week navigation, filters, and that the UI store is never saved to storage                                           | `unit/uiStore.test.ts`                           |
| Calendar week range, tag/club filter logic, week helpers, and splitting a club's events into upcoming and past      | `unit/selectors.test.ts`                         |
| Every tag in the seed data has its own color, and unknown tags are gray                                             | `unit/tagColors.test.ts`                         |
| Club Profile shows upcoming events, with past events in a section closed by default                                 | `unit/clubProfile.test.tsx`, `e2e/clubs.spec.ts` |
| Seed data: unique ids, events reference real clubs, valid times                                                     | `unit/seedData.test.ts`                          |
| Student store with empty or corrupt local storage                                                                   | `unit/studentStore.test.ts`                      |
| `.ics` file contents: UTC times, escaping, line wrapping                                                            | `unit/ics.test.ts`                               |
| The app loads in the browser without errors                                                                         | `e2e/smoke.spec.ts`                              |
| Event page details, and the message for an unknown event                                                            | `e2e/event-page.spec.ts`                         |
| Saved Events order, row links, unsaving and the empty state                                                         | `e2e/saved-events.spec.ts`                       |
| Browse Clubs cards, fuzzy search, empty state and followed clubs sidebar                                            | `e2e/clubs.spec.ts`                              |
| Zero-match filter notice, Tags select-all/collapse controls, and that the sidebar doesn't shift when filters change | `e2e/filters.spec.ts`                            |
