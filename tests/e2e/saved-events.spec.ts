import { expect, test } from '@playwright/test'

test.fixme('FR-3: saving an event from the calendar adds it to Saved Events', async () => {
    // 1. Go to Home (/)
    // 2. Click the bookmark on an event card and expect the bookmark to fill in
    // 3. Go to Saved Events and expect the event at the top of the list
    // 4. Click the bookmark again and expect the event removed from Saved Events
})

test('FR-4: saving/unsaving from the event page updates the saved events list', async ({
    page,
}) => {
    const savedEventIds = () =>
        page.evaluate(() => {
            const stored = JSON.parse(localStorage.getItem('huskyboard-student') ?? 'null')
            return (stored?.state.savedEvents ?? []).map((s: { eventId: string }) => s.eventId)
        })

    // 1. Open an event page
    await page.goto('/events/kasa-hwachae-night')

    // 2. Click Save and expect the button to change to Saved
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Saved', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
    )
    await expect.poll(savedEventIds).toEqual(['kasa-hwachae-night'])

    // TODO: once the Saved Events page is built, go to it here and expect the event in the list.

    // 3. Click Saved again; expect the button back to Save and the event removed
    await page.getByRole('button', { name: 'Saved', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Save', exact: true })).toHaveAttribute(
        'aria-pressed',
        'false',
    )
    await expect.poll(savedEventIds).toEqual([])
})
