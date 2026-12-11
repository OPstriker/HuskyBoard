import { expect, test } from '@playwright/test'

test('FR-8: clicking the club on an event page opens the club profile', async ({ page }) => {
    // 1. Open an event page
    await page.goto('/events/kasa-hwachae-night')

    // 2. Click the club name
    await page
        .getByRole('main')
        .getByRole('link', { name: 'Korean American Student Association' })
        .click()

    // 3. Expect the Club Profile page for that club
    await expect(page).toHaveURL('/clubs/kasa')
    await expect(
        page.getByRole('heading', { level: 1, name: 'Korean American Student Association' }),
    ).toBeVisible()
})

test('Back on a club profile returns to the page the student came from', async ({ page }) => {
    await page.goto('/events/kasa-hwachae-night')
    await page
        .getByRole('main')
        .getByRole('link', { name: 'Korean American Student Association' })
        .click()
    await expect(page).toHaveURL('/clubs/kasa')

    await page.getByRole('main').getByRole('button', { name: 'Back' }).click()
    await expect(page).toHaveURL('/events/kasa-hwachae-night')
})

test('FR-9: each navbar icon navigates to its page', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Main' })

    const destinations = [
        { link: 'Browse Clubs', url: '/clubs', heading: 'Browse Clubs' },
        { link: 'Saved Events', url: '/saved', heading: 'Saved Events' },
        { link: 'Home', url: '/', heading: 'All Campus Events' },
    ]

    for (const { link, url, heading } of destinations) {
        await test.step(`navigate to ${link}`, async () => {
            await nav.getByRole('link', { name: link }).click()
            await expect(page).toHaveURL(url)
            await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
            await expect(nav.getByRole('link', { name: link })).toHaveAttribute(
                'aria-current',
                'page',
            )
        })
    }
})
