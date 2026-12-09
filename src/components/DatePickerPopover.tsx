import {
    Box,
    Button,
    Flex,
    Grid,
    HStack,
    Icon,
    IconButton,
    Input,
    Popover,
    Portal,
    Stack,
    Text,
} from '@chakra-ui/react'
import { type SubmitEvent, useMemo, useRef, useState } from 'react'
import { PiCalendarBlank, PiCaretLeft, PiCaretRight } from 'react-icons/pi'
import {
    formatFullDate,
    formatIsoDate,
    getMonthGridDays,
    isSameDay,
    parseDateInput,
} from '../utils/calendar'
import { isInWeek } from '../utils/week'
import { Tooltip } from './Tooltip'

const MINI_WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const

export interface DatePickerPopoverProps {
    weekStart: Date
    weekRangeLabel: string
    today: Date
    onSelectDate: (date: Date) => void
}

export function DatePickerPopover({
    weekStart,
    weekRangeLabel,
    today,
    onSelectDate,
}: DatePickerPopoverProps) {
    const [open, setOpen] = useState(false)
    const [viewMonth, setViewMonth] = useState(
        () => new Date(weekStart.getFullYear(), weekStart.getMonth(), 1),
    )
    const [dateText, setDateText] = useState(() => formatIsoDate(weekStart))
    const [inputError, setInputError] = useState<string | null>(null)
    const triggerRef = useRef<HTMLButtonElement>(null)

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) {
            setViewMonth(new Date(weekStart.getFullYear(), weekStart.getMonth(), 1))
            setDateText(formatIsoDate(weekStart))
            setInputError(null)
        }
        setOpen(nextOpen)
    }

    const handleDateInputChange = (value: string) => {
        setDateText(value)
        setInputError(null)
        const parsed = parseDateInput(value)
        if (parsed) {
            setViewMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1))
        }
    }

    const handleDateFormSubmit = (e: SubmitEvent) => {
        e.preventDefault()
        const parsed = parseDateInput(dateText)
        if (!parsed) {
            setInputError('Use YYYY-MM-DD or MM/DD/YYYY')
            return
        }
        onSelectDate(parsed)
        setOpen(false)
    }

    const handlePickDay = (day: Date) => {
        onSelectDate(day)
        setOpen(false)
    }

    const monthGridDays = useMemo(
        () => getMonthGridDays(viewMonth.getFullYear(), viewMonth.getMonth()),
        [viewMonth],
    )

    const monthHeading = viewMonth.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    })

    return (
        <Popover.Root
            open={open}
            onOpenChange={(e) => handleOpenChange(e.open)}
            onInteractOutside={(e) => {
                if (triggerRef.current?.contains(e.target as Node)) {
                    e.preventDefault()
                }
            }}
            positioning={{ placement: 'bottom-start' }}
        >
            <Popover.Anchor asChild>
                <Box display="inline-flex">
                    <Tooltip content="Pick a date or week">
                        <Button
                            ref={triggerRef}
                            variant="outline"
                            size="sm"
                            aria-haspopup="dialog"
                            aria-expanded={open}
                            onClick={() => handleOpenChange(!open)}
                        >
                            <Icon boxSize="4">
                                <PiCalendarBlank aria-hidden />
                            </Icon>
                            {weekRangeLabel}
                        </Button>
                    </Tooltip>
                </Box>
            </Popover.Anchor>

            <Portal>
                <Popover.Positioner>
                    <Popover.Content w="72" p="3" bg="bg" borderColor="border">
                        <Popover.Body p="0">
                            <Stack gap="3">
                                <Box as="form" onSubmit={handleDateFormSubmit}>
                                    <HStack gap="1.5">
                                        <Input
                                            size="xs"
                                            aria-label="Enter a date"
                                            placeholder="YYYY-MM-DD or MM/DD/YYYY"
                                            value={dateText}
                                            onChange={(e) => handleDateInputChange(e.target.value)}
                                        />
                                        <Tooltip content="Jump to entered date">
                                            <Button type="submit" size="xs" variant="outline">
                                                Go
                                            </Button>
                                        </Tooltip>
                                    </HStack>
                                    {inputError && (
                                        <Text fontSize="xs" color="fg.muted" mt="1" role="alert">
                                            {inputError}
                                        </Text>
                                    )}
                                </Box>

                                <Flex justify="space-between" align="center">
                                    <Tooltip content="Previous month">
                                        <IconButton
                                            aria-label="Previous month"
                                            variant="ghost"
                                            size="xs"
                                            onClick={() =>
                                                setViewMonth(
                                                    (m) =>
                                                        new Date(
                                                            m.getFullYear(),
                                                            m.getMonth() - 1,
                                                            1,
                                                        ),
                                                )
                                            }
                                        >
                                            <PiCaretLeft aria-hidden />
                                        </IconButton>
                                    </Tooltip>

                                    <Text fontSize="sm" fontWeight="semibold">
                                        {monthHeading}
                                    </Text>

                                    <Tooltip content="Next month">
                                        <IconButton
                                            aria-label="Next month"
                                            variant="ghost"
                                            size="xs"
                                            onClick={() =>
                                                setViewMonth(
                                                    (m) =>
                                                        new Date(
                                                            m.getFullYear(),
                                                            m.getMonth() + 1,
                                                            1,
                                                        ),
                                                )
                                            }
                                        >
                                            <PiCaretRight aria-hidden />
                                        </IconButton>
                                    </Tooltip>
                                </Flex>

                                <Grid templateColumns="repeat(7, 1fr)" gap="1" textAlign="center">
                                    {MINI_WEEKDAY_LABELS.map((label) => (
                                        <Text
                                            key={label}
                                            fontSize="xs"
                                            fontWeight="medium"
                                            color="fg.muted"
                                            py="0.5"
                                        >
                                            {label}
                                        </Text>
                                    ))}

                                    {monthGridDays.map((day) => {
                                        const isCurrentMonth =
                                            day.getMonth() === viewMonth.getMonth()
                                        const inSelectedWeek = isInWeek(day, weekStart)
                                        const isToday = isSameDay(day, today)
                                        const fullLabel = formatFullDate(day)

                                        return (
                                            <Tooltip
                                                key={formatIsoDate(day)}
                                                content={`Go to week of ${fullLabel}`}
                                            >
                                                <Button
                                                    variant="ghost"
                                                    size="xs"
                                                    px="0"
                                                    minW="0"
                                                    h="7"
                                                    aria-label={fullLabel}
                                                    bg={inSelectedWeek ? 'bg.muted' : 'transparent'}
                                                    color={isCurrentMonth ? 'fg' : 'fg.muted'}
                                                    borderWidth={isToday ? '1px' : '0'}
                                                    borderColor="border.emphasized"
                                                    fontWeight={isToday ? 'bold' : 'normal'}
                                                    onClick={() => handlePickDay(day)}
                                                >
                                                    {day.getDate()}
                                                </Button>
                                            </Tooltip>
                                        )
                                    })}
                                </Grid>
                            </Stack>
                        </Popover.Body>
                    </Popover.Content>
                </Popover.Positioner>
            </Portal>
        </Popover.Root>
    )
}
