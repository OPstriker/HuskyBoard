import { Badge, Box, Flex, HStack, Icon, IconButton, Link, Text } from '@chakra-ui/react'
import { TbBookmark, TbBookmarkFilled, TbMapPin } from 'react-icons/tb'
import { Link as RouterLink } from 'react-router'
import { eventPath } from '../routes/paths'
import type { CampusEvent } from '../types'
import { formatTimeRange } from '../utils/calendar'
import { tagPalette } from '../utils/tagColors'
import { EventPreviewTooltip } from './EventPreviewTooltip'
import { TagBadge } from './TagBadge'
import { Tooltip } from './Tooltip'

const MAX_VISIBLE_TAGS = 2

export interface EventCardProps {
    event: CampusEvent
    clubName: string
    isSaved: boolean
    onToggleSaved: () => void
}

export function EventCard({ event, clubName, isSaved, onToggleSaved }: EventCardProps) {
    const visibleTags = event.tags.slice(0, MAX_VISIBLE_TAGS)
    const overflowCount = event.tags.length - visibleTags.length
    const timeLabel = formatTimeRange(event.start, event.end)
    // A stripe down the left side in the color of the event's first tag
    const stripeColor = `${tagPalette(event.tags[0])}.solid`

    return (
        <Box
            position="relative"
            rounded="md"
            borderWidth="1px"
            borderColor="border"
            borderLeftWidth="4px"
            borderLeftColor={stripeColor}
            bg="bg"
            transition="background-color 0.15s, border-color 0.15s"
            _hover={{
                bg: 'bg.subtle',
                borderColor: 'border.emphasized',
                borderLeftColor: stripeColor,
            }}
        >
            <EventPreviewTooltip event={event} clubName={clubName}>
                <Link
                    asChild
                    display="block"
                    p="2.5"
                    rounded="md"
                    color="inherit"
                    textDecoration="none"
                    _hover={{ textDecoration: 'none' }}
                >
                    <RouterLink to={eventPath(event.id)}>
                        <Text fontSize="xs" fontWeight="medium" color="fg.muted" pr="7">
                            {timeLabel}
                        </Text>

                        <Text
                            fontSize="sm"
                            fontWeight="semibold"
                            lineHeight="short"
                            lineClamp="2"
                            mt="1"
                        >
                            {event.title}
                        </Text>

                        <Text fontSize="xs" color="fg.muted" truncate mt="1">
                            {clubName}
                        </Text>

                        <HStack gap="1" mt="1" color="fg.muted">
                            <Icon boxSize="3" flexShrink="0">
                                <TbMapPin aria-hidden />
                            </Icon>
                            <Text fontSize="xs" truncate>
                                {event.location}
                            </Text>
                        </HStack>

                        {event.tags.length > 0 && (
                            <Flex wrap="wrap" gap="1" mt="2">
                                {visibleTags.map((tag) => (
                                    <TagBadge key={tag} tag={tag} />
                                ))}
                                {overflowCount > 0 && (
                                    <Badge
                                        colorPalette="gray"
                                        size="sm"
                                        variant="outline"
                                        rounded="full"
                                        fontWeight="normal"
                                        color="fg.muted"
                                    >
                                        +{overflowCount}
                                    </Badge>
                                )}
                            </Flex>
                        )}
                    </RouterLink>
                </Link>
            </EventPreviewTooltip>

            <Box position="absolute" top="1.5" right="1.5">
                <Tooltip content={isSaved ? 'Remove from saved events' : 'Save event'}>
                    <IconButton
                        variant="ghost"
                        size="2xs"
                        aria-label={
                            isSaved
                                ? `Remove ${event.title} from saved events`
                                : `Save ${event.title}`
                        }
                        aria-pressed={isSaved}
                        color={isSaved ? 'colorPalette.solid' : 'fg.muted'}
                        onClick={onToggleSaved}
                    >
                        {isSaved ? <TbBookmarkFilled aria-hidden /> : <TbBookmark aria-hidden />}
                    </IconButton>
                </Tooltip>
            </Box>
        </Box>
    )
}
