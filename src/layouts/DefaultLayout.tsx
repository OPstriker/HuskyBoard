import { Container } from '@chakra-ui/react'
import { Outlet } from 'react-router'
import { Navbar } from '../components/Navbar'
import { Toaster } from '../components/Toaster'

/** Shared layout for every page: the navbar on top, the current page below. */
export function DefaultLayout() {
    return (
        <>
            <Navbar />
            <Container as="main" maxW="7xl" py="8">
                <Outlet />
            </Container>
            <Toaster />
        </>
    )
}
