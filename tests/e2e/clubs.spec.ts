import { expect, test } from '@playwright/test'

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

test.fixme('FR-7: a club followed from the event page shows up in the Following filter', async () => {
    // 1. Open an event page and click Follow
    // 2. Go to Home and expect the club listed under the Following filter.
    // 3. Apply the Following filter and expect only that club's events to show on calendar.
    // 4. Return to the event and click Following and expect the club removed from the filter.
})

test.describe('Club Profile', () => {
    test.beforeEach(async ({ page }) => {
        // Freeze "now" at Dec 2 so Kasa has two upcoming events and one past one
        await page.clock.setFixedTime(new Date('2026-12-02T12:00:00-05:00'))
        await page.goto('/clubs/kasa')
    })

    test('Follow/Following on the club profile updates the followed clubs list', async ({
        page,
    }) => {
        const followedClubIds = () =>
            page.evaluate(
                () =>
                    JSON.parse(localStorage.getItem('huskyboard-student') ?? 'null')?.state
                        .followedClubIds ?? [],
            )
        const main = page.getByRole('main')

        await main.getByRole('button', { name: 'Follow', exact: true }).click()
        await expect(main.getByRole('button', { name: 'Following', exact: true })).toHaveAttribute(
            'aria-pressed',
            'true',
        )
        await expect.poll(followedClubIds).toEqual(['kasa'])

        // The event page shares the same state, so it shows Following too
        await main.getByRole('link', { name: 'Hwachae Night' }).click()
        await expect(page.getByRole('button', { name: 'Following', exact: true })).toBeVisible()
    })

    test("lists the club's upcoming events first, then past events", async ({ page }) => {
        const rows = page
            .getByRole('list', { name: 'Korean American Student Association events' })
            .getByRole('listitem')

        await expect(rows).toHaveCount(3)
        await expect(rows.nth(0)).toContainText('Hwachae Night')
        await expect(rows.nth(0)).toContainText('Upcoming')
        await expect(rows.nth(1)).toContainText('Live Dating Show')
        await expect(rows.nth(1)).toContainText('Upcoming')
        await expect(rows.nth(2)).toContainText('Choom Workshop #4')
        await expect(rows.nth(2)).toContainText('Past')
    })

    test('clicking an event opens its event page', async ({ page }) => {
        await page.getByRole('main').getByRole('link', { name: 'Hwachae Night' }).click()
        await expect(page).toHaveURL('/events/kasa-hwachae-night')
        await expect(page.getByRole('heading', { level: 1, name: 'Hwachae Night' })).toBeVisible()
    })
})
