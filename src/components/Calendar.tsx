import {
    Button,
    Center,
    Flex,
    Grid,
    Heading,
    HStack,
    Icon,
    IconButton,
    Stack,
    Text,
} from '@chakra-ui/react'
import { useMemo } from 'react'
import { TbChevronLeft, TbChevronRight, TbDeviceDesktop } from 'react-icons/tb'
import type { CampusEvent, Club } from '../types'
import { formatIsoDate, formatWeekRange, isSameDay } from '../utils/calendar'
import { daysOfWeek } from '../utils/week'
import { DatePickerPopover } from './DatePickerPopover'
import { EventCard } from './EventCard'
import { Tooltip } from './Tooltip'

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

export interface CalendarProps {
    weekStart: Date
    events: CampusEvent[]
    clubs: Club[]
    savedEventIds: ReadonlySet<string>
    hasActiveFilters?: boolean
    totalWeekEvents?: number
    onClearFilters?: () => void
    onPreviousWeek: () => void
    onNextWeek: () => void
    onGoToDate: (date: Date) => void
    onToggleSaved: (eventId: string) => void
}

/**
 * Render a weekly calendar view given clubs and filtered events.
 */
export function Calendar({
    weekStart,
    events,
    clubs,
    savedEventIds,
    hasActiveFilters = false,
    totalWeekEvents,
    onClearFilters,
    onPreviousWeek,
    onNextWeek,
    onGoToDate,
    onToggleSaved,
}: CalendarProps) {
    const days = useMemo(() => daysOfWeek(weekStart), [weekStart])

    const eventsByDay = useMemo(() => {
        const buckets: CampusEvent[][] = Array.from({ length: 7 }, () => [])
        for (const event of events) {
            const eventDate = new Date(event.start)
            const dayIndex = days.findIndex((day) => isSameDay(day, eventDate))
            if (dayIndex !== -1) {
                buckets[dayIndex].push(event)
            }
        }
        return buckets
    }, [events, days])

    const today = new Date()
    const weekRangeLabel = formatWeekRange(days)

    return (
        <>
            <Center
                display={{ base: 'flex', lg: 'none' }}
                role="alert"
                py="16"
                px="6"
                rounded="xl"
                borderWidth="1px"
                borderStyle="dashed"
                borderColor="border"
                bg="bg.subtle"
            >
                <Stack gap="3" align="center" textAlign="center" maxW="md">
                    <Icon boxSize="10" color="fg.muted">
                        <TbDeviceDesktop aria-hidden />
                    </Icon>
                    <Heading as="h2" size="lg" letterSpacing="tight">
                        Calendar is not supported on mobile viewports
                    </Heading>
                    <Text fontSize="sm" color="fg.muted" lineHeight="tall">
                        The weekly calendar view requires a larger screen (at least 1024px wide).
                        Resize your browser window or open HuskyBoard on a desktop screen, or use
                        the navigation bar to browse clubs and saved events.
                    </Text>
                </Stack>
            </Center>

            <Stack display={{ base: 'none', lg: 'flex' }} gap="4" w="full">
                <Flex
                    justify="space-between"
                    align="center"
                    wrap="wrap"
                    gap="3"
                    aria-label="Calendar navigation"
                >
                    <HStack gap="2" wrap="wrap" colorPalette="gray">
                        <Tooltip content="Previous week">
                            <IconButton
                                aria-label="Previous week"
                                variant="outline"
                                size="sm"
                                onClick={onPreviousWeek}
                            >
                                <TbChevronLeft aria-hidden />
                            </IconButton>
                        </Tooltip>

                        <DatePickerPopover
                            weekStart={weekStart}
                            weekRangeLabel={weekRangeLabel}
                            today={today}
                            onSelectDate={onGoToDate}
                        />

                        <Tooltip content="Next week">
                            <IconButton
                                aria-label="Next week"
                                variant="outline"
                                size="sm"
                                onClick={onNextWeek}
                            >
                                <TbChevronRight aria-hidden />
                            </IconButton>
                        </Tooltip>

                        <Tooltip content="Jump to current week">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onGoToDate(new Date())}
                            >
                                Today
                            </Button>
                        </Tooltip>
                    </HStack>

                    {hasActiveFilters && (
                        <HStack gap="2" role="status" aria-live="polite" aria-atomic="true">
                            {events.length === 0 ? (
                                <>
                                    <Text fontSize="sm" color="fg.muted">
                                        No events match your filters this week
                                    </Text>
                                    {onClearFilters && (
                                        <Tooltip content="Clear all active filters">
                                            <Button
                                                size="xs"
                                                variant="outline"
                                                onClick={onClearFilters}
                                            >
                                                Clear filters
                                            </Button>
                                        </Tooltip>
                                    )}
                                </>
                            ) : (
                                <Text fontSize="sm" color="fg.muted">
                                    Showing {events.length} of {totalWeekEvents ?? events.length}{' '}
                                    {(totalWeekEvents ?? events.length) === 1 ? 'event' : 'events'}
                                </Text>
                            )}
                        </HStack>
                    )}
                </Flex>

                <Grid
                    templateColumns="repeat(7, minmax(0, 1fr))"
                    borderWidth="1px"
                    borderColor="border"
                    rounded="lg"
                    overflow="hidden"
                    bg="bg"
                >
                    {days.map((day, index) => {
                        const dayEvents = eventsByDay[index]
                        const isToday = isSameDay(day, today)
                        const dayRegionLabel = day.toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'short',
                            day: 'numeric',
                        })

                        return (
                            <Flex
                                key={formatIsoDate(day)}
                                role="region"
                                aria-label={dayRegionLabel}
                                direction="column"
                                minW="0"
                                borderRightWidth={index < 6 ? '1px' : '0'}
                                borderColor="border"
                            >
                                <Flex
                                    direction="column"
                                    align="center"
                                    gap="1"
                                    px="2"
                                    py="2.5"
                                    borderBottomWidth="1px"
                                    borderColor="border"
                                    bg={isToday ? 'colorPalette.subtle' : 'bg.subtle'}
                                >
                                    <Text
                                        fontSize="xs"
                                        fontWeight="semibold"
                                        color="fg.muted"
                                        textTransform="uppercase"
                                        letterSpacing="wider"
                                    >
                                        {WEEKDAY_LABELS[index]}
                                    </Text>
                                    <Center
                                        w="7"
                                        h="7"
                                        rounded="full"
                                        bg={isToday ? 'colorPalette.solid' : 'transparent'}
                                        color={isToday ? 'colorPalette.contrast' : 'fg'}
                                        fontSize="sm"
                                        fontWeight={isToday ? 'bold' : 'medium'}
                                    >
                                        {day.getDate()}
                                    </Center>
                                </Flex>

                                <Stack
                                    gap="2"
                                    p="2"
                                    overflowY="auto"
                                    h="calc(100vh - 280px)"
                                    minH="440px"
                                    flex="1"
                                >
                                    {dayEvents.length === 0 ? (
                                        <Text
                                            fontSize="xs"
                                            color="fg.muted"
                                            textAlign="center"
                                            py="6"
                                        >
                                            No events
                                        </Text>
                                    ) : (
                                        dayEvents.map((event) => (
                                            <EventCard
                                                key={event.id}
                                                event={event}
                                                clubName={
                                                    clubs.find((c) => c.id === event.clubId)
                                                        ?.name ?? event.clubId
                                                }
                                                isSaved={savedEventIds.has(event.id)}
                                                onToggleSaved={() => onToggleSaved(event.id)}
                                            />
                                        ))
                                    )}
                                </Stack>
                            </Flex>
                        )
                    })}
                </Grid>
            </Stack>
        </>
    )
}
