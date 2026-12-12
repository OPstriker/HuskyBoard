import { Box, Flex, Heading, Stack } from '@chakra-ui/react'
import { useEffect, useMemo } from 'react'
import { Calendar } from '../components/Calendar'
import { FilterSidebar } from '../components/FilterSidebar'
import {
    selectAllTags,
    selectVisibleEvents,
    useClubStore,
    useEventStore,
    useStudentStore,
    useUiStore,
} from '../stores'
import type { Club } from '../types'

export function HomePage() {
    const weekStart = useUiStore((s) => s.weekStart)
    const activeTags = useUiStore((s) => s.activeTags)
    const activeClubIds = useUiStore((s) => s.activeClubIds)
    const previousWeek = useUiStore((s) => s.previousWeek)
    const nextWeek = useUiStore((s) => s.nextWeek)
    const goToDate = useUiStore((s) => s.goToDate)
    const toggleTag = useUiStore((s) => s.toggleTag)
    const setActiveTags = useUiStore((s) => s.setActiveTags)
    const toggleClub = useUiStore((s) => s.toggleClub)
    const setActiveClubIds = useUiStore((s) => s.setActiveClubIds)
    const clearFilters = useUiStore((s) => s.clearFilters)

    const events = useEventStore((s) => s.events)
    const clubs = useClubStore((s) => s.clubs)
    const savedEvents = useStudentStore((s) => s.savedEvents)
    const followedClubIds = useStudentStore((s) => s.followedClubIds)
    const toggleSaved = useStudentStore((s) => s.toggleSaved)

    // Derived values
    const savedEventIds = useMemo(() => new Set(savedEvents.map((s) => s.eventId)), [savedEvents])
    const allTags = useMemo(() => selectAllTags(events), [events])

    const followedClubs = useMemo(() => {
        const clubById = new Map(clubs.map((club) => [club.id, club]))
        return followedClubIds
            .map((id) => clubById.get(id))
            .filter((club): club is Club => club !== undefined)
    }, [clubs, followedClubIds])

    const followedClubIdSet = useMemo(() => new Set(followedClubIds), [followedClubIds])

    // Ignore any previously filtered club that the student has since unfollowed.
    const effectiveActiveClubIds = useMemo(
        () => activeClubIds.filter((id) => followedClubIdSet.has(id)),
        [activeClubIds, followedClubIdSet],
    )

    useEffect(() => {
        if (effectiveActiveClubIds.length !== activeClubIds.length) {
            setActiveClubIds(effectiveActiveClubIds)
        }
    }, [activeClubIds.length, effectiveActiveClubIds, setActiveClubIds])

    const weekEvents = useMemo(
        () => selectVisibleEvents(events, { weekStart, activeTags: [], activeClubIds: [] }),
        [events, weekStart],
    )

    const visibleEvents = useMemo(
        () =>
            selectVisibleEvents(events, {
                weekStart,
                activeTags,
                activeClubIds: effectiveActiveClubIds,
            }),
        [events, weekStart, activeTags, effectiveActiveClubIds],
    )

    const hasActiveFilters = activeTags.length > 0 || effectiveActiveClubIds.length > 0

    return (
        <Flex flex="1" align="stretch">
            <FilterSidebar
                tags={allTags}
                activeTags={activeTags}
                followedClubs={followedClubs}
                activeClubIds={effectiveActiveClubIds}
                onToggleTag={toggleTag}
                onSetActiveTags={setActiveTags}
                onToggleClub={toggleClub}
                onSetActiveClubIds={setActiveClubIds}
                onClearFilters={clearFilters}
            />

            <Box flex="1" minW="0" px={{ base: '4', md: '8' }} py="8">
                <Stack gap="6">
                    <Heading as="h1" size="2xl">
                        All Campus Events
                    </Heading>

                    <Calendar
                        weekStart={weekStart}
                        events={visibleEvents}
                        clubs={clubs}
                        savedEventIds={savedEventIds}
                        hasActiveFilters={hasActiveFilters}
                        totalWeekEvents={weekEvents.length}
                        onClearFilters={clearFilters}
                        onPreviousWeek={previousWeek}
                        onNextWeek={nextWeek}
                        onGoToDate={goToDate}
                        onToggleSaved={toggleSaved}
                    />
                </Stack>
            </Box>
        </Flex>
    )
}
