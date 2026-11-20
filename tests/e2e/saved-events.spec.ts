import { test } from '@playwright/test'

test.fixme('FR-3: saving an event from the calendar adds it to Saved Events', async () => {
    // 1. Go to Home (/)
    // 2. Click the bookmark on an event card and expect the bookmark to fill in
    // 3. Go to Saved Events and expect the event at the top of the list
    // 4. Click the bookmark again and expect the event removed from Saved Events
})

test.fixme('FR-4: saving/unsaving from the event page updates Saved Events', async () => {
    // 1. Open an event page
    // 2. Click Save and expect the button to change to Saved
    // 3. Go to Saved Events and expect the event in the list
    // 4. Return to the event, click Save again; expect it removed from Saved Events
})