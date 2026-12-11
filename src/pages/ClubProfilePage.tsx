import {
    Avatar,
    Badge,
    Box,
    Button,
    Center,
    Flex,
    Heading,
    HStack,
    Icon,
    LinkBox,
    LinkOverlay,
    Stack,
    Text,
} from '@chakra-ui/react'
import { useState } from 'react'
import { PiArrowLeft, PiCalendarBlank, PiMapPin } from 'react-icons/pi'
import { Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router'
import { FollowClubButton } from '../components/FollowClubButton'
import { Tooltip } from '../components/Tooltip'
import { eventPath, ROUTES } from '../routes/paths'
import {
    isEventPast,
    selectClubById,
    selectClubEvents,
    useClubStore,
    useEventStore,
} from '../stores'
import type { CampusEvent } from '../types'
import { formatFullDate, formatTimeRange } from '../utils/calendar'

/**
 * Club Profile: the club's picture, name and description,
 * a Follow button, and the club's events.
 */
export function ClubProfilePage() {
    const { clubId } = useParams()
    const club = useClubStore(selectClubById(clubId))
    const events = useEventStore((s) => s.events)
    // Read the time once when the page opens. Calling new Date() on every render
    // breaks the react-hooks "purity" lint rule.
    const [now] = useState(() => new Date())

    if (!club) {
        return <ClubNotFound />
    }

    const clubEvents = selectClubEvents(events, club.id, now)

    return (
        <Stack gap="8">
            <BackButton />

            {/* Header: picture, name and description, Follow button on the right (sketch) */}
            <Flex align="center" gap={{ base: '5', md: '8' }} wrap="wrap">
                <Avatar.Root
                    variant="solid"
                    flexShrink="0"
                    css={{ '--avatar-size': '7rem', '--avatar-font-size': '2.25rem' }}
                >
                    <Avatar.Fallback name={club.name} />
                    {club.logoUrl && <Avatar.Image src={club.logoUrl} alt="" />}
                </Avatar.Root>

                <Stack gap="2" flex="1" minW="0">
                    <Heading
                        as="h1"
                        size={{ base: '3xl', md: '4xl' }}
                        letterSpacing="tight"
                        lineHeight="1.1"
                    >
                        {club.name}
                    </Heading>
                    <Text color="fg.muted" fontSize="lg" lineHeight="tall" maxW="2xl">
                        {club.description}
                    </Text>
                </Stack>

                <Box alignSelf="flex-start">
                    <FollowClubButton club={club} size="md" />
                </Box>
            </Flex>

            {/* The club's events: upcoming first, then past */}
            <Stack gap="4">
                <Heading as="h2" size="xl" letterSpacing="tight">
                    Events
                </Heading>

                {clubEvents.length === 0 ? (
                    <NoEvents />
                ) : (
                    <Stack
                        as="ul"
                        aria-label={`${club.name} events`}
                        gap="0"
                        listStyleType="none"
                        rounded="3xl"
                        borderWidth="1px"
                        borderColor="border"
                        bg="bg"
                        shadow="sm"
                        overflow="hidden"
                    >
                        {clubEvents.map((event) => (
                            <ClubEventRow
                                key={event.id}
                                event={event}
                                isPast={isEventPast(event, now)}
                            />
                        ))}
                    </Stack>
                )}
            </Stack>
        </Stack>
    )
}

/**
 * Goes back to wherever the student came from (an event page or Browse Clubs).
 * If they opened this URL directly there is nothing to go back to, so it goes to Browse Clubs.
 */
function BackButton() {
    const navigate = useNavigate()
    const location = useLocation()
    // React Router gives the first page of a visit the key 'default'.
    const hasHistory = location.key !== 'default'

    return (
        <Box>
            <Tooltip content={hasHistory ? 'Go back to the previous page' : 'Go to Browse Clubs'}>
                <Button
                    variant="ghost"
                    size="sm"
                    rounded="full"
                    color="fg.muted"
                    ms="-3"
                    onClick={() => (hasHistory ? navigate(-1) : navigate(ROUTES.clubs))}
                >
                    <PiArrowLeft aria-hidden />
                    Back
                </Button>
            </Tooltip>
        </Box>
    )
}

/** Shown when the URL has a club id that doesn't exist. */
function ClubNotFound() {
    return (
        <Stack gap="4">
            <BackButton />
            <Heading as="h1" size="2xl">
                Club not found
            </Heading>
            <Text>This club doesn't exist or may have been removed.</Text>
        </Stack>
    )
}

interface ClubEventRowProps {
    event: CampusEvent
    isPast: boolean
}

/** One event in the sketch's layout: status, name and description on the left, date and time on the right. */
function ClubEventRow({ event, isPast }: ClubEventRowProps) {
    return (
        <LinkBox
            as="li"
            display="flex"
            alignItems="flex-start"
            gap={{ base: '4', md: '6' }}
            p={{ base: '4', md: '5' }}
            borderBottomWidth="1px"
            borderColor="border"
            _last={{ borderBottomWidth: '0' }}
            transition="background-color 0.15s"
            _hover={{ bg: 'bg.subtle' }}
        >
            <Stack gap="2" flex="1" minW="0">
                <StatusPill isPast={isPast} />

                {/* The title's link covers the whole row, so clicking anywhere opens the event */}
                <Heading as="h3" size="md" letterSpacing="tight" lineClamp="2">
                    <Tooltip
                        content={`View details for ${event.title}`}
                        positioning={{ placement: 'right' }}
                    >
                        <LinkOverlay asChild>
                            <RouterLink to={eventPath(event.id)}>{event.title}</RouterLink>
                        </LinkOverlay>
                    </Tooltip>
                </Heading>

                <Text color="fg.muted" lineClamp="2">
                    {event.description}
                </Text>

                <HStack gap="1.5" color="fg.muted" fontSize="sm">
                    <Icon boxSize="4" flexShrink="0">
                        <PiMapPin aria-hidden />
                    </Icon>
                    <Text>{event.location}</Text>
                </HStack>
            </Stack>

            <Stack gap="1" align="flex-end" textAlign="right" flexShrink="0" fontSize="sm">
                <Text fontWeight="semibold">{formatFullDate(new Date(event.start))}</Text>
                <Text color="fg.muted">{formatTimeRange(event.start, event.end)}</Text>
            </Stack>
        </LinkBox>
    )
}

/** Green "Upcoming" or red "Past" pill. The word is there too, so it doesn't rely on color alone. */
function StatusPill({ isPast }: { isPast: boolean }) {
    return (
        <Badge
            colorPalette={isPast ? 'red' : 'green'}
            variant="subtle"
            rounded="full"
            px="2.5"
            w="fit-content"
        >
            <Box boxSize="2" rounded="full" bg="colorPalette.solid" aria-hidden />
            {isPast ? 'Past' : 'Upcoming'}
        </Badge>
    )
}

/** Shown when a club has no events. */
function NoEvents() {
    return (
        <Center
            py="12"
            px="6"
            rounded="3xl"
            borderWidth="1px"
            borderStyle="dashed"
            borderColor="border"
        >
            <Stack gap="2" align="center" textAlign="center" maxW="sm">
                <Icon boxSize="8" color="fg.muted">
                    <PiCalendarBlank aria-hidden />
                </Icon>
                <Text color="fg.muted">This club hasn't posted any events yet.</Text>
            </Stack>
        </Center>
    )
}
