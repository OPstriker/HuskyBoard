# HuskyBoard Instructions

This guide explains how to start HuskyBoard and how to complete each of the six student
tasks from our project report. For installation details and scripts, see
[README.md](README.md).

## Starting the App

1. Install [Node.js](https://nodejs.org/) 22 or later.
2. In the project folder, install dependencies:

    ```bash
    npm install
    ```

3. Start the development server:

    ```bash
    npm run dev
    ```

4. Open http://localhost:5173 in a desktop browser. The weekly calendar needs a window at
   least 1024px wide. On a narrower window, the Home page shows a "Calendar is not
   supported on mobile viewports" message, and the other pages still work.

There is no account or login. Your saved events and followed clubs are stored in your
browser and are still there the next time you open HuskyBoard in the same browser.

## Getting Around

The navigation bar at the top of every page has three labeled links:

| Link         | Page                                     |
| ------------ | ---------------------------------------- |
| Home         | "All Campus Events", the weekly calendar |
| Browse Clubs | A searchable list of clubs               |
| Saved Events | The events you have saved                |

The link for the page you are on is highlighted. Hover over any button or link to see a
tooltip describing what it does.

## Task 1: Browse the Calendar

1. Open **Home**. The calendar shows the current week, Sunday through Saturday, with each
   event as a card showing its title, club and time.
2. Use the **Previous week** and **Next week** arrows to move one week at a time.
3. To jump to a specific week, click the date button to open the date picker. Either pick a
   day in the month view, or type a date (`YYYY-MM-DD` or `MM/DD/YYYY`) and click **Go**.
4. Click **Today** to return to the current week.
5. Hover over an event card to see a preview with the event's poster and details. You
   can move the mouse onto the preview, and clicking it opens the event.
6. Click an event card to open its **Event Page**.

The week you choose stays selected while you visit other pages, and resets to the current
week when you reopen the app.

> The sample events are between December 2 and December 19, 2026. If the calendar is empty,
> use the date picker to go to a week in December 2026.

## Task 2: Save an Event

From the calendar:

1. Click the bookmark button on an event card. The bookmark fills in to show the event is
   saved.
2. Click it again to unsave the event.

From the Event Page:

1. Click **Save**. The button changes to **Saved**, and a message confirms the event was
   saved.
2. Click **Saved** to unsave it.

To see your saved events, open **Saved Events** in the navigation bar. The most recently
saved event is at the top. Click an event to open its Event Page, or click its remove
button to unsave it. If nothing is saved, the page shows a **Browse events** button that
returns to the calendar.

## Task 3: Filter by Tag

1. On **Home**, find the **Tags** section of the sidebar on the left.
2. Check one or more tags, such as **Food** or **Culture**. The calendar shows events with
   any of the checked tags.
3. Check the **Tags** heading checkbox to select or clear every tag at once, and use the
   arrow next to it to collapse or expand the list.
4. Click **Clear all** at the top of the sidebar to remove every filter.

If no events in the current week match your filters, the calendar says "No events match
your filters this week" and offers a button to clear them. Filters stay applied while you
visit other pages and reset when you reopen the app.

## Task 4: Download an Event

1. Open an event's **Event Page**.
2. Click **Download (.ics)**. Your browser downloads a calendar file named after the event,
   and a "Calendar file created" message appears.
3. Open the downloaded file to add the event to Google Calendar, Apple Calendar or another
   calendar app.

## Task 5: Browse Clubs

1. Open **Browse Clubs** in the navigation bar.
2. Type in the search box to find clubs by name, acronym or interest. Search tolerates
   small typos, and the text below the search box shows how many clubs match.
3. Click the clear button in the search box, or press **Escape**, to show every club again.
4. Click a club card to open that club's **Club Profile**. You can also open it by clicking
   the club's name on an Event Page or in Saved Events.

On a Club Profile:

- The top shows the club's picture, name and description, with a **Follow** button.
- **Upcoming events** lists the club's events that haven't ended yet, soonest first. Click
  an event to open its Event Page. If the club has none, it says "No upcoming events."
- Click **Past events** to show or hide events that have already ended. The number in
  parentheses is how many there are.
- Click **Back** to return to the page you came from.

## Task 6: Follow a Club

1. Click **Follow** on a club card in **Browse Clubs**, on a **Club Profile**, or next to
   the club's name on an **Event Page**. The button changes to **Following**, and a message
   confirms it.
2. On **Home**, the club now appears under **Following** in the sidebar. Check it to show
   only that club's events. If you also check tags, the calendar shows that club's events
   with those tags.
3. The **Followed Clubs** sidebar on Browse Clubs lists every club you follow.
4. To unfollow, click **Following**, or the unfollow button in the Followed Clubs sidebar.
   The club is removed from the Following filter.

If you are not following any clubs, the Following section on Home shows a **Browse clubs**
link.
