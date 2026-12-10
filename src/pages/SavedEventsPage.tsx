import {
    Avatar,
    Box,
    Button,
    Center,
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
import { useMemo, type ReactNode } from 'react'
import {
    PiBookmarkSimple,
    PiBookmarkSimpleFill,
    PiCalendarBlank,
    PiClock,
    PiMapPin,
} from 'react-icons/pi'
import { Link as RouterLink } from 'react-router'
import { Tooltip } from '../components/Tooltip'
import { clubPath, eventPath, ROUTES } from '../routes/paths'
import { sortSavedNewestFirst, useClubStore, useEventStore, useStudentStore } from '../stores'
import type { CampusEvent, Club } from '../types'
import { formatFullDate, formatTimeRange } from '../utils/calendar'
import { toaster } from '../utils/toaster'

/**
 * Saved Events page: every event the student saved, most recently saved first.
 * Clicking a row opens the event page; the club name opens the club's profile.
 */
export function SavedEventsPage() {
    const savedEvents = useStudentStore((s) => s.savedEvents)
    const toggleSaved = useStudentStore((s) => s.toggleSaved)
    const events = useEventStore((s) => s.events)
    const clubs = useClubStore((s) => s.clubs)

    // Skips saved ids whose event no longer exists in the seed data.
    const rows = useMemo(() => {
        const eventsById = new Map(events.map((e) => [e.id, e]))
        return sortSavedNewestFirst(savedEvents).flatMap((saved) => {
            const event = eventsById.get(saved.eventId)
            return event ? [event] : []
        })
    }, [savedEvents, events])

    const clubsById = useMemo(() => new Map(clubs.map((c) => [c.id, c])), [clubs])

    // Same message (and `id`) as unsaving from the event page.
    const handleUnsave = (event: CampusEvent) => {
        toggleSaved(event.id)
        toaster.create({
            id: 'event-saved',
            type: 'info',
            title: 'Removed from saved events',
            description: `${event.title} is no longer in Saved Events.`,
        })
    }

    return (
        <Stack gap="6">
            <Stack gap="1">
                <Heading as="h1" size="2xl">
                    Saved Events
                </Heading>
                {rows.length > 0 && (
                    <Text color="fg.muted">
                        {rows.length} saved {rows.length === 1 ? 'event' : 'events'}, most recently
                        saved first
                    </Text>
                )}
            </Stack>

            {rows.length === 0 ? (
                <EmptyState />
            ) : (
                <Stack
                    as="ul"
                    aria-label="Saved events"
                    gap="0"
                    listStyleType="none"
                    rounded="3xl"
                    borderWidth="1px"
                    borderColor="border"
                    bg="bg"
                    shadow="sm"
                    overflow="hidden"
                >
                    {rows.map((event) => (
                        <SavedEventRow
                            key={event.id}
                            event={event}
                            club={clubsById.get(event.clubId)}
                            onUnsave={() => handleUnsave(event)}
                        />
                    ))}
                </Stack>
            )}
        </Stack>
    )
}

interface SavedEventRowProps {
    event: CampusEvent
    club: Club | undefined
    onUnsave: () => void
}

/** One saved event: club logo, details, and a Saved button to unsave it. */
function SavedEventRow({ event, club, onUnsave }: SavedEventRowProps) {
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

/** Shown when the student hasn't saved any events yet. */
function EmptyState() {
    return (
        <Center
            py="16"
            px="6"
            rounded="3xl"
            borderWidth="1px"
            borderStyle="dashed"
            borderColor="border"
        >
            <Stack gap="3" align="center" textAlign="center" maxW="sm">
                <Icon boxSize="10" color="fg.muted">
                    <PiBookmarkSimple aria-hidden />
                </Icon>
                <Heading as="h2" size="md">
                    No saved events yet
                </Heading>
                <Text color="fg.muted">
                    Save an event from the calendar or its event page and it will show up here.
                </Text>
                <Tooltip content="Back to the All Campus Events calendar">
                    <Button asChild rounded="full" px="5" variant="outline" mt="2">
                        <RouterLink to={ROUTES.home}>Browse events</RouterLink>
                    </Button>
                </Tooltip>
            </Stack>
        </Center>
    )
}
