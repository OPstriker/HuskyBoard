import {
    Avatar,
    Badge,
    Box,
    Button,
    Flex,
    Grid,
    Heading,
    HStack,
    Icon,
    Link,
    Stack,
    Text,
} from '@chakra-ui/react'
import type { ReactNode } from 'react'
import {
    PiArrowLeft,
    PiBookmarkSimple,
    PiBookmarkSimpleFill,
    PiCalendarBlank,
    PiCheck,
    PiClock,
    PiDownloadSimple,
    PiMapPin,
    PiPlus,
} from 'react-icons/pi'
import { Link as RouterLink, useParams } from 'react-router'
import { EventPoster } from '../components/EventPoster'
import { Tooltip } from '../components/Tooltip'
import { clubPath, ROUTES } from '../routes/paths'
import {
    selectClubById,
    selectEventById,
    selectIsFollowing,
    selectIsSaved,
    useClubStore,
    useEventStore,
    useStudentStore,
} from '../stores'
import { formatFullDate, formatTimeRange } from '../utils/calendar'
import { downloadIcs } from '../utils/ics'
import { toaster } from '../utils/toaster'

/**
 * Event Page (Screen 2): the club with a Follow button, the event's date, time,
 * location, poster, description and tags, and Save and Download (.ics) buttons.
 */
export function EventDetailPage() {
    const { eventId } = useParams()
    const event = useEventStore(selectEventById(eventId))
    const club = useClubStore(selectClubById(event?.clubId))
    const isSaved = useStudentStore(selectIsSaved(eventId ?? ''))
    const isFollowing = useStudentStore(selectIsFollowing(event?.clubId ?? ''))
    const toggleSaved = useStudentStore((s) => s.toggleSaved)
    const toggleFollow = useStudentStore((s) => s.toggleFollow)

    if (!event) {
        return <EventNotFound />
    }

    const clubName = club?.name ?? event.clubId

    // Each handler shows a message so every action has a visible result.
    // The `id` makes a new message replace the old one instead of stacking up.
    const handleToggleSaved = () => {
        toggleSaved(event.id)
        toaster.create({
            id: 'event-saved',
            ...(isSaved
                ? {
                      type: 'info',
                      title: 'Removed from saved events',
                      description: `${event.title} is no longer in Saved Events.`,
                  }
                : {
                      type: 'success',
                      title: 'Event saved',
                      description: `Find ${event.title} anytime in Saved Events.`,
                  }),
        })
    }

    const handleToggleFollow = () => {
        if (!club) return
        toggleFollow(club.id)
        toaster.create({
            id: 'club-follow',
            ...(isFollowing
                ? {
                      type: 'info',
                      title: `Unfollowed ${club.name}`,
                      description: 'Their events are no longer in your Following filter.',
                  }
                : {
                      type: 'success',
                      title: `Following ${club.name}`,
                      description: 'Their events now show up under Following on the calendar.',
                  }),
        })
    }

    const handleDownload = () => {
        const fileName = downloadIcs(event, clubName)
        toaster.create({
            id: 'ics-download',
            type: 'success',
            title: 'Calendar file created',
            description: `${fileName} was downloaded. Open it to add this event to your calendar.`,
        })
    }

    return (
        <Stack gap="6">
            <BackToCalendarLink />

            {/* Header: club, title, Save / Download, date / time / location */}
            <Stack gap="4">
                <HStack gap="3" wrap="wrap">
                    <Avatar.Root size="sm" variant="solid">
                        <Avatar.Fallback name={clubName} />
                        {club?.logoUrl && <Avatar.Image src={club.logoUrl} />}
                    </Avatar.Root>

                    {club ? (
                        <Tooltip content={`View ${club.name}'s profile`}>
                            <Link asChild fontWeight="semibold" color="fg">
                                <RouterLink to={clubPath(club.id)}>{club.name}</RouterLink>
                            </Link>
                        </Tooltip>
                    ) : (
                        <Text fontWeight="semibold">{clubName}</Text>
                    )}

                    {club && (
                        <Tooltip
                            content={
                                isFollowing
                                    ? `Unfollow ${club.name}`
                                    : `Follow ${club.name} to see its events in the Following filter`
                            }
                        >
                            <Button
                                size="xs"
                                rounded="full"
                                px="3"
                                variant={isFollowing ? 'solid' : 'outline'}
                                aria-pressed={isFollowing}
                                onClick={handleToggleFollow}
                            >
                                {isFollowing ? <PiCheck aria-hidden /> : <PiPlus aria-hidden />}
                                {isFollowing ? 'Following' : 'Follow'}
                            </Button>
                        </Tooltip>
                    )}
                </HStack>

                <Flex justify="space-between" align="center" gap="4" wrap="wrap">
                    <Heading
                        as="h1"
                        size={{ base: '3xl', md: '4xl' }}
                        letterSpacing="tight"
                        lineHeight="1.1"
                    >
                        {event.title}
                    </Heading>

                    <HStack gap="2" flexShrink="0">
                        <Tooltip content={isSaved ? 'Remove from saved events' : 'Save this event'}>
                            <Button
                                rounded="full"
                                px="5"
                                variant={isSaved ? 'solid' : 'outline'}
                                aria-pressed={isSaved}
                                onClick={handleToggleSaved}
                            >
                                {isSaved ? (
                                    <PiBookmarkSimpleFill aria-hidden />
                                ) : (
                                    <PiBookmarkSimple aria-hidden />
                                )}
                                {isSaved ? 'Saved' : 'Save'}
                            </Button>
                        </Tooltip>

                        <Tooltip content="Download a calendar file for Google or Apple Calendar">
                            <Button
                                rounded="full"
                                px="5"
                                variant="outline"
                                onClick={handleDownload}
                            >
                                <PiDownloadSimple aria-hidden />
                                Download (.ics)
                            </Button>
                        </Tooltip>
                    </HStack>
                </Flex>

                <Flex wrap="wrap" gap="2">
                    <InfoChip icon={<PiCalendarBlank aria-hidden />}>
                        {formatFullDate(new Date(event.start))}
                    </InfoChip>
                    <InfoChip icon={<PiClock aria-hidden />}>
                        {formatTimeRange(event.start, event.end)}
                    </InfoChip>
                    <InfoChip icon={<PiMapPin aria-hidden />}>{event.location}</InfoChip>
                </Flex>
            </Stack>

            {/* Post-style card: the flyer on the left, description and tags on the right */}
            <Grid
                templateColumns={{ base: '1fr', md: 'minmax(0, 400px) minmax(0, 1fr)' }}
                rounded="3xl"
                borderWidth="1px"
                borderColor="border"
                bg="bg"
                shadow="sm"
                overflow="hidden"
            >
                <Box
                    borderColor="border"
                    borderBottomWidth={{ base: '1px', md: '0' }}
                    borderRightWidth={{ base: '0', md: '1px' }}
                >
                    <EventPoster event={event} clubName={clubName} />
                </Box>

                <Flex direction="column" justify="space-between" gap="6" p={{ base: '6', md: '8' }}>
                    <Stack gap="3">
                        <Heading as="h2" size="md" letterSpacing="tight">
                            About this event
                        </Heading>
                        <Text whiteSpace="pre-line" lineHeight="tall">
                            {event.description}
                        </Text>
                    </Stack>

                    {event.tags.length > 0 && (
                        <HStack gap="2" wrap="wrap" aria-label="Tags">
                            {event.tags.map((tag) => (
                                <Badge
                                    key={tag}
                                    variant="outline"
                                    size="lg"
                                    rounded="full"
                                    px="3"
                                    fontWeight="medium"
                                >
                                    {tag}
                                </Badge>
                            ))}
                        </HStack>
                    )}
                </Flex>
            </Grid>
        </Stack>
    )
}

/** One rounded "pill" in the date / time / location row. */
function InfoChip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
    return (
        <HStack
            gap="2"
            px="3.5"
            py="1.5"
            rounded="full"
            bg="bg"
            borderWidth="1px"
            borderColor="border"
            fontSize="sm"
        >
            <Icon boxSize="4" color="fg.muted">
                {icon}
            </Icon>
            <Text>{children}</Text>
        </HStack>
    )
}

function BackToCalendarLink() {
    return (
        <Box>
            <Tooltip content="Back to the All Campus Events calendar">
                <Button asChild variant="ghost" size="sm" rounded="full" color="fg.muted" ms="-3">
                    <RouterLink to={ROUTES.home}>
                        <PiArrowLeft aria-hidden />
                        All Campus Events
                    </RouterLink>
                </Button>
            </Tooltip>
        </Box>
    )
}

/** Shown when the URL has an event id that doesn't exist. */
function EventNotFound() {
    return (
        <Stack gap="4">
            <BackToCalendarLink />
            <Heading as="h1" size="2xl">
                Event not found
            </Heading>
            <Text>This event doesn't exist or may have been removed.</Text>
        </Stack>
    )
}
