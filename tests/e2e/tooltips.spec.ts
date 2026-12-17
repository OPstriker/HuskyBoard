import { expect, test, type Locator } from '@playwright/test'

/**
 * Scrolls an element into view, waits for the scroll to finish, then hovers it.
 * Tooltips close when the page scrolls. Playwright's hover() scrolls and moves the
 * mouse at once, so the browser's scroll event arrives after the pointer and closes
 * the tooltip. A real user scrolls first and hovers afterwards, as this does.
 */
async function scrollThenHover(target: Locator) {
    await target.scrollIntoViewIfNeeded()
    await target
        .page()
        .evaluate(
            () =>
                new Promise((resolve) =>
                    requestAnimationFrame(() => requestAnimationFrame(resolve)),
                ),
        )
    await target.hover()
}

test('IR-1: navbar links show a tooltip on hover', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Main' })

    await nav.getByRole('link', { name: 'Home' }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'All Campus Events calendar' }),
    ).toBeVisible()

    await nav.getByRole('link', { name: 'Browse Clubs' }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Search and follow clubs' }),
    ).toBeVisible()

    await nav.getByRole('link', { name: 'Saved Events' }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Events you have saved' }),
    ).toBeVisible()
})

test('IR-1: event page buttons and links show a tooltip on hover', async ({ page }) => {
    await page.goto('/events/kasa-hwachae-night')
    const main = page.getByRole('main')

    await main.getByRole('link', { name: 'All Campus Events' }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Back to the All Campus Events calendar' }),
    ).toBeVisible()

    await main.getByRole('link', { name: 'Korean American Student Association' }).hover()
    await expect(
        page
            .getByRole('tooltip')
            .filter({ hasText: "View Korean American Student Association's profile" }),
    ).toBeVisible()

    await main.getByRole('button', { name: 'Follow', exact: true }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Follow Korean American Student Association' }),
    ).toBeVisible()

    await main.getByRole('button', { name: 'Save', exact: true }).hover()
    await expect(page.getByRole('tooltip').filter({ hasText: 'Save this event' })).toBeVisible()

    await main.getByRole('button', { name: 'Download (.ics)' }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Download a calendar file' }),
    ).toBeVisible()
})

test('IR-1: browse clubs page buttons and links show a tooltip on hover', async ({ page }) => {
    await page.goto('/clubs')
    const main = page.getByRole('main')
    const sidebar = main.getByRole('complementary', { name: 'Followed Clubs' })

    // Club card
    const followButton = main.getByRole('button', { name: 'Follow Cheese Club' })
    await scrollThenHover(followButton)
    await expect(page.getByRole('tooltip').filter({ hasText: 'Follow Cheese Club' })).toBeVisible()

    // Followed clubs sidebar
    await followButton.click()
    await scrollThenHover(sidebar.getByRole('button', { name: 'Unfollow Cheese Club' }))
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Unfollow Cheese Club' }),
    ).toBeVisible()

    // Search controls
    await main.getByRole('searchbox', { name: 'Search clubs' }).fill('zzzzzz')
    await scrollThenHover(main.getByRole('button', { name: 'Clear search' }))
    await expect(page.getByRole('tooltip').filter({ hasText: 'Clear search' })).toBeVisible()
})

test('IR-1: home page filter sidebar controls show a tooltip on hover', async ({ page }) => {
    await page.goto('/')
    const main = page.getByRole('main')
    const sidebar = main.getByRole('complementary', { name: 'Filters' })

    await sidebar.getByRole('link', { name: 'Browse clubs' }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Search and follow clubs' }),
    ).toBeVisible()

    await sidebar.getByRole('button', { name: 'Collapse Following filters' }).hover()
    await expect(page.getByRole('tooltip').filter({ hasText: 'Collapse Following' })).toBeVisible()

    await sidebar.locator('label', { hasText: /^Tags$/ }).hover()
    await expect(page.getByRole('tooltip').filter({ hasText: 'Select all tags' })).toBeVisible()

    await sidebar.getByRole('button', { name: 'Collapse Tags filters' }).hover()
    await expect(page.getByRole('tooltip').filter({ hasText: 'Collapse Tags' })).toBeVisible()

    await sidebar.locator('label', { hasText: /^Food$/ }).hover()
    await expect(page.getByRole('tooltip').filter({ hasText: 'Filter by Food' })).toBeVisible()

    // Apply a tag filter and verify Clear all tooltip
    await sidebar.locator('label', { hasText: /^Food$/ }).click()
    await sidebar.getByRole('button', { name: 'Clear all' }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Clear all active filters' }),
    ).toBeVisible()

    // Follow a club and verify Following parent + club item tooltips
    await page.goto('/clubs')
    await page.getByRole('button', { name: 'Follow Cheese Club' }).click()
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Home' }).click()

    await sidebar.locator('label', { hasText: /^Following$/ }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Select all followed clubs' }),
    ).toBeVisible()

    await sidebar.locator('label', { hasText: 'Cheese Club' }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Filter by Cheese Club' }),
    ).toBeVisible()
})

test('IR-1: Saved Events page buttons and links show a tooltip on hover', async ({ page }) => {
    await page.addInitScript(() => {
        localStorage.setItem(
            'huskyboard-student',
            JSON.stringify({
                state: {
                    savedEvents: [
                        { eventId: 'kasa-hwachae-night', savedAt: '2026-12-02T10:00:00.000Z' },
                    ],
                    followedClubIds: [],
                },
                version: 0,
            }),
        )
    })
    await page.goto('/saved')
    const list = page.getByRole('list', { name: 'Saved events' })

    const tooltips = [
        {
            control: list.getByRole('link', { name: 'Hwachae Night' }),
            text: 'View details for Hwachae Night',
        },
        {
            control: list.getByRole('link', { name: 'Korean American Student Association' }),
            text: "View Korean American Student Association's profile",
        },
        {
            control: list.getByRole('button', { name: 'Remove Hwachae Night from saved events' }),
            text: 'Remove from saved events',
        },
    ]

    for (const { control, text } of tooltips) {
        await test.step(`hover "${text}"`, async () => {
            await control.hover()
            await expect(page.getByRole('tooltip').filter({ hasText: text })).toBeVisible()
        })
    }
})

test('IR-1: Saved Events empty state button shows a tooltip on hover', async ({ page }) => {
    await page.goto('/saved')
    await page.getByRole('main').getByRole('link', { name: 'Browse events' }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Back to the All Campus Events calendar' }),
    ).toBeVisible()
})
