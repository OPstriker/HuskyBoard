import { createToaster } from '@chakra-ui/react'

/**
 * Shows short pop-up messages (toasts) from anywhere in the app, e.g.
 *
 *   toaster.create({ type: 'success', title: 'Calendar file created' })
 *
 * The <Toaster /> component in DefaultLayout is what displays them.
 * Give a toast an `id` to replace the one already showing instead of stacking a new one.
 */
export const toaster = createToaster({
    placement: 'bottom-end',
    // Every message stays up for 5 seconds (Chakra's default for success is only 2).
    duration: 5000,
    max: 3,
    offsets: '1.5rem',
    pauseOnPageIdle: true,
})
