import { expect, test } from '@playwright/test'

test.fixme('IR-1: every clickable component has a tooltip', async () => {
    // 1. Visit each page
    // 2. For every button and link, hover it
    // 3. Expect an element with tooltip to appear
})

test('IR-1: navbar links show a tooltip on hover', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Main' })

    const tooltips = [
        { link: 'Home', text: 'All Campus Events calendar' },
        { link: 'Browse Clubs', text: 'Search and follow clubs' },
        { link: 'Saved Events', text: 'Events you have saved' },
    ]

    for (const { link, text } of tooltips) {
        await test.step(`hover ${link}`, async () => {
            await nav.getByRole('link', { name: link }).hover()
            await expect(page.getByRole('tooltip').filter({ hasText: text })).toBeVisible()
        })
    }
})

test('IR-1: event page buttons and links show a tooltip on hover', async ({ page }) => {
    await page.goto('/events/kasa-hwachae-night')
    const main = page.getByRole('main')

    const tooltips = [
        {
            control: main.getByRole('link', { name: 'All Campus Events' }),
            text: 'Back to the All Campus Events calendar',
        },
        {
            control: main.getByRole('link', { name: 'Korean American Student Association' }),
            text: "View Korean American Student Association's profile",
        },
        {
            control: main.getByRole('button', { name: 'Follow', exact: true }),
            text: 'Follow Korean American Student Association',
        },
        {
            control: main.getByRole('button', { name: 'Save', exact: true }),
            text: 'Save this event',
        },
        {
            control: main.getByRole('button', { name: 'Download (.ics)' }),
            text: 'Download a calendar file',
        },
    ]

    for (const { control, text } of tooltips) {
        await test.step(`hover "${text}"`, async () => {
            await control.hover()
            await expect(page.getByRole('tooltip').filter({ hasText: text })).toBeVisible()
        })
    }
})

test('IR-1: browse clubs page buttons and links show a tooltip on hover', async ({ page }) => {
    await page.goto('/clubs')
    const main = page.getByRole('main')
    const sidebar = main.getByRole('complementary', { name: 'Followed Clubs' })

    // Club card
    const followButton = main.getByRole('button', { name: 'Follow Cheese Club' })
    await followButton.hover()
    await expect(page.getByRole('tooltip').filter({ hasText: 'Follow Cheese Club' })).toBeVisible()

    // Followed clubs sidebar
    await followButton.click()
    await sidebar.getByRole('button', { name: 'Unfollow Cheese Club' }).hover()
    await expect(
        page.getByRole('tooltip').filter({ hasText: 'Unfollow Cheese Club' }),
    ).toBeVisible()

    // Search controls
    await main.getByRole('searchbox', { name: 'Search clubs' }).fill('zzzzzz')
    await main.getByRole('button', { name: 'Clear search' }).hover()
    await expect(page.getByRole('tooltip').filter({ hasText: 'Clear search' })).toBeVisible()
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
