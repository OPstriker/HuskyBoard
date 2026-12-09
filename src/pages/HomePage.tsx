import { Heading, Stack } from '@chakra-ui/react'
import { useMemo } from 'react'
import { Calendar } from '../components/Calendar'
import {
    selectVisibleEvents,
    useClubStore,
    useEventStore,
    useStudentStore,
    useUiStore,
} from '../stores'

export function HomePage() {
    const weekStart = useUiStore((s) => s.weekStart)
    const activeTags = useUiStore((s) => s.activeTags)
    const activeClubIds = useUiStore((s) => s.activeClubIds)
    const previousWeek = useUiStore((s) => s.previousWeek)
    const nextWeek = useUiStore((s) => s.nextWeek)
    const goToDate = useUiStore((s) => s.goToDate)

    const events = useEventStore((s) => s.events)
    const clubs = useClubStore((s) => s.clubs)
    const savedEvents = useStudentStore((s) => s.savedEvents)
    const toggleSaved = useStudentStore((s) => s.toggleSaved)

    // Derived values
    const savedEventIds = useMemo(() => new Set(savedEvents.map((s) => s.eventId)), [savedEvents])
    const visibleEvents = useMemo(
        () => selectVisibleEvents(events, { weekStart, activeTags, activeClubIds }),
        [events, weekStart, activeTags, activeClubIds],
    )

    return (
        <Stack gap="6">
            <Heading as="h1" size="2xl">
                All Campus Events
            </Heading>
            <Calendar
                weekStart={weekStart}
                events={visibleEvents}
                clubs={clubs}
                savedEventIds={savedEventIds}
                onPreviousWeek={previousWeek}
                onNextWeek={nextWeek}
                onGoToDate={goToDate}
                onToggleSaved={toggleSaved}
            />
        </Stack>
    )
}
