# HuskyBoard: Changelog

This file lists every place where HuskyBoard differs from our Requirements Specification
(CS3484 Final Project, Team 3), and why. Entries are in date order. Dates are when the change
reached `main`.

The specification's requirement tables have no IDs. We numbered them in the order they appear
in Part 4 (FR-1 to FR-10, DR-1 to DR-4, IR-1, CR-1 to CR-3), and [Testing.md](Testing.md) uses
the same IDs.

**Requirements that did not change:** FR-1 to FR-9, DR-1 to DR-4, IR-1, and CR-3 were built as
written. Changes to how they are built or tested are listed below. The only requirement whose
wording changed is CR-2.

---

## CR-1 (client-side only) — 2026-11-20

**Change:** Revised how CR-1 is tested. The requirement itself is unchanged.

**Original:** "The interface must load and run entirely client-side, with no server required."
How to Test: "This constraint is inherent to our tech stack, so we don't need to add tests."

**Revised:** Same requirement, now with an automated end-to-end test
(`tests/e2e/constraints.spec.ts`). It loads the built app and checks that every network request
goes to the app's own origin.

**Reason:** The tech stack makes a backend unnecessary, but it doesn't stop a dependency from
quietly calling an outside server, such as a font or icon CDN. A test catches that. It paid off
when we added the Figtree font on 2026-12-13: we bundled it with the app instead of loading it
from Google Fonts, and the test confirmed the app still makes no outside requests.

## Student data model: saved events store when they were saved — 2026-12-02

**Change:** Revised the `Student` data model.

**Original:** The state diagram's background model stored saved events as a list of event
references: `user: {savedEvents[], followedClubs[]}`. Part 3 said the StudentStore would be
"seeded from a data file."

**Revised:** Each saved event is stored as `{ eventId, savedAt }`. The StudentStore starts
empty and is saved to localStorage, not seeded from a file.

**Reason:** The specification says Saved Events lists bookmarks "newest first," meaning most
recently saved, not soonest event. A plain list of ids can't tell when each one was saved, so we
store a timestamp. The store starts empty because there is no login (CR-3): every new visitor
should start with nothing saved or followed. Seeding the student would make the app look like
it belonged to someone else.

## Architecture: new UiStore and selectors layer — 2026-12-02

**Change:** Added a fourth store and a selectors module that the architecture in Part 3 didn't
list.

**Original:** Part 3 listed three data components: StudentStore, ClubStore and EventStore. The
state diagram kept `ui: {selectedWeek, activeTags[], activeClubs[], previousView}` in the
background model but didn't say which store owns it.

**Revised:**

- **UiStore** (`src/stores/uiStore.ts`) holds the selected week and the active tag and club
  filters. It is kept in memory only and never written to localStorage.
- **Selectors** (`src/stores/selectors.ts`) are pure functions that work out which events the
  calendar shows for the selected week and filters, and which of a club's events are upcoming
  or past.
- `previousView` was dropped. The Club Profile's Back button uses the browser's history instead, and the event page links back to All Campus Events.

**Reason:** DR-3 and DR-4 say filters and the selected week must last across page navigation
but not across sessions, while DR-1 and DR-2 say saved events and followed clubs must last
across sessions. Putting both kinds of state in the StudentStore would mean persisting only
part of it. A separate in-memory store meets both requirements naturally: it survives moving
between pages, and a reload starts fresh. Keeping the filtering logic in pure selectors lets
us unit-test it without rendering the calendar. We dropped `previousView` because the browser
already tracks the previous page, including when a student arrives from a link, and copying it
into a store would let the two disagree.

## Navbar: no profile icon — 2026-12-04

**Change:** Removed the profile icon from the navbar.

**Original:** The paper prototype screens in Figure 1 show a profile icon in the top-right
corner of every page.

**Revised:** The navbar has only the HuskyBoard logo and the Home, Browse Clubs and Saved
Events links, each with a text label and an icon, and the current page highlighted.

**Reason:** The specification already settled on no login (CR-3), so there is no profile page
for the icon to open. An icon that does nothing breaks IR-1's idea that every clickable control
explains itself, and it suggests an account that doesn't exist.

## Feedback after every action (toast messages) — 2026-12-09

**Change:** Added a confirmation message for more actions than the specification required.

**Original:** FR-5 requires a download message. Elsewhere, Part 1 describes feedback as the
control changing: "the bookmark fills in on save, Follow becomes Following."

**Revised:** Besides the control changing, a short message appears after saving or unsaving
from the event page or Saved Events, following or unfollowing a club, and downloading a
.ics file ("Calendar file created").

**Reason:** Our paper prototype testing with 13 observers led to the rule "every action now
shows a visible result." A changed icon is easy to miss, and on Saved Events, unsaving removes
the row entirely, so nothing is left on the screen to show that it worked. A message names what
just happened ("Following Cheese Club") even when the control itself is gone. Repeating the same
action replaces the message instead of stacking new ones.

## Event posters, with a generated flyer as a fallback — 2026-12-09 and 2026-12-13

**Change:** Added a rule for events without a poster, and replaced the placeholder seed events
with real ones.

**Original:** The Event Page "shows the club (with a Follow button), date, time, location,
poster, description, and tags." The specification doesn't say what happens when an event has
no poster.

**Revised:** Each event has an optional `posterUrl`. If it's set, the poster is shown in a
4:5 frame on the event page, the calendar preview (FR-10) and the Club Profile. If it isn't,
the app draws a flyer from the event's title, club and tag colors. The seed data now uses
14 real events from 8 Northeastern clubs, with their actual posters. Their dates, times and
locations match the posters.

**Reason:** In a real version, clubs would post events without always uploading a graphic, and
an empty gray box makes a page look broken. The generated flyer keeps every page looking
finished. We switched to real posters so that testers and graders see what a student would
actually see, and so the event details match the graphics.

## Browse Clubs: fuzzy search and followed-clubs sidebar — 2026-12-10

**Change:** Expanded the Browse Clubs search.

**Original:** Browse Clubs is "a searchable list of Northeastern clubs highlighting which ones
the student follows."

**Revised:**

- The search matches loosely, so typos, partial words and acronyms still find the club.
- Pressing Escape clears the search.
- A search with no results shows a message and a **Show all clubs** button.
- A **Following** sidebar lists the clubs the student follows, with an Unfollow button for
  each (as in the Screen 4 sketch).

**Reason:** First-year and transfer students, the users most affected by the problem, often
don't know a club's exact name or its acronym (KASA, HSG, AKPsi). An exact-match search would
show nothing and look like the club doesn't exist. The empty-state button gives a way back to
the full list.


## Sidebars: two specific sidebars instead of one reusable one — 2026-12-10 and 2026-12-12

**Change:** Replaced the planned generic component with two specific ones.

**Original:** Part 3 listed "SideBar: A collapsible sidebar that can be reused."

**Revised:** `FilterSidebar` (Home) holds the Following and Tags filters. Its Tags list can be
collapsed, and it has select-all and clear-all controls. `FollowedClubsSidebar` (Browse Clubs)
lists followed clubs with Unfollow buttons.

**Reason:** Once built, the two sidebars had almost nothing in common besides their position.
One is a list of checkboxes that changes the calendar. The other is a list of links and
buttons that changes the student's follows. A shared component would have needed options for
nearly everything. Both still use the same layout and tooltip components.

## FR-10 (event preview on hover) — 2026-12-12

**Change:** Built a nice-to-have requirement and expanded it.

**Original:** "Hovering over events in the calendar overview shows a preview pop-up of the
event's graphic" (Nice-To-Have).

**Revised:** Hovering over or tabbing to an event card shows a pop-up with the event's poster
plus its title, club, date, time and location. It opens beside the card and moves to the other
side near the edge of the screen instead of covering the card.

**Reason:** Calendar cards are small, so the title is often cut off and the location doesn't
fit. Showing the details in the preview lets students compare events in a week without opening
each one. Opening it on keyboard focus too means keyboard users get the same preview.

## CR-2 (mobile viewports) — 2026-12-12

**Change:** Revised requirement CR-2.

**Original:** "Application doesn't support mobile viewport." How to Test: "An end-to-end test
that expects a warning/error when the viewport is too small."

**Revised:** "The calendar doesn't support mobile viewports." When the window is narrower than
1024 px, the Home page shows "Calendar is not supported on mobile viewports" instead of the
calendar. The other pages (event pages, Saved Events, Browse Clubs, Club Profile) still work at
any width. The end-to-end test checks both.

**Reason:** Part 3 explained that we weren't supporting mobile because of "challenges
implementing a weekly calendar view on smaller viewports." That problem only affects the
calendar. The other pages are single-column lists that already work on a phone. Blocking the
whole app would also break links shared to a phone, for example a friend texting an event
page link.

## Club Profile: past events in a disclosure — 2026-12-13

**Change:** Added past events to the Club Profile.

**Original:** The Club Profile "shows a club's description, a Follow/Following button, and its
upcoming events."

**Revised:** Upcoming events are always shown, soonest first. Past events are in a
**Past events** section that starts closed, most recent first, with grayed-out posters. Clubs
with only past events show "No upcoming events." A Back button returns to the page the student
came from, or to Browse Clubs if they opened the link directly.

**Reason:** Only showing upcoming events made clubs with recent activity look inactive.
Students deciding whether to join want to know what a club usually does. Keeping past events
closed by default leaves the page focused on what's coming up, as the specification describes.
