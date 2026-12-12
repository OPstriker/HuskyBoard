import {
    Avatar,
    Box,
    Button,
    Flex,
    Heading,
    HStack,
    Icon,
    Link,
    LinkBox,
    LinkOverlay,
    Stack,
    Text,
} from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { PiBookmarkSimpleFill, PiCalendarBlank, PiClock, PiMapPin } from 'react-icons/pi'
import { Link as RouterLink } from 'react-router'
import { clubPath, eventPath } from '../routes/paths'
import type { CampusEvent, Club } from '../types'
import { formatFullDate, formatTimeRange } from '../utils/calendar'
import { Tooltip } from './Tooltip'

export interface SavedEventRowProps {
    event: CampusEvent
    club: Club | undefined
    onUnsave: () => void
}

/** One saved event: club logo, details, and a Saved button to unsave it. */
export function SavedEventRow({ event, club, onUnsave }: SavedEventRowProps) {
    const clubName = club?.name ?? event.clubId

    return (
        <LinkBox
            as="li"
            display="flex"
            alignItems="center"
            gap={{ base: '4', md: '5' }}
            p={{ base: '4', md: '5' }}
            borderBottomWidth="1px"
            borderColor="border"
            _last={{ borderBottomWidth: '0' }}
            transition="background-color 0.15s"
            _hover={{ bg: 'bg.subtle' }}
        >
            <Avatar.Root size={{ base: 'lg', md: '2xl' }} variant="solid" flexShrink="0">
                <Avatar.Fallback name={clubName} />
                {club?.logoUrl && <Avatar.Image src={club.logoUrl} alt="" />}
            </Avatar.Root>

            <Stack gap="1.5" flex="1" minW="0">
                {/*
                  The title's link covers the whole row, so the row opens the event page.
                  The link itself stays inline, so its tooltip sits next to the title text
                  instead of in the middle of the row.
                */}
                <Heading as="h2" size="md" letterSpacing="tight" lineClamp="2">
                    <Tooltip
                        content={`View details for ${event.title}`}
                        positioning={{ placement: 'right' }}
                    >
                        <LinkOverlay asChild>
                            <RouterLink to={eventPath(event.id)}>{event.title}</RouterLink>
                        </LinkOverlay>
                    </Tooltip>
                </Heading>

                {club ? (
                    <Box>
                        <Tooltip
                            content={`View ${club.name}'s profile`}
                            positioning={{ placement: 'right' }}
                        >
                            <Link asChild fontSize="sm" fontWeight="semibold" color="fg">
                                <RouterLink to={clubPath(club.id)}>{club.name}</RouterLink>
                            </Link>
                        </Tooltip>
                    </Box>
                ) : (
                    <Text fontSize="sm" fontWeight="semibold">
                        {clubName}
                    </Text>
                )}

                <Flex wrap="wrap" columnGap="4" rowGap="1" color="fg.muted" fontSize="sm">
                    <Detail icon={<PiCalendarBlank aria-hidden />}>
                        {formatFullDate(new Date(event.start))}
                    </Detail>
                    <Detail icon={<PiClock aria-hidden />}>
                        {formatTimeRange(event.start, event.end)}
                    </Detail>
                    <Detail icon={<PiMapPin aria-hidden />}>{event.location}</Detail>
                </Flex>
            </Stack>

            {/* Sits above the row's link so clicking it unsaves instead of opening the event */}
            <Box position="relative" zIndex="1" flexShrink="0">
                <Tooltip content="Remove from saved events">
                    <Button
                        rounded="full"
                        px="5"
                        variant="solid"
                        aria-label={`Remove ${event.title} from saved events`}
                        aria-pressed
                        onClick={onUnsave}
                    >
                        <PiBookmarkSimpleFill aria-hidden />
                        Saved
                    </Button>
                </Tooltip>
            </Box>
        </LinkBox>
    )
}

/** One icon + text pair in a row's date / time / location line. */
function Detail({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <HStack gap="1.5">
            <Icon boxSize="4" flexShrink="0">
                {icon}
            </Icon>
            <Text>{children}</Text>
        </HStack>
    )
}
