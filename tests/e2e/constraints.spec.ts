import { test, expect } from '@playwright/test'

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

test.fixme('CR-2: small (mobile) viewports show a warning', async () => {
    // 1. Go to Home (/)
    // 2. Expect a visible warning that mobile screens are not supported
})

test.fixme('CR-3: works with clean storage and has no login', async () => {
    // Playwright gives every test a fresh browser context: no cookies, no localStorage.
    // 1. Expect context.storageState() to have no cookies and no origins (clean storage)
    // 2. Go to Home (/)
    // 3. Expect the Home page to be visible
    // 4. Expect no password input on the page
    // 5. Expect no Log in / Sign in / Sign up button
})
