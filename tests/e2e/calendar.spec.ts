import { test } from '@playwright/test'

test.fixme('FR-1: clicking an event card opens the event page', async () => {
    // 1. Go to Home (/)
    // 2. Click an event card in the week calendar
    // 3. Expect the Event Page to show that event's title, club, date, time and location
})

test.fixme('FR-6: change weeks with the arrows or the date-picker pop-up', async () => {
    // 1. Go to Home (/) and note the displayed week
    // 2. Click the next-week arrow and expect the following week to show
    // 3. Click the previous-week arrow and expect the original week to show
    // 4. Open the date picker, choose a date in another month and expect that week to show
    // 5. Scroll within a day column and expect later events in that day to come into view
})

test.fixme('FR-10 (nice-to-have): hovering an event shows a preview pop-up', async () => {
    // 1. Go to Home (/)
    // 2. Hover over an event card
    // 3. Expect a pop-up showing the event's graphic
})
