import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { render, screen } from '@testing-library/react'
import App from '../../src/App'

describe('App', () => {
    it('renders without crashing', () => {
        render(
            <ChakraProvider value={defaultSystem}>
                <App />
            </ChakraProvider>,
        )
        expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    })
})
