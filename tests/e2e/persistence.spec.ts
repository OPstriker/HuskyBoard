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

test.fixme('DR-4: selected week persists across page navigation, not sessions', async () => {
    // 1. Go to Home (/) and move forward one week
    // 2. Navigate to Browse Clubs, then back to Home and expect the same week shown
    // 3. Open a new browser context (new session) and expect the current week shown
})
