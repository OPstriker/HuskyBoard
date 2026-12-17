import { expect, test } from '@playwright/test'

test('FR-3: saving an event from the calendar adds it to Saved Events', async ({ page }) => {
    // Wednesday, Dec 9 2026. The calendar opens on the week of Dec 6–12.
    await page.clock.setFixedTime(new Date('2026-12-09T12:00:00-05:00'))
    await page.goto('/')

    const main = page.getByRole('main')
    const nav = page.getByRole('navigation', { name: 'Main' })
    const savedRows = page.getByRole('list', { name: 'Saved events' }).getByRole('listitem')

    // 1. Click the bookmark on two event cards and expect each bookmark to fill in
    await main.getByRole('button', { name: 'Save Case Workshop' }).click()
    await expect(
        main.getByRole('button', { name: 'Remove Case Workshop from saved events' }),
    ).toHaveAttribute('aria-pressed', 'true')

    await page.clock.setFixedTime(new Date('2026-12-09T12:05:00-05:00'))
    await main.getByRole('button', { name: 'Save Live Dating Show' }).click()
    await expect(
        main.getByRole('button', { name: 'Remove Live Dating Show from saved events' }),
    ).toHaveAttribute('aria-pressed', 'true')

    // 2. Go to Saved Events and expect both, the most recently saved at the top
    await nav.getByRole('link', { name: 'Saved Events' }).click()
    await expect(savedRows).toHaveCount(2)
    await expect(savedRows.nth(0)).toContainText('Live Dating Show')
    await expect(savedRows.nth(1)).toContainText('Case Workshop')

    // 3. Back on Home the bookmarks are still filled; click one again to unsave it
    await nav.getByRole('link', { name: 'Home' }).click()
    await main.getByRole('button', { name: 'Remove Live Dating Show from saved events' }).click()
    await expect(main.getByRole('button', { name: 'Save Live Dating Show' })).toHaveAttribute(
        'aria-pressed',
        'false',
    )

    // 4. Saved Events no longer lists it
    await nav.getByRole('link', { name: 'Saved Events' }).click()
    await expect(savedRows).toHaveCount(1)
    await expect(savedRows.nth(0)).toContainText('Case Workshop')
})

test('FR-4: saving/unsaving from the event page updates the saved events list', async ({
    page,
}) => {
    const savedEventIds = () =>
        page.evaluate(() => {
            const stored = JSON.parse(localStorage.getItem('huskyboard-student') ?? 'null')
            return (stored?.state.savedEvents ?? []).map((s: { eventId: string }) => s.eventId)
        })
    const savedList = page.getByRole('list', { name: 'Saved events' })
    const goToSavedEvents = () => page.getByRole('link', { name: 'Saved Events' }).click()

    // 1. Open an event page
    await page.goto('/events/kasa-hwachae-night')

    // 2. Click Save and expect the button to change to Saved
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Saved', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
    )
    await expect.poll(savedEventIds).toEqual(['kasa-hwachae-night'])

    // 3. Go to Saved Events and expect the event in the list
    await goToSavedEvents()
    await expect(savedList.getByRole('listitem')).toHaveCount(1)
    await expect(savedList.getByRole('link', { name: 'Hwachae Night' })).toBeVisible()

    // 4. Return to the event, click Saved; expect the button back to Save and the event removed
    await savedList.getByRole('link', { name: 'Hwachae Night' }).click()
    await page.getByRole('button', { name: 'Saved', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Save', exact: true })).toHaveAttribute(
        'aria-pressed',
        'false',
    )
    await expect.poll(savedEventIds).toEqual([])

    await goToSavedEvents()
    await expect(page.getByRole('heading', { name: 'No saved events yet' })).toBeVisible()
})

test.describe('Saved Events page', () => {
    // Saves three events directly in localStorage, oldest save first.
    test.beforeEach(async ({ page }) => {
        await page.addInitScript(() => {
            localStorage.setItem(
                'huskyboard-student',
                JSON.stringify({
                    state: {
                        savedEvents: [
                            { eventId: 'nuts-secret-santa', savedAt: '2026-12-01T10:00:00.000Z' },
                            { eventId: 'kasa-hwachae-night', savedAt: '2026-12-02T10:00:00.000Z' },
                            { eventId: 'hsg-case-workshop', savedAt: '2026-12-03T10:00:00.000Z' },
                        ],
                        followedClubIds: [],
                    },
                    version: 0,
                }),
            )
        })
        await page.goto('/saved')
    })

    test('lists saved events, most recently saved first', async ({ page }) => {
        const rows = page.getByRole('list', { name: 'Saved events' }).getByRole('listitem')

        await expect(page.getByText('3 saved events')).toBeVisible()
        await expect(rows).toHaveCount(3)
        await expect(rows.nth(0)).toContainText('Case Workshop')
        await expect(rows.nth(1)).toContainText('Hwachae Night')
        await expect(rows.nth(2)).toContainText('Secret Santa Gift Reveal and Cookie Decorating')
    })

    test('clicking anywhere on a saved event opens its event page', async ({ page }) => {
        // Click a blank spot on the row, away from the title, to check the whole row is clickable
        await page
            .getByRole('listitem')
            .filter({ hasText: 'Hwachae Night' })
            .click({ position: { x: 600, y: 30 } })
        await expect(page).toHaveURL('/events/kasa-hwachae-night')
        await expect(page.getByRole('heading', { level: 1, name: 'Hwachae Night' })).toBeVisible()
    })

    test('unsaving removes the event, and the page shows a message once nothing is saved', async ({
        page,
    }) => {
        const rows = page.getByRole('list', { name: 'Saved events' }).getByRole('listitem')

        await page.getByRole('button', { name: 'Remove Hwachae Night from saved events' }).click()
        await expect(rows).toHaveCount(2)
        await expect(page.getByText('Removed from saved events')).toBeVisible()
        await expect(page).toHaveURL('/saved')

        await page.getByRole('button', { name: 'Remove Case Workshop from saved events' }).click()
        await page
            .getByRole('button', {
                name: 'Remove Secret Santa Gift Reveal and Cookie Decorating from saved events',
            })
            .click()
        await expect(page.getByRole('heading', { name: 'No saved events yet' })).toBeVisible()
    })
})
