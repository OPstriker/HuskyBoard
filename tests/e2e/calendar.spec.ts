import { expect, test } from '@playwright/test'

// Wednesday, Dec 9 2026. The calendar opens on the week of Dec 6–12.
const FIXED_DATE = new Date('2026-12-09T12:00:00-05:00')

test('FR-1: clicking an event card opens the event page', async ({ page }) => {
    await page.clock.setFixedTime(FIXED_DATE)
    await page.goto('/')

    // 1. Click an event card in the week calendar
    const monday = page.getByRole('region', { name: 'Monday, Dec 7' })
    await monday.getByRole('link', { name: /Case Workshop/ }).click()

    // 2. Expect the event page for that event, with its club, date, time and location
    await expect(page).toHaveURL('/events/hsg-case-workshop')
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1, name: 'Case Workshop' })).toBeVisible()
    await expect(main.getByRole('link', { name: 'Huntington Strategy Group' })).toBeVisible()
    await expect(main).toContainText('December 7, 2026')
    await expect(main).toContainText('Virtual')
})

test('FR-6: change weeks with the arrows or the date-picker pop-up', async ({ page }) => {
    await page.clock.setFixedTime(FIXED_DATE)
    await page.goto('/')

    const main = page.getByRole('main')
    const weekButton = (label: string) => main.getByRole('button', { name: label, exact: true })
    const eventLink = (title: string) => main.getByRole('link', { name: new RegExp(title) })

    // 1. The calendar opens on the current week
    await expect(weekButton('Dec 6 – 12, 2026')).toBeVisible()
    await expect(eventLink('Live Dating Show')).toBeVisible()

    // 2. The next-week arrow shows the following week and its events
    await main.getByRole('button', { name: 'Next week' }).click()
    await expect(weekButton('Dec 13 – 19, 2026')).toBeVisible()
    await expect(eventLink('Cheesegiving')).toBeVisible()
    await expect(eventLink('Live Dating Show')).toHaveCount(0)

    // 3. The previous-week arrow goes back, including into the previous month
    await main.getByRole('button', { name: 'Previous week' }).click()
    await main.getByRole('button', { name: 'Previous week' }).click()
    await expect(weekButton('Nov 29 – Dec 5, 2026')).toBeVisible()
    await expect(eventLink('Hwachae Night')).toBeVisible()

    // 4. Typing a date in the pop-up jumps to the week containing it
    await weekButton('Nov 29 – Dec 5, 2026').click()
    await page.getByRole('textbox', { name: 'Enter a date' }).fill('12/16/2026')
    await page.getByRole('button', { name: 'Go', exact: true }).click()
    await expect(weekButton('Dec 13 – 19, 2026')).toBeVisible()

    // 5. A date that can't be read shows an error and leaves the week unchanged
    await weekButton('Dec 13 – 19, 2026').click()
    await page.getByRole('textbox', { name: 'Enter a date' }).fill('next tuesday')
    await page.getByRole('button', { name: 'Go', exact: true }).click()
    await expect(page.getByRole('alert')).toHaveText('Use YYYY-MM-DD or MM/DD/YYYY')
    await page.keyboard.press('Escape')
    await expect(weekButton('Dec 13 – 19, 2026')).toBeVisible()

    // 6. Picking a day in the month pop-up jumps to that week, across a year boundary
    await weekButton('Dec 13 – 19, 2026').click()
    await page.getByRole('button', { name: 'Next month' }).click()
    await expect(page.getByText('January 2027')).toBeVisible()
    await page.getByRole('button', { name: 'Tuesday, January 12, 2027' }).click()
    await expect(weekButton('Jan 10 – 16, 2027')).toBeVisible()
    await expect(main.locator('a[href^="/events/"]')).toHaveCount(0)

    // 7. Today returns to the current week
    await main.getByRole('button', { name: 'Today' }).click()
    await expect(weekButton('Dec 6 – 12, 2026')).toBeVisible()

    // 8. Each day's event list scrolls on its own, so a busy day doesn't stretch the page
    const dayList = page
        .getByRole('region', { name: 'Wednesday, Dec 9' })
        .getByRole('link', { name: /Live Dating Show/ })
    const scrollsInsideDay = await dayList.evaluate((link) => {
        const region = link.closest('[role="region"]')
        for (let el = link.parentElement; el && el !== region; el = el.parentElement) {
            if (getComputedStyle(el).overflowY === 'auto') return true
        }
        return false
    })
    expect(scrollsInsideDay).toBe(true)
})

test('FR-10 (nice-to-have): hovering an event shows a preview pop-up', async ({ page }) => {
    // The week of Dec 6–12 includes "Live Dating Show" (3 tags + description).
    await page.clock.setFixedTime(FIXED_DATE)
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
