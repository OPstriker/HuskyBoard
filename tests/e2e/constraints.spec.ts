import { expect, test } from '@playwright/test'

test('CR-1: runs entirely client-side (no requests to outside servers)', async ({ page }) => {
    const requested: string[] = []
    page.on('request', (req) => requested.push(req.url()))

    await page.goto('/')
    await page.waitForLoadState('networkidle')

    const appOrigin = new URL(page.url()).origin
    const external = requested.filter(
        (url) => !url.startsWith('data:') && new URL(url).origin !== appOrigin,
    )
    expect(external).toEqual([])
})

test('CR-2: calendar shows a warning on small (mobile) viewports while other pages stay usable', async ({
    page,
}) => {
    // 1. Load Home (/) at a mobile viewport size
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    // 2. Expect the calendar to be replaced by a mobile-unsupported warning while the navbar stays usable
    const alert = page.getByRole('alert')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/calendar is not supported on mobile viewports/i)
    await expect(page.getByRole('button', { name: 'Previous week' })).toBeHidden()
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()

    // 3. Other pages (e.g. Browse Clubs) remain usable on mobile viewports without the warning
    await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: 'Browse Clubs' })
        .click()
    await expect(page.getByRole('heading', { level: 1, name: 'Browse Clubs' })).toBeVisible()
    await expect(alert).toBeHidden()

    // 4. Returning to Home and resizing up to desktop restores the weekly calendar
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Home' }).click()
    await expect(alert).toBeVisible()

    await page.setViewportSize({ width: 1280, height: 720 })
    await expect(alert).toBeHidden()
    await expect(page.getByRole('button', { name: 'Previous week' })).toBeVisible()
})

test('CR-3: works with clean storage and has no login', async ({ context, page }) => {
    // Playwright gives every test a fresh browser context: no cookies, no localStorage.
    // 1. Expect context.storageState() to have no cookies and no origins (clean storage)
    const storage = await context.storageState()
    expect(storage.cookies).toEqual([])
    expect(storage.origins).toEqual([])

    // 2. Go to Home (/)
    await page.goto('/')

    // 3. Expect the Home page to be visible
    await expect(page.getByRole('heading', { level: 1, name: 'All Campus Events' })).toBeVisible()

    // 4. Expect no password input on the page
    await expect(page.locator('input[type="password"]')).toHaveCount(0)

    // 5. Expect no Log in / Sign in / Sign up button or link
    const authPattern = /log ?in|sign ?in|sign ?up|register/i
    await expect(page.getByRole('button', { name: authPattern })).toHaveCount(0)
    await expect(page.getByRole('link', { name: authPattern })).toHaveCount(0)
})
