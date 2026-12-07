import { ChakraProvider, defaultSystem } from '@chakra-ui/react'
import { render } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { routes } from '../../src/routes'

/**
 * Renders the app's real routes starting at `initialPath`, using an in-memory
 * router instead of the browser's address bar. Returns the router so tests can
 * check `router.state.location`.
 */
export function renderWithRouter(initialPath = '/') {
    const router = createMemoryRouter(routes, { initialEntries: [initialPath] })
    const view = render(
        <ChakraProvider value={defaultSystem}>
            <RouterProvider router={router} />
        </ChakraProvider>,
    )
    return { ...view, router }
}
