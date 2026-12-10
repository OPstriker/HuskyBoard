import { expect, test } from '@playwright/test'

// Event times are shown in the browser's time zone, so pin it for the date/time checks.
test.use({ timezoneId: 'America/New_York' })

const EVENT_URL = '/events/kasa-hwachae-night'

test("event page shows the event's title, club, date, time, location, description and tags", async ({
    page,
}) => {
    await page.goto(EVENT_URL)
    const main = page.getByRole('main')

    await expect(main.getByRole('heading', { level: 1, name: 'Hwachae Night' })).toBeVisible()
    await expect(
        main.getByRole('link', { name: 'Korean American Student Association' }),
    ).toBeVisible()
    await expect(main.getByText('Thursday, December 3, 2026')).toBeVisible()
    await expect(main.getByText('7 – 9 PM')).toBeVisible()
    await expect(main.getByText('Curry Student Center 226')).toBeVisible()
    await expect(main.getByText('Join us for a fun night of games')).toBeVisible()
    await expect(main.getByText('Food', { exact: true })).toBeVisible()
    await expect(main.getByText('Culture', { exact: true })).toBeVisible()
})

test('event page shows a message for an event that does not exist', async ({ page }) => {
    await page.goto('/events/no-such-event')
    await expect(page.getByRole('heading', { level: 1, name: 'Event not found' })).toBeVisible()
})

test('FR-5: Download (.ics) creates a calendar file and shows a message', async ({ page }) => {
    await page.goto(EVENT_URL)

    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Download (.ics)' }).click()
    const download = await downloadPromise

    // The file's contents are checked in tests/unit/ics.test.ts.
    expect(download.suggestedFilename()).toBe('kasa-hwachae-night.ics')

    await expect(page.getByText('Calendar file created')).toBeVisible()
})
