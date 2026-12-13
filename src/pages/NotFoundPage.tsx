import { Heading, Link, Stack, Text } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router'
import { ROUTES } from '../routes/paths'

export function NotFoundPage() {
    return (
        <Stack gap="4">
            <Heading as="h1" size="2xl">
                Page not found
            </Heading>
            <Text>The page you are looking for does not exist.</Text>
            <Link asChild>
                <RouterLink to={ROUTES.home}>Back to All Campus Events</RouterLink>
            </Link>
        </Stack>
    )
}
