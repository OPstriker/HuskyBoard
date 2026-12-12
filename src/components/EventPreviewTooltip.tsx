import {
    Badge,
    Box,
    Flex,
    HStack,
    Icon,
    Link,
    Portal,
    Stack,
    Text,
    Tooltip as ChakraTooltip,
} from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { PiCalendarBlank, PiMapPin } from 'react-icons/pi'
import { Link as RouterLink } from 'react-router'
import { eventPath } from '../routes/paths'
import type { CampusEvent } from '../types'
import { formatTimeRange } from '../utils/calendar'
import { EventPoster } from './EventPoster'

export interface EventPreviewTooltipProps {
    event: CampusEvent
    clubName: string
    /** The clickable event card element that triggers the preview on hover/focus. */
    children: ReactNode
}

function formatShortDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    })
}

/**
 * Rich hover preview pop-up for calendar event cards (FR-10, IR-1).
 * Renders as a Chakra Tooltip (`role="tooltip"`) with a compact 4:5 EventPoster
 * on the left and full event metadata on the right.
 */
export function EventPreviewTooltip({ event, clubName, children }: EventPreviewTooltipProps) {
    const dateLabel = formatShortDate(event.start)
    const timeLabel = formatTimeRange(event.start, event.end)

    return (
        <ChakraTooltip.Root
            interactive
            openDelay={150}
            closeDelay={150}
            closeOnScroll={false}
            lazyMount
            unmountOnExit
            positioning={{
                placement: 'right-start',
                flip: ['left-start', 'top', 'bottom'],
                offset: { mainAxis: 8 },
            }}
        >
            <ChakraTooltip.Trigger asChild>{children}</ChakraTooltip.Trigger>
            <Portal>
                <ChakraTooltip.Positioner>
                    <ChakraTooltip.Content
                        bg="bg"
                        color="fg"
                        borderWidth="1px"
                        borderColor="border"
                        rounded="xl"
                        shadow="lg"
                        p="0"
                        overflow="hidden"
                        maxW="none"
                        w="440px"
                        fontWeight="normal"
                        transition="border-color 0.15s"
                        _hover={{ borderColor: 'border.emphasized' }}
                    >
                        <Link
                            asChild
                            display="block"
                            color="inherit"
                            textDecoration="none"
                            transition="background-color 0.15s"
                            _hover={{ textDecoration: 'none', bg: 'bg.subtle' }}
                        >
                            <RouterLink to={eventPath(event.id)}>
                                <Flex align="stretch">
                                    <Box
                                        w="160px"
                                        flexShrink="0"
                                        borderRightWidth="1px"
                                        borderColor="border"
                                    >
                                        <EventPoster event={event} clubName={clubName} size="sm" />
                                    </Box>

                                    <Flex
                                        direction="column"
                                        justify="space-between"
                                        gap="2.5"
                                        p="3.5"
                                        flex="1"
                                        minW="0"
                                    >
                                        <Stack gap="1.5" minW="0">
                                            <Box minW="0">
                                                <Text
                                                    fontSize="sm"
                                                    fontWeight="bold"
                                                    lineHeight="short"
                                                    lineClamp="2"
                                                >
                                                    {event.title}
                                                </Text>
                                                <Text
                                                    fontSize="xs"
                                                    fontWeight="medium"
                                                    color="fg.muted"
                                                    truncate
                                                    mt="0.5"
                                                >
                                                    {clubName}
                                                </Text>
                                            </Box>

                                            <Stack gap="0.5" color="fg.muted">
                                                <HStack gap="1.5" minW="0">
                                                    <Icon boxSize="3.5" flexShrink="0">
                                                        <PiCalendarBlank aria-hidden />
                                                    </Icon>
                                                    <Text fontSize="xs" truncate>
                                                        {dateLabel} · {timeLabel}
                                                    </Text>
                                                </HStack>

                                                <HStack gap="1.5" minW="0">
                                                    <Icon boxSize="3.5" flexShrink="0">
                                                        <PiMapPin aria-hidden />
                                                    </Icon>
                                                    <Text fontSize="xs" truncate>
                                                        {event.location}
                                                    </Text>
                                                </HStack>
                                            </Stack>

                                            {event.description && (
                                                <Text
                                                    fontSize="xs"
                                                    color="fg.muted"
                                                    lineHeight="short"
                                                    lineClamp="3"
                                                >
                                                    {event.description}
                                                </Text>
                                            )}
                                        </Stack>

                                        <Stack gap="1.5">
                                            {event.tags.length > 0 && (
                                                <Flex wrap="wrap" gap="1">
                                                    {event.tags.map((tag) => (
                                                        <Badge
                                                            key={tag}
                                                            size="sm"
                                                            variant="subtle"
                                                            fontWeight="normal"
                                                        >
                                                            {tag}
                                                        </Badge>
                                                    ))}
                                                </Flex>
                                            )}

                                            <Text fontSize="2xs" color="fg.subtle">
                                                Click to view full details
                                            </Text>
                                        </Stack>
                                    </Flex>
                                </Flex>
                            </RouterLink>
                        </Link>
                    </ChakraTooltip.Content>
                </ChakraTooltip.Positioner>
            </Portal>
        </ChakraTooltip.Root>
    )
}
