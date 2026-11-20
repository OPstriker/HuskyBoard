import { render, screen } from '@testing-library/react'
import App from '../../src/App'

describe('App', () => {
    it('renders without crashing', () => {
        render(<App />)
        expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    })
})