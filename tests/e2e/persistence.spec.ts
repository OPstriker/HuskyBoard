import { test } from '@playwright/test'

test.fixme('DR-3: filters persist across page navigation, not sessions', async () => {
    // 1. Go to Home (/) and apply a filter
    // 2. Navigate to Saved Events, then back to Home and expect the filter still applied
    // 3. Open a new browser context (new session) and expect no filters applied
})

test.fixme('DR-4: selected week persists across page navigation, not sessions', async () => {
    // 1. Go to Home (/) and move forward one week
    // 2. Navigate to Browse Clubs, then back to Home and expect the same week shown
    // 3. Open a new browser context (new session) and expect the current week shown
})
