import { expect, test } from '@playwright/test'

// Wednesday, Dec 9 2026: week of Dec 6–12 has 7 seed events across multiple tags and clubs.
const FIXED_DATE = new Date('2026-12-09T12:00:00-05:00')

test('FR-2: applying and clearing sidebar filters filters the calendar', async ({ page }) => {
    await page.clock.setFixedTime(FIXED_DATE)
    await page.goto('/')

    const main = page.getByRole('main')
    const sidebar = main.getByRole('complementary', { name: 'Filters' })
    const eventLinks = main.locator('a[href^="/events/"]')

    // 1. Default unfiltered week has 7 events
    await expect(eventLinks).toHaveCount(7)

    // 2. Select the "Food" tag filter -> 4 events in Dec 6–12 are tagged Food
    await sidebar.locator('label', { hasText: /^Food$/ }).click()
    await expect(sidebar.getByRole('checkbox', { name: 'Food', exact: true })).toBeChecked()
    await expect(eventLinks).toHaveCount(4)
    await expect(main.getByRole('status')).toContainText('Showing 4 of 7 events')
    await expect(main.getByRole('link', { name: /Live Dating Show/i })).toBeVisible()
    await expect(main.getByRole('link', { name: /Case Workshop/i })).toBeHidden()

    // 3. Add a second tag filter ("Career") -> OR'd within Tags (4 Food + 2 Career = 6)
    await sidebar.locator('label', { hasText: /^Career$/ }).click()
    await expect(eventLinks).toHaveCount(6)
    await expect(main.getByRole('status')).toContainText('Showing 6 of 7 events')
    await expect(main.getByRole('link', { name: /Case Workshop/i })).toBeVisible()

    // 4. Clear all filters -> original 7 events return
    await sidebar.getByRole('button', { name: 'Clear all' }).click()
    await expect(eventLinks).toHaveCount(7)
    await expect(sidebar.getByRole('checkbox', { name: 'Food', exact: true })).not.toBeChecked()
    await expect(sidebar.getByRole('button', { name: 'Clear all' })).toBeHidden()
})

test('FR-2: zero-match filter shows empty notice and Tags select-all/collapse controls work', async ({
    page,
}) => {
    await page.clock.setFixedTime(FIXED_DATE)
    await page.goto('/')

    const main = page.getByRole('main')
    const sidebar = main.getByRole('complementary', { name: 'Filters' })
    const eventLinks = main.locator('a[href^="/events/"]')

    // "Performance" has no events in the Dec 6–12 week
    await sidebar.locator('label', { hasText: /^Performance$/ }).click()
    await expect(eventLinks).toHaveCount(0)
    await expect(main.getByRole('status')).toContainText('No events match your filters this week')

    // Clear filters from the calendar toolbar empty notice
    await main.getByRole('button', { name: 'Clear filters' }).click()
    await expect(eventLinks).toHaveCount(7)

    // Parent "Tags" checkbox selects all tags, then clicking again clears all
    await sidebar.locator('label', { hasText: /^Tags$/ }).click()
    await expect(sidebar.getByRole('checkbox', { name: 'Tags', exact: true })).toBeChecked()
    await expect(sidebar.getByRole('checkbox', { name: 'Food', exact: true })).toBeChecked()

    await sidebar.locator('label', { hasText: /^Tags$/ }).click()
    await expect(sidebar.getByRole('checkbox', { name: 'Tags', exact: true })).not.toBeChecked()
    await expect(sidebar.getByRole('checkbox', { name: 'Food', exact: true })).not.toBeChecked()

    // Collapse and re-expand the Tags section
    await sidebar.getByRole('button', { name: 'Collapse Tags filters' }).click()
    await expect(sidebar.getByRole('list', { name: 'Tag filters' })).toBeHidden()

    await sidebar.getByRole('button', { name: 'Expand Tags filters' }).click()
    await expect(sidebar.getByRole('list', { name: 'Tag filters' })).toBeVisible()
})

test('FR-2: turning filters on and off does not shift the sidebar', async ({ page }) => {
    await page.clock.setFixedTime(FIXED_DATE)
    await page.goto('/')

    const sidebar = page.getByRole('main').getByRole('complementary', { name: 'Filters' })
    const tagList = sidebar.getByRole('list', { name: 'Tag filters' })
    const tagListTop = async () => (await tagList.boundingBox())?.y

    const before = await tagListTop()

    // Turning on a filter shows the active-filter count and "Clear all" in the header
    await sidebar.locator('label', { hasText: /^Food$/ }).click()
    await expect(sidebar.getByRole('button', { name: 'Clear all' })).toBeVisible()
    expect(await tagListTop()).toBe(before)

    await sidebar.getByRole('button', { name: 'Clear all' }).click()
    await expect(sidebar.getByRole('button', { name: 'Clear all' })).toBeHidden()
    expect(await tagListTop()).toBe(before)
})
