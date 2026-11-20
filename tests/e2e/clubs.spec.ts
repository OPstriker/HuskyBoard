import { test } from '@playwright/test'

test.fixme('FR-7: follow/unfollow a club from the event page updates the Following filter', async () => {
    // 1. Open an event page and click Follow and expect the button to update to following.
    // 2. Go to Home and expect the club listed under the Following filter.
    // 3. Apply the Following filter and expect only that club's events to show on calendar.
    // 4. Return to the event and click Following and expect the club removed from the filter.
})