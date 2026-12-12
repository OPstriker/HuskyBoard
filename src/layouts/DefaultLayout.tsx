import { Box, Container, Flex } from '@chakra-ui/react'
import { Outlet, useMatches } from 'react-router'
import { Navbar } from '../components/Navbar'
import { Toaster } from '../components/Toaster'

interface RouteHandle {
    /**
     * Opts a route out of the centered max-width Container so edge-to-edge layouts
     * (like the Home page's left-docked filter sidebar) stay flush with the viewport
     * and navbar on wide screens.
     */
    fullBleed?: boolean
}

/** Shared layout for every page: the navbar on top, the current page below. */
export function DefaultLayout() {
    const matches = useMatches()
    const isFullBleed = matches.some(
        (match) => (match.handle as RouteHandle | undefined)?.fullBleed === true,
    )

    return (
        <Flex direction="column" minH="100vh">
            <Navbar />
            {isFullBleed ? (
                <Box as="main" flex="1" display="flex" flexDirection="column">
                    <Outlet />
                </Box>
            ) : (
                <Container as="main" maxW="7xl" py="8" flex="1">
                    <Outlet />
                </Container>
            )}
            <Toaster />
        </Flex>
    )
}
