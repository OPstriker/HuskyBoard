import { screen } from '@testing-library/react'
import { renderWithRouter } from '../utils/renderWithRouter'

describe('App', () => {
    it('renders the home page without crashing', async () => {
        renderWithRouter('/')
        expect(
            await screen.findByRole('heading', { level: 1, name: 'All Campus Events' }),
        ).toBeInTheDocument()
    })
})
