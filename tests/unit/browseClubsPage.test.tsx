import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import clubsSeed from '../../src/data/clubs.json'
import { useStudentStore } from '../../src/stores'
import { renderWithRouter } from '../utils/renderWithRouter'

describe('BrowseClubsPage', () => {
    beforeEach(() => {
        localStorage.clear()
        useStudentStore.setState({ savedEvents: [], followedClubIds: [] })
    })

    it('renders all club cards with name and description and an empty followed sidebar', async () => {
        renderWithRouter('/clubs')

        expect(
            await screen.findByRole('heading', { level: 1, name: 'Browse Clubs' }),
        ).toBeInTheDocument()

        const sidebar = screen.getByRole('complementary', { name: 'Followed Clubs' })
        expect(within(sidebar).getByText(/aren't following any clubs yet/i)).toBeInTheDocument()

        const clubList = screen.getByRole('list', { name: 'Clubs' })
        expect(within(clubList).getAllByRole('listitem')).toHaveLength(clubsSeed.length)

        for (const club of clubsSeed) {
            expect(within(clubList).getByRole('link', { name: club.name })).toBeInTheDocument()
            expect(within(clubList).getByText(club.description)).toBeInTheDocument()
        }
    })

    it('filters clubs with fuzzy search and updates live', async () => {
        const user = userEvent.setup()
        renderWithRouter('/clubs')

        const searchbox = await screen.findByRole('searchbox', { name: 'Search clubs' })
        await user.type(searchbox, 'chese')

        const clubList = screen.getByRole('list', { name: 'Clubs' })
        expect(within(clubList).getByRole('link', { name: 'Cheese Club' })).toBeInTheDocument()
        expect(screen.getByRole('status')).toHaveTextContent(/matching "chese"/i)

        // Clear with escape
        await user.keyboard('{Escape}')
        expect(searchbox).toHaveValue('')
        expect(
            within(screen.getByRole('list', { name: 'Clubs' })).getAllByRole('listitem'),
        ).toHaveLength(clubsSeed.length)
    })

    it('shows an empty state and resets when clicking Show all clubs', async () => {
        const user = userEvent.setup()
        renderWithRouter('/clubs')

        const searchbox = await screen.findByRole('searchbox', { name: 'Search clubs' })
        await user.type(searchbox, 'zzzzzz')

        expect(screen.getByText(/no clubs matched/i)).toBeInTheDocument()
        await user.click(screen.getByRole('button', { name: 'Show all clubs' }))

        expect(searchbox).toHaveValue('')
        expect(searchbox).toHaveFocus()
        expect(
            within(screen.getByRole('list', { name: 'Clubs' })).getAllByRole('listitem'),
        ).toHaveLength(clubsSeed.length)
    })

    it('lists already-followed clubs in the sidebar and updates when following or unfollowing', async () => {
        useStudentStore.setState({ followedClubIds: ['kasa'] })
        const user = userEvent.setup()
        renderWithRouter('/clubs')

        const sidebar = await screen.findByRole('complementary', { name: 'Followed Clubs' })
        expect(
            within(sidebar).getByRole('link', { name: 'Korean American Student Association' }),
        ).toBeInTheDocument()

        // Follow
        const followCheese = screen.getByRole('button', { name: 'Follow Cheese Club' })
        expect(followCheese).toHaveAttribute('aria-pressed', 'false')
        await user.click(followCheese)

        expect(within(sidebar).getByRole('link', { name: 'Cheese Club' })).toBeInTheDocument()

        // Unfollow
        await user.click(
            within(sidebar).getByRole('button', {
                name: 'Unfollow Korean American Student Association',
            }),
        )
        expect(
            within(sidebar).queryByRole('link', { name: 'Korean American Student Association' }),
        ).not.toBeInTheDocument()
        expect(
            screen.getByRole('button', { name: 'Follow Korean American Student Association' }),
        ).toHaveAttribute('aria-pressed', 'false')
    })

    it('navigates to the club profile when clicking a club card link', async () => {
        const user = userEvent.setup()
        const { router } = renderWithRouter('/clubs')

        const clubList = await screen.findByRole('list', { name: 'Clubs' })
        await user.click(within(clubList).getByRole('link', { name: 'Cheese Club' }))

        expect(router.state.location.pathname).toBe('/clubs/cheese-club')
    })
})
