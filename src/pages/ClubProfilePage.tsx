import {
    Avatar,
    Box,
    Button,
    Center,
    Collapsible,
    Flex,
    Heading,
    HStack,
    Icon,
    LinkBox,
    LinkOverlay,
    Stack,
    Text,
} from '@chakra-ui/react'
import { type ReactNode, useState } from 'react'
import { PiArrowLeft, PiCalendarBlank, PiCaretRight, PiClock, PiMapPin } from 'react-icons/pi'
import { Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router'
import { EventPoster } from '../components/EventPoster'
import { FollowClubButton } from '../components/FollowClubButton'
import { TagBadge } from '../components/TagBadge'
import { Tooltip } from '../components/Tooltip'
import { eventPath, ROUTES } from '../routes/paths'
import { selectClubById, selectClubEventGroups, useClubStore, useEventStore } from '../stores'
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

    const { upcoming, past } = selectClubEventGroups(events, club.id, now)
    const hasEvents = upcoming.length > 0 || past.length > 0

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

            {/* Upcoming events are always shown; past events are tucked into a disclosure */}
            <Stack gap="4">
                <Heading as="h2" size="xl" letterSpacing="tight">
                    Upcoming events
                </Heading>

                {!hasEvents ? (
                    <NoEvents />
                ) : upcoming.length === 0 ? (
                    <Text color="fg.muted">No upcoming events.</Text>
                ) : (
                    <ClubEventList
                        events={upcoming}
                        clubName={club.name}
                        aria-label={`${club.name} upcoming events`}
                    />
                )}

                {past.length > 0 && (
                    <PastEvents
                        events={past}
                        clubName={club.name}
                        aria-label={`${club.name} past events`}
                    />
                )}
            </Stack>
        </Stack>
    )
}

interface ClubEventListProps {
    events: CampusEvent[]
    clubName: string
    'aria-label': string
    isPast?: boolean
}

/** The rounded card of event rows used for both upcoming and past events. */
function ClubEventList({
    events,
    clubName,
    'aria-label': ariaLabel,
    isPast = false,
}: ClubEventListProps) {
    return (
        <Stack
            as="ul"
            aria-label={ariaLabel}
            gap="0"
            listStyleType="none"
            rounded="3xl"
            borderWidth="1px"
            borderColor="border"
            bg="bg"
            shadow="sm"
            overflow="hidden"
        >
            {events.map((event) => (
                <ClubEventRow key={event.id} event={event} clubName={clubName} isPast={isPast} />
            ))}
        </Stack>
    )
}

/**
 * Past events, hidden until the student opens them. The rows aren't rendered
 * at all while closed (lazyMount + unmountOnExit).
 */
function PastEvents({ events, clubName, 'aria-label': ariaLabel }: ClubEventListProps) {
    const [open, setOpen] = useState(false)

    return (
        <Collapsible.Root
            open={open}
            onOpenChange={(details) => setOpen(details.open)}
            lazyMount
            unmountOnExit
        >
            <Tooltip content={open ? 'Hide past events' : 'Show past events'}>
                <Collapsible.Trigger asChild>
                    <Button variant="ghost" size="sm" rounded="full" color="fg.muted" ms="-3">
                        <Collapsible.Indicator
                            display="inline-flex"
                            transition="transform 0.2s"
                            _open={{ transform: 'rotate(90deg)' }}
                        >
                            <PiCaretRight aria-hidden />
                        </Collapsible.Indicator>
                        Past events ({events.length})
                    </Button>
                </Collapsible.Trigger>
            </Tooltip>

            <Collapsible.Content pt="3">
                <ClubEventList events={events} clubName={clubName} aria-label={ariaLabel} isPast />
            </Collapsible.Content>
        </Collapsible.Root>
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
    clubName: string
    isPast: boolean
}

/**
 * A compact version of the event page's post card: the poster on the left,
 * then the title, date, time, location, a short description and the tags.
 */
function ClubEventRow({ event, clubName, isPast }: ClubEventRowProps) {
    return (
        <LinkBox
            as="li"
            display="flex"
            alignItems="stretch"
            gap={{ base: '4', md: '5' }}
            p={{ base: '3', md: '4' }}
            borderBottomWidth="1px"
            borderColor="border"
            _last={{ borderBottomWidth: '0' }}
            transition="background-color 0.15s"
            _hover={{ bg: 'bg.subtle' }}
        >
            {/* Past posters are grayed out a little, so they read as "already happened" */}
            <Box
                w={{ base: '24', md: '32' }}
                flexShrink="0"
                alignSelf="flex-start"
                rounded="xl"
                overflow="hidden"
                borderWidth="1px"
                borderColor="border"
                filter={isPast ? 'grayscale(0.7)' : undefined}
            >
                <EventPoster event={event} clubName={clubName} size="sm" />
            </Box>

            <Flex direction="column" justify="space-between" gap="3" flex="1" minW="0">
                <Stack gap="1.5">
                    {/* The title's link covers the whole row, so clicking anywhere opens the event */}
                    <Heading
                        as="h3"
                        size="md"
                        letterSpacing="tight"
                        lineClamp="2"
                        color={isPast ? 'fg.muted' : undefined}
                    >
                        <Tooltip
                            content={`View details for ${event.title}`}
                            positioning={{ placement: 'right' }}
                        >
                            <LinkOverlay asChild>
                                <RouterLink to={eventPath(event.id)}>{event.title}</RouterLink>
                            </LinkOverlay>
                        </Tooltip>
                    </Heading>

                    <Flex wrap="wrap" columnGap="4" rowGap="1" color="fg.muted" fontSize="sm">
                        <Detail icon={<PiCalendarBlank aria-hidden />}>
                            {formatFullDate(new Date(event.start))}
                        </Detail>
                        <Detail icon={<PiClock aria-hidden />}>
                            {formatTimeRange(event.start, event.end)}
                        </Detail>
                        <Detail icon={<PiMapPin aria-hidden />}>{event.location}</Detail>
                    </Flex>

                    <Text color="fg.muted" fontSize="sm" lineClamp="2">
                        {event.description}
                    </Text>
                </Stack>

                {event.tags.length > 0 && (
                    <HStack gap="1.5" wrap="wrap">
                        {event.tags.map((tag) => (
                            <TagBadge key={tag} tag={tag} />
                        ))}
                    </HStack>
                )}
            </Flex>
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
