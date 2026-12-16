# Changelog

All notable changes to HuskyBoard, grouped by merged pull request, newest first. Dates are
the dates each pull request was merged into `main`.

## 2026-12-13

### Club Profile page (#21)

- Built the Club Profile page: the club's picture, name, description and **Follow** button,
  its upcoming events soonest first, and its past events in a collapsible **Past events**
  section with grayed-out posters.
- Added a **Back** button that returns to the previous page (or Browse Clubs if there is
  none) and a "Club not found" message for unknown clubs.
- Added a shared `FollowClubButton` component and the `selectClubEventGroups` selector,
  which splits a club's events into upcoming and past.
- Added unit and e2e tests for the profile and the Back button, and ran the formatter.

### Event posters (#22)

- Added a poster image for every event in `public/events/` and a `posterUrl` for each event
  in `events.json`.
- Updated event details (times, locations) to match the posters.

### Filter sidebar fix (#20)

- Stopped the filter sidebar from shifting down when a filter is turned on and **Clear all**
  appears, and added an e2e test that the tag list stays in place.

### App styling (#19)

- Added the app theme in `src/theme.ts`: Northeastern red as the main color, the Figtree
  font (bundled for offline use) and a soft page background.
- Gave each event tag its own color, used by tag badges, calendar cards and the filter
  sidebar, with a unit test.
- Switched the navbar to Tabler icons and applied the new styling across the pages.

## 2026-12-12

### Mobile viewport warning (#18)

- The Home calendar now shows a "Calendar is not supported on mobile viewports" message on
  windows narrower than 1024px, while the other pages stay usable (CR-2).
- Added an e2e test for CR-3 (works with clean storage and has no login).

### Home page filters and hover preview (#17)

- Added the filter sidebar to Home, with **Following** and **Tags** groups, select-all and
  collapse controls, an active filter count and **Clear all** (FR-2).
- Added the hover preview pop-up on calendar event cards, showing the event's flyer and
  details (FR-10).
- Added a notice when no events match the filters, with a button to clear them.

### Saved Events page (#10)

- Built the Saved Events page: saved events listed most recently saved first, each opening
  its event page, with a remove button and confirmation message (FR-4).
- Added an empty state with a **Browse events** button.
- Kept tooltips next to their text, and moved each saved event into its own
  `SavedEventRow` component.

## 2026-12-10

### Browse Clubs page (#12)

- Built the Browse Clubs page: club cards with logos and **Follow** buttons, a Followed
  Clubs sidebar, and a search box with fuzzy matching on name, acronym and description.
- Added the search result count, a clear button, Escape to clear, and an empty state with
  **Show all clubs**.
- Moved the Browse Clubs tests to e2e.

### Seed data fix (#14)

- Corrected the `nuts` club, which is Northeastern University Thai Society, not table
  tennis, and removed the placeholder table tennis event.
- Moved the November events into December so the calendar shows events around the demo.

### Club logos (#13)

- Added a logo for each club in `public/clubs/` and a `logoUrl` for each club in
  `clubs.json`.

## 2026-12-09

### Event Page (#9)

- Built the Event Page: club with a **Follow** button and link to the club profile, date,
  time, location, poster, description and tags.
- Added **Save** and **Download (.ics)** buttons with confirmation messages (FR-4, FR-5,
  FR-7, FR-8).
- Added `.ics` calendar file generation and an "Event not found" message for unknown
  events.

### Weekly calendar (#8)

- Built the weekly calendar component for Home, with previous/next week arrows, a
  **Today** button, a date picker and event cards with save buttons (FR-1, FR-3, FR-6).
- Configured Prettier for code formatting.

## 2026-12-06

### Navigation bar and routing (#7)

- Added React Router with routes for Home, Event Page, Saved Events, Browse Clubs, Club
  Profile, and a "Page not found" page.
- Added the navigation bar with labeled links that highlight the current page, and tests
  for basic navigation (FR-9).

## 2026-12-03

### Seed data (#6)

- Replaced the placeholder clubs and events in `src/data/` with Northeastern clubs and
  events taken from the clubs' Instagram pages.

## 2026-12-02

### Project foundation (#5)

- Replaced the Vite starter template with a Chakra UI app shell.
- Added the shared types (`CampusEvent`, `Club`, `SavedEvent`, `Student`) and placeholder
  seed data.
- Added the Zustand stores: events and clubs seeded from JSON, the student's saved events
  and followed clubs persisted to local storage (DR-1, DR-2), and the selected week and
  filters kept in memory only (DR-3, DR-4).
- Added the calendar selectors (week range and tag/club filtering) and week helpers.
- Documented the architecture and updated the test coverage table.

## 2026-11-18 to 2026-11-20

### Initial setup

- Created the project with Vite, React and TypeScript.
- Added the test setup (Vitest and Playwright) with placeholder tests for each Part 4
  requirement, and the first README.
- Added project dependencies.
