import { expect, test } from '@playwright/test'
import clubsSeed from '../../src/data/clubs.json' with { type: 'json' }

test('FR-7: Follow/Following on the event page updates the followed clubs list', async ({
    page,
}) => {
    const followedClubIds = () =>
        page.evaluate(
            () =>
                JSON.parse(localStorage.getItem('huskyboard-student') ?? 'null')?.state
                    .followedClubIds ?? [],
        )

    // 1. Open an event page and click Follow; expect the button to change to Following
    await page.goto('/events/kasa-hwachae-night')
    await page.getByRole('button', { name: 'Follow', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Following', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
    )
    await expect.poll(followedClubIds).toEqual(['kasa'])

    // 2. Click Following; expect the button back to Follow and the club removed
    await page.getByRole('button', { name: 'Following', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Follow', exact: true })).toHaveAttribute(
        'aria-pressed',
        'false',
    )
    await expect.poll(followedClubIds).toEqual([])
})

test('FR-7: a club followed from the event page shows up in the Following filter', async ({
    page,
}) => {
    // Wednesday, Dec 9 2026: week of Dec 6–12 has 7 events, including 1 KASA event ("Live Dating Show").
    await page.clock.setFixedTime(new Date('2026-12-09T12:00:00-05:00'))

    // 1. Open an event page and click Follow
    await page.goto('/events/kasa-hwachae-night')
    await page.getByRole('button', { name: 'Follow', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Following', exact: true })).toBeVisible()

    // 2. Go to Home and expect the club listed under the Following filter
    await page.getByRole('link', { name: 'All Campus Events' }).click()
    const main = page.getByRole('main')
    const sidebar = main.getByRole('complementary', { name: 'Filters' })
    const eventLinks = main.locator('a[href^="/events/"]')

    await expect(
        sidebar.getByRole('checkbox', { name: 'Korean American Student Association' }),
    ).toBeAttached()
    await expect(eventLinks).toHaveCount(7)

    // 3. Apply the Following filter and expect only that club's events to show on the calendar
    await sidebar.locator('label', { hasText: 'Korean American Student Association' }).click()
    await expect(eventLinks).toHaveCount(1)
    await expect(main.getByRole('link', { name: /Live Dating Show/i })).toBeVisible()

    // 4. Return to the event, click Following to unfollow, and expect the club removed from the filter
    await page.goto('/events/kasa-hwachae-night')
    await page.getByRole('button', { name: 'Following', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Follow', exact: true })).toBeVisible()

    await page.getByRole('link', { name: 'All Campus Events' }).click()
    await expect(
        sidebar.getByRole('checkbox', { name: 'Korean American Student Association' }),
    ).toHaveCount(0)
    await expect(sidebar.getByText(/aren't following any clubs yet/i)).toBeVisible()
    await expect(eventLinks).toHaveCount(7)
})

test('Browse Clubs page renders all club cards and an empty followed sidebar', async ({ page }) => {
    await page.goto('/clubs')
    const main = page.getByRole('main')

    await expect(main.getByRole('heading', { level: 1, name: 'Browse Clubs' })).toBeVisible()

    const sidebar = main.getByRole('complementary', { name: 'Followed Clubs' })
    await expect(sidebar.getByText(/aren't following any clubs yet/i)).toBeVisible()

    const clubList = main.getByRole('list', { name: 'Clubs' })
    await expect(clubList.getByRole('listitem')).toHaveCount(clubsSeed.length)

    for (const club of clubsSeed) {
        await expect(clubList.getByRole('link', { name: club.name })).toBeVisible()
        await expect(clubList.getByText(club.description)).toBeVisible()
    }
})

test('Browse Clubs page filters clubs with fuzzy search and clears with Escape', async ({
    page,
}) => {
    await page.goto('/clubs')
    const main = page.getByRole('main')
    const searchbox = main.getByRole('searchbox', { name: 'Search clubs' })
    const clubList = main.getByRole('list', { name: 'Clubs' })

    // Typo tolerance
    await searchbox.fill('chese')
    await expect(clubList.getByRole('link', { name: 'Cheese Club' })).toBeVisible()
    await expect(main.getByRole('status')).toContainText(/matching "chese"/i)

    // Acronym search
    await searchbox.fill('ner')
    await expect(clubList.getByRole('link', { name: 'Northeastern Electric Racing' })).toBeVisible()

    // Clear with Escape key
    await searchbox.press('Escape')
    await expect(searchbox).toHaveValue('')
    await expect(clubList.getByRole('listitem')).toHaveCount(clubsSeed.length)
})

test('Browse Clubs page shows empty state and resets on Show all clubs', async ({ page }) => {
    await page.goto('/clubs')
    const main = page.getByRole('main')
    const searchbox = main.getByRole('searchbox', { name: 'Search clubs' })

    await searchbox.fill('zzzzzz')
    await expect(main.getByText(/no clubs matched/i)).toBeVisible()

    await main.getByRole('button', { name: 'Show all clubs' }).click()
    await expect(searchbox).toHaveValue('')
    await expect(searchbox).toBeFocused()
    await expect(main.getByRole('list', { name: 'Clubs' }).getByRole('listitem')).toHaveCount(
        clubsSeed.length,
    )
})

test('Browse Clubs sidebar lists already-followed clubs and syncs follow/unfollow', async ({
    page,
}) => {
    // Follow a club from an event page first
    await page.goto('/events/kasa-hwachae-night')
    await page.getByRole('button', { name: 'Follow', exact: true }).click()

    // Navigate to Browse Clubs and verify KASA appears in the Followed Clubs sidebar
    await page.goto('/clubs')
    const main = page.getByRole('main')
    const sidebar = main.getByRole('complementary', { name: 'Followed Clubs' })
    await expect(
        sidebar.getByRole('link', { name: 'Korean American Student Association' }),
    ).toBeVisible()

    // Follow Cheese Club
    const followCheese = main.getByRole('button', { name: 'Follow Cheese Club' })
    await expect(followCheese).toHaveAttribute('aria-pressed', 'false')
    await followCheese.click()
    await expect(sidebar.getByRole('link', { name: 'Cheese Club' })).toBeVisible()

    // Unfollow KASA
    await sidebar
        .getByRole('button', { name: 'Unfollow Korean American Student Association' })
        .click()
    await expect(
        sidebar.getByRole('link', { name: 'Korean American Student Association' }),
    ).toBeHidden()
    await expect(
        main.getByRole('button', { name: 'Follow Korean American Student Association' }),
    ).toHaveAttribute('aria-pressed', 'false')
})

test('Browse Clubs page navigates to club profile when clicking a club card', async ({ page }) => {
    await page.goto('/clubs')
    const clubList = page.getByRole('main').getByRole('list', { name: 'Clubs' })

    await clubList.getByRole('link', { name: 'Cheese Club' }).click()
    await expect(page).toHaveURL('/clubs/cheese-club')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('Club Profile shows upcoming events and tucks past events into a disclosure', async ({
    page,
}) => {
    // Freeze "now" so KASA has 1 upcoming and 2 past events no matter when this runs.
    await page.clock.setFixedTime(new Date('2026-12-10T12:00:00-05:00'))
    await page.goto('/clubs/kasa')
    const main = page.getByRole('main')
    const pastList = main.getByRole('list', { name: /past events/ })

    await expect(
        main.getByRole('list', { name: /upcoming events/ }).getByRole('listitem'),
    ).toHaveCount(1)

    const trigger = main.getByRole('button', { name: 'Past events (2)' })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(pastList).toHaveCount(0)

    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(pastList.getByRole('listitem')).toHaveCount(2)

    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(pastList).toHaveCount(0)
})
