import { Container } from '@chakra-ui/react'
import { Outlet } from 'react-router'
import { Navbar } from '../components/Navbar'

/** Shared layout for every page: the navbar on top, the current page below. */
export function DefaultLayout() {
    return (
        <>
            <Navbar />
            <Container as="main" maxW="7xl" py="8">
                <Outlet />
            </Container>
        </>
    )
}
