import { expect, test } from '@playwright/test'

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

test('FR-10 (nice-to-have): hovering an event shows a preview pop-up', async ({ page }) => {
    // Wednesday, Dec 9 2026: week of Dec 6–12 includes "Live Dating Show" (3 tags + description).
    await page.clock.setFixedTime(new Date('2026-12-09T12:00:00-05:00'))
    await page.goto('/')

    const main = page.getByRole('main')
    const eventLink = main.getByRole('link', { name: /Live Dating Show/i })

    // Hover over the event card and expect the preview pop-up with the event graphic and details
    await eventLink.hover()

    const preview = page.getByRole('tooltip')
    await expect(preview).toBeVisible()
    await expect(preview.getByRole('img', { name: 'Poster for Live Dating Show' })).toBeVisible()
    await expect(preview).toContainText('Korean American Student Association')
    await expect(preview).toContainText('BU George Sherman Union Ballroom')
    await expect(preview).toContainText('Looking for someone to text over break?')
    await expect(preview).toContainText('Food')

    // Moving the pointer away hides the preview pop-up
    await main.getByRole('heading', { level: 1, name: 'All Campus Events' }).hover()
    await expect(preview).toBeHidden()

    // Re-open, move cursor onto the preview card (stays open), and click to navigate to the event page
    await eventLink.hover()
    await expect(preview).toBeVisible()
    await preview.hover()
    await expect(preview).toBeVisible()
    await preview.click()
    await expect(page).toHaveURL('/events/kasa-live-dating-show')
    await expect(page.getByRole('heading', { level: 1, name: 'Live Dating Show' })).toBeVisible()
})
