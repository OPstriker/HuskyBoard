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
