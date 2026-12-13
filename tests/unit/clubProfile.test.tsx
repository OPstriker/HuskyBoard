import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEventStore } from '../../src/stores'
import { renderWithRouter } from '../utils/renderWithRouter'

// Look titles up from the seed data so these tests don't break if a title is reworded.
const titleOf = (id: string) => {
    const event = useEventStore.getState().events.find((e) => e.id === id)
    if (!event) throw new Error(`Seed event "${id}" not found`)
    return event.title
}

describe('Club Profile events', () => {
    // Freeze "now" so which events count as past doesn't change as real days go by.
    // Only Date is faked, so userEvent's timers still work.
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] })
        vi.setSystemTime(new Date('2026-12-10T12:00:00-05:00'))
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it('shows upcoming events and hides past events until the disclosure is opened', async () => {
        const user = userEvent.setup()
        renderWithRouter('/clubs/kasa')

        const upcoming = await screen.findByRole('list', { name: /upcoming events/ })
        expect(within(upcoming).getAllByRole('listitem')).toHaveLength(1)
        expect(
            within(upcoming).getByRole('link', { name: titleOf('kasa-choom-workshop-4') }),
        ).toBeInTheDocument()

        const trigger = screen.getByRole('button', { name: 'Past events (2)' })
        expect(trigger).toHaveAttribute('aria-expanded', 'false')
        expect(screen.queryByRole('list', { name: /past events/ })).not.toBeInTheDocument()

        await user.click(trigger)
        expect(trigger).toHaveAttribute('aria-expanded', 'true')
        const past = await screen.findByRole('list', { name: /past events/ })
        // Most recent first
        expect(
            within(past)
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual([titleOf('kasa-live-dating-show'), titleOf('kasa-hwachae-night')])

        await user.click(trigger)
        await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
        await waitFor(() =>
            expect(screen.queryByRole('list', { name: /past events/ })).not.toBeInTheDocument(),
        )
    })

    it('says there are no upcoming events when a club only has past events', async () => {
        renderWithRouter('/clubs/nuts')

        expect(await screen.findByText('No upcoming events.')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Past events (1)' })).toHaveAttribute(
            'aria-expanded',
            'false',
        )
    })

    it('has no past events disclosure when a club has no past events', async () => {
        renderWithRouter('/clubs/cheese-club')

        expect(await screen.findByRole('list', { name: /upcoming events/ })).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /past events/i })).not.toBeInTheDocument()
    })
})
