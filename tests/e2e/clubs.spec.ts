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
