import { Container, Heading, Link, Stack, Text } from '@chakra-ui/react'
import { isRouteErrorResponse, Link as RouterLink, useRouteError } from 'react-router'
import { ROUTES } from '../routes/paths'

/** Shown by React Router if a page throws an error while rendering. */
export function RouteErrorPage() {
    const error = useRouteError()
    const message = isRouteErrorResponse(error)
        ? `${error.status} ${error.statusText}`
        : error instanceof Error
          ? error.message
          : 'Unknown error'

    return (
        <Container py="8">
            <Stack gap="4">
                <Heading as="h1" size="2xl">
                    Something went wrong
                </Heading>
                <Text>{message}</Text>
                <Link asChild>
                    <RouterLink to={ROUTES.home}>Back to All Campus Events</RouterLink>
                </Link>
            </Stack>
        </Container>
    )
}
