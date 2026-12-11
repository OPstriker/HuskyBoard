import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRouter } from '../utils/renderWithRouter'

describe('routes', () => {
    it.each([
        ['/', 'All Campus Events'],
        ['/saved', 'Saved Events'],
        ['/clubs', 'Browse Clubs'],
        ['/clubs/kasa', 'Korean American Student Association'],
        ['/clubs/no-such-club', 'Club not found'],
        ['/events/kasa-hwachae-night', 'Hwachae Night'],
        ['/events/no-such-event', 'Event not found'],
        ['/no-such-page', 'Page not found'],
    ])('%s shows the "%s" page', async (path, heading) => {
        renderWithRouter(path)
        expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    })

    it('marks the current page in the navbar', async () => {
        renderWithRouter('/clubs')
        expect(await screen.findByRole('link', { name: 'Browse Clubs' })).toHaveAttribute(
            'aria-current',
            'page',
        )
        expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
    })

    it('navigates when a navbar link is clicked', async () => {
        const user = userEvent.setup()
        const { router } = renderWithRouter('/')

        await user.click(await screen.findByRole('link', { name: 'Saved Events' }))

        expect(router.state.location.pathname).toBe('/saved')
        expect(
            await screen.findByRole('heading', { level: 1, name: 'Saved Events' }),
        ).toBeInTheDocument()
    })
})
