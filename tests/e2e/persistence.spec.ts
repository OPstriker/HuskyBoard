import { expect, test } from '@playwright/test'

const FIXED_DATE = new Date('2026-12-09T12:00:00-05:00')

test('DR-3: filters persist across page navigation, not sessions', async ({ browser, page }) => {
    await page.clock.setFixedTime(FIXED_DATE)
    await page.goto('/')

    const main = page.getByRole('main')
    const sidebar = main.getByRole('complementary', { name: 'Filters' })
    const eventLinks = main.locator('a[href^="/events/"]')

    // 1. Apply a filter on Home
    await sidebar.locator('label', { hasText: /^Food$/ }).click()
    await expect(sidebar.getByRole('checkbox', { name: 'Food', exact: true })).toBeChecked()
    await expect(eventLinks).toHaveCount(4)

    // 2. Navigate to Saved Events, then back to Home and expect the filter still applied
    const nav = page.getByRole('navigation', { name: 'Main' })
    await nav.getByRole('link', { name: 'Saved Events' }).click()
    await expect(page).toHaveURL('/saved')

    await nav.getByRole('link', { name: 'Home' }).click()
    await expect(page).toHaveURL('/')
    await expect(sidebar.getByRole('checkbox', { name: 'Food', exact: true })).toBeChecked()
    await expect(eventLinks).toHaveCount(4)

    // 3. Open a new browser context (new session) and expect no filters applied
    const freshContext = await browser.newContext()
    const freshPage = await freshContext.newPage()
    await freshPage.clock.setFixedTime(FIXED_DATE)
    await freshPage.goto('/')

    const freshSidebar = freshPage.getByRole('main').getByRole('complementary', { name: 'Filters' })
    await expect(
        freshSidebar.getByRole('checkbox', { name: 'Food', exact: true }),
    ).not.toBeChecked()
    await expect(freshPage.getByRole('main').locator('a[href^="/events/"]')).toHaveCount(7)

    await freshContext.close()
})

test('DR-4: selected week persists across page navigation, not sessions', async ({
    browser,
    page,
}) => {
    await page.clock.setFixedTime(FIXED_DATE)
    await page.goto('/')

    const main = page.getByRole('main')
    const nav = page.getByRole('navigation', { name: 'Main' })
    const weekButton = (label: string) => main.getByRole('button', { name: label, exact: true })

    // 1. Move forward one week on Home
    await expect(weekButton('Dec 6 – 12, 2026')).toBeVisible()
    await main.getByRole('button', { name: 'Next week' }).click()
    await expect(weekButton('Dec 13 – 19, 2026')).toBeVisible()

    // 2. Go to Browse Clubs, then back to Home and expect the same week
    await nav.getByRole('link', { name: 'Browse Clubs' }).click()
    await expect(page).toHaveURL('/clubs')
    await nav.getByRole('link', { name: 'Home' }).click()
    await expect(weekButton('Dec 13 – 19, 2026')).toBeVisible()

    // 3. Open an event from that week and return with "All Campus Events"; still the same week
    await main.getByRole('link', { name: /Cheesegiving/ }).click()
    await expect(page).toHaveURL('/events/cheese-cheesegiving')
    await main.getByRole('link', { name: /All Campus Events/ }).click()
    await expect(weekButton('Dec 13 – 19, 2026')).toBeVisible()

    // 4. Open a new browser context (new session) and expect the current week
    const freshContext = await browser.newContext()
    const freshPage = await freshContext.newPage()
    await freshPage.clock.setFixedTime(FIXED_DATE)
    await freshPage.goto('/')
    await expect(
        freshPage.getByRole('main').getByRole('button', { name: 'Dec 6 – 12, 2026', exact: true }),
    ).toBeVisible()

    await freshContext.close()
})
