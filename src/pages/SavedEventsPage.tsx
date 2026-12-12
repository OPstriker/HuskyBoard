import { Button, Center, Heading, Icon, Stack, Text } from '@chakra-ui/react'
import { useMemo } from 'react'
import { PiBookmarkSimple } from 'react-icons/pi'
import { Link as RouterLink } from 'react-router'
import { SavedEventRow } from '../components/SavedEventRow'
import { Tooltip } from '../components/Tooltip'
import { ROUTES } from '../routes/paths'
import { sortSavedNewestFirst, useClubStore, useEventStore, useStudentStore } from '../stores'
import type { CampusEvent } from '../types'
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
