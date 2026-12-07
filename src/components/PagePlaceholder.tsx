import { Center, Heading, Stack, Text } from '@chakra-ui/react'

interface PagePlaceholderProps {
    title: string
}

export function PagePlaceholder({ title }: PagePlaceholderProps) {
    return (
        <Center minH="60vh">
            <Stack gap="2" textAlign="center">
                <Heading as="h1" size="2xl">
                    {title}
                </Heading>
                <Text color="fg.muted">Placeholder</Text>
            </Stack>
        </Center>
    )
}
