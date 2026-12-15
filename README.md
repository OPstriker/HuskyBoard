# HuskyBoard

A campus events bulletin board for Northeastern students, organized around when events happen.

**Team 3, CS3484:** Alayna Fu, Motto Sereeyothin, Ashley Yoon, Gulnas Moshkovich, Sanjith
Sunil

| Document                           | What's in it                                                      |
| ---------------------------------- | ----------------------------------------------------------------- |
| [Instructions.md](Instructions.md) | Setup: from a fresh clone to a running app, and running the tests |
| [Testing.md](Testing.md)           | What the tests cover, how to run them, and how to read results    |
| [Changelog.md](Changelog.md)       | Every change since the Requirements Specification, and why        |

## Problem and Solution

Most Northeastern clubs promote their meetings, fundraisers and open events on Instagram, so
whether a student hears about an event depends on their social media habits rather than their
interests. Stories expire after 24 hours and posts may never reach a student's feed. NU Engage
lists events, but it isn't built for seeing what is happening on a given day, and many
students don't know it exists. The students most affected are first-year and transfer students
who are still learning which clubs exist, students who don't use Instagram, and club members
who want one place to track their clubs' events.

HuskyBoard gives these students one place to browse campus events by day, filter them, and keep
the ones they care about. The home page, **All Campus Events**, is a weekly calendar with a
sidebar that filters by followed clubs or by tags such as Food and Culture. Each event has a
page with its poster, details, a **Save** button and a **Download (.ics)** button for Google or
Apple Calendar. **Saved Events** lists bookmarked events, most recently saved first. **Browse
Clubs** and each **Club Profile** let students discover clubs and follow them, which adds them
to the calendar's Following filter. We built the student-facing side only: club and event data
comes from stub data, and there is no login.

## Architecture

This section carries forward the architecture from Part 3 of our Requirements Specification
and updates it to match what we built. [Planned vs. built](#planned-vs-built) lists every
difference.

HuskyBoard is a single-page app (SPA) that runs entirely in the browser (CR-1). There is no
backend: club and event data is seeded from JSON stub files, and the student's data is stored
in localStorage. We kept the **Components + Flux** architecture from the specification: React
components build the UI, and Zustand stores manage the data. The stores are exposed so any
component, at any level, can read them. Components change data only by calling a store's
actions, never by editing it directly.

```
 src/data/*.json ──seed──▶  EventStore, ClubStore      (read-only)
 localStorage  ◀──persist─▶  StudentStore               (saved events, followed clubs)
                             UiStore                    (week + filters, memory only)
                             selectors.ts               (pure functions over store state)
                                  │  state        ▲  actions (toggleSaved, toggleFollow,
                                  ▼               │           nextWeek, toggleTag, …)
 Router ──▶ DefaultLayout (Navbar, Toaster) ──▶ Pages ──▶ shared components
```

### Tech stack and why

| Tool                              | Used for                      | Why (from Part 3, unless marked new)                                                                                                                                                     |
| --------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **React 19**                      | UI components                 | Most of the team already knew React.                                                                                                                                                     |
| **TypeScript**                    | Everything                    | Type safety matters because all data is managed on the client. The seed JSON is checked against the same types the app uses.                                                             |
| **Zustand**                       | Stores (Flux)                 | The most lightweight store library, and well documented. Its `persist` middleware saves data to localStorage, which we use for DR-1 and DR-2.                                            |
| **Chakra UI v3**                  | Base components and theme     | Comes fully styled with enough components for the project, so we could prototype and iterate quickly. It also handles accessibility (focus, ARIA) for tooltips, pop-ups and disclosures. |
| **React Router**                  | Routing                       | One URL per screen, so pages can be linked to and the browser's Back button works.                                                                                                       |
| **react-icons** (Tabler set)      | Icons                         | One icon library for every page.                                                                                                                                                         |
| **Our own calendar component**    | Weekly calendar               | We only need a weekly view, so a calendar library would add a lot we don't use.                                                                                                          |
| **Vitest** and **Playwright**     | Unit and end-to-end tests     | Vitest uses the same config as Vite. Playwright tests the built app in a real browser. See [Testing.md](Testing.md).                                                                     |
| **ESLint**                        | Linting                       | Industry standard for keeping code consistent.                                                                                                                                           |
| **Vite** _(new)_                  | Dev server and build          | The specification didn't name a build tool. Vite is the standard for React + TypeScript and starts in under a second.                                                                    |
| **Prettier** _(new)_              | Formatting                    | Added alongside the calendar so all five of us format code the same way. `npm run format:check` checks it.                                                                               |
| **React Testing Library** _(new)_ | Rendering pages in unit tests | Lets unit tests render a page and query it the way a user sees it (by role and label).                                                                                                   |

### Data layer (`src/stores/`, `src/data/`, `src/types/`)

| Store / module    | Holds                                                                                                                  | Persistence                                        | Requirements |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------ |
| `useEventStore`   | Every campus event, seeded from `src/data/events.json`                                                                 | None (read-only seed data)                         | n/a          |
| `useClubStore`    | Every club, seeded from `src/data/clubs.json`                                                                          | None (read-only seed data)                         | n/a          |
| `useStudentStore` | Saved events (`{ eventId, savedAt }`) and followed club ids                                                            | localStorage (`huskyboard-student`)                | DR-1, DR-2   |
| `useUiStore`      | The week shown on the calendar and the active tag and club filters                                                     | In memory: survives page changes, resets on reload | DR-3, DR-4   |
| `selectors.ts`    | Pure functions: events in the selected week after filters, a club's upcoming vs past events, saved events newest first | n/a                                                | FR-2, FR-6   |

The shapes of `CampusEvent`, `Club`, `SavedEvent` and `Student` are defined once in
`src/types/index.ts`. TypeScript checks the seed JSON against them, and a unit test checks that
ids are unique, every event's club exists, and every event ends after it starts.

Splitting the student's data from the UI state is what lets us meet both data rules. Saved
events and follows must last across sessions, so `useStudentStore` uses Zustand's `persist`
middleware. Filters and the selected week must last only while the tab is open, so
`useUiStore` is a plain in-memory store. Calendar logic lives in pure selector functions rather
than inside components, so it is unit-tested without rendering anything.

### UI layer (`src/routes/`, `src/layouts/`, `src/pages/`, `src/components/`)

- **Routing:** React Router. Every URL is defined once in `src/routes/paths.ts` (`/`,
  `/events/:eventId`, `/saved`, `/clubs`, `/clubs/:clubId`), with helpers like `eventPath(id)`.
  Unknown URLs show a "Page not found" page, and a page that crashes shows a friendly error page.
- **`DefaultLayout`** wraps every page with the `Navbar` and the `Toaster` (confirmation
  messages).
- **Pages** match the five screens in the specification (S1 to S5, see
  [Screens and navigation](#screens-and-navigation)). A page reads from the stores,
  passes data down to components, and calls store actions in response to clicks.
- **Shared components** keep repeated behavior in one place:
    - `Tooltip` gives every clickable control its tooltip (IR-1).
    - `EventPoster` shows an event's poster, or draws a flyer when there isn't one, on the event
      page, the calendar preview and the Club Profile.
    - `FollowClubButton` behaves the same on the event page and the Club Profile.
    - `TagBadge` and `utils/tagColors.ts` give each tag the same color everywhere.
- **Helpers** in `src/utils/` hold logic that isn't UI: `week.ts` and `calendar.ts` (date
  math), `ics.ts` (builds the calendar file for FR-5), `fuzzySearch.ts` (Browse Clubs search),
  `toaster.ts` (the shared message queue).
- **Theme:** `src/theme.ts` sets the Chakra UI colors (Northeastern red) and the Figtree font,
  which is bundled with the app so it makes no outside requests.

### Screens and navigation

The five screens are the five screens from Figure 1 of the specification (S1 to S5 in our state
diagram). Each one is a route and a page component. The navbar (Home, Browse Clubs, Saved
Events) is on every screen.

| Screen                 | Route              | Page component    | Actions that stay on the screen                                    |
| ---------------------- | ------------------ | ----------------- | ------------------------------------------------------------------ |
| **S1** Calendar (Home) | `/`                | `HomePage`        | Change week (arrows, date picker); filter / clear; save (bookmark) |
| **S2** Event Page      | `/events/:eventId` | `EventDetailPage` | Save / unsave; follow / unfollow; download .ics                    |
| **S3** Saved Events    | `/saved`           | `SavedEventsPage` | Unsave; empty state when nothing is saved                          |
| **S4** Browse Clubs    | `/clubs`           | `BrowseClubsPage` | Search clubs; follow / unfollow                                    |
| **S5** Club Profile    | `/clubs/:clubId`   | `ClubProfilePage` | Follow / unfollow; show / hide past events                         |

Moving between screens:

- **S1 → S2:** click an event card (or the title in its hover preview).
- **S2 → S1:** "All Campus Events" link. **S2 → S5:** click the club name.
- **S3 → S2:** click a saved event. **S3 → S5:** click its club. **S3 → S1:** "Browse events"
  (when the list is empty).
- **S4 → S5:** click a club card, or a club in the Following sidebar.
- **S5 → S2:** click an event. **S5 → previous screen:** Back (S4 if the link was opened
  directly).
- **Any screen → S1, S3, S4:** navbar. An unknown URL shows "Page not found" with a link to S1.

### Planned vs. built

Every component listed in Part 3 and where it ended up. Reasons for each change are in
[Changelog.md](Changelog.md).

| Part 3 component                                                                                | Built as                                                                               | Change                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| StudentStore, "seeded from a data file"                                                         | `useStudentStore` (`src/stores/studentStore.ts`)                                       | **Changed:** starts empty, since there is no login (CR-3). Saved events also store when they were saved, so Saved Events can list newest first.                                  |
| ClubStore, seeded from a data file                                                              | `useClubStore`                                                                         | As planned                                                                                                                                                                       |
| EventStore                                                                                      | `useEventStore`                                                                        | As planned (read-only)                                                                                                                                                           |
| _(not in Part 3)_                                                                               | `useUiStore`                                                                           | **Added:** holds the selected week and filters. They must last across page navigation but not sessions (DR-3, DR-4), unlike the student's data, which persists (DR-1, DR-2).     |
| _(not in Part 3)_                                                                               | `src/stores/selectors.ts`                                                              | **Added:** calendar filtering and the upcoming/past split as pure functions, so they're unit-tested without the UI.                                                              |
| Data types: Event, Club, Student                                                                | `CampusEvent`, `Club`, `SavedEvent`, `Student` (`src/types/`)                          | **Renamed** `Event` to `CampusEvent`, because `Event` is already a built-in browser type. **Added** `SavedEvent` (`eventId` + `savedAt`).                                        |
| State diagram `ui.previousView`                                                                 | The browser's history                                                                  | **Dropped:** Back buttons use history instead of copying it into a store.                                                                                                        |
| Pages: CalendarPage/HomePage, EventDetailPage, SavedEventsPage, BrowseClubPage, ClubProfilePage | `HomePage`, `EventDetailPage`, `SavedEventsPage`, `BrowseClubsPage`, `ClubProfilePage` | As planned. **Added** `NotFoundPage` and `RouteErrorPage` for bad links and crashes.                                                                                             |
| Navbar                                                                                          | `Navbar`                                                                               | As planned: text labels under the icons, a magnifying glass for Browse Clubs, current page highlighted. **Removed** the profile icon from the sketches, since there is no login. |
| DefaultLayout                                                                                   | `DefaultLayout` (`src/layouts/`)                                                       | As planned, plus the `Toaster` for confirmation messages.                                                                                                                        |
| SideBar, "collapsible, reusable"                                                                | `FilterSidebar` (Home), `FollowedClubsSidebar` (Browse Clubs)                          | **Split** into two: the filter checkboxes and the followed-clubs list had little in common. The Tags group in `FilterSidebar` collapses.                                         |
| Weekly Calendar View                                                                            | `Calendar`, `EventCard`, `DatePickerPopover`, `EventPreviewTooltip`                    | As planned (our own component). **Added** the hover preview (FR-10, a nice-to-have). On narrow screens the calendar is replaced by a message (CR-2, revised).                    |
| _(not in Part 3)_                                                                               | `Tooltip`, `EventPoster`, `FollowClubButton`, `TagBadge`                               | **Added:** shared components so tooltips, posters, follow buttons and tags behave the same on every page.                                                                        |

## Repository Structure

```
HuskyBoard/
├── Instructions.md          Setup and run guide for graders
├── Testing.md               Test suite guide
├── Changelog.md             Changes since the Requirements Specification
├── index.html               Vite entry HTML
├── public/
│   ├── clubs/               Club logos (<club-id>.jpg)
│   └── events/              Event posters (<event-id>.png)
├── src/
│   ├── main.tsx             App entry: Chakra provider, theme, font, router
│   ├── theme.ts             Chakra UI theme (colors, font)
│   ├── types/               Shared TypeScript types (CampusEvent, Club, Student)
│   ├── data/                Seed data: clubs.json, events.json
│   ├── stores/              Zustand stores and selectors (the data layer)
│   ├── routes/              Route tree and URL helpers
│   ├── layouts/             DefaultLayout (navbar + page)
│   ├── pages/               One component per screen, plus Not Found and error pages
│   ├── components/          Reusable UI: Calendar, EventCard, FilterSidebar, Tooltip, …
│   └── utils/               Non-UI helpers: dates, .ics files, search, tag colors, toasts
├── tests/
│   ├── unit/                Vitest unit tests (stores, selectors, helpers, pages in memory)
│   ├── e2e/                 Playwright end-to-end tests (the built app in Chromium)
│   ├── utils/               Test helpers
│   └── setup.ts             Vitest setup
├── playwright.config.ts     End-to-end test config (builds and serves on port 4173)
├── vite.config.ts           Vite and Vitest config
└── eslint.config.js, .prettierrc, tsconfig*.json   Linting, formatting, TypeScript
```

## Quick Start

Requires Node.js 22.12 or later. Full instructions, expected output and known issues are in
[Instructions.md](Instructions.md).

```bash
npm ci
npm run dev        # http://localhost:5173
npm run test:all   # run `npx playwright install chromium` once first
npm run lint
```
