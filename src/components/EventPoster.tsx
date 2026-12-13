import { Flex, Image, Text } from '@chakra-ui/react'
import type { CampusEvent } from '../types'
import { tagPalette } from '../utils/tagColors'

/** Poster background in the color of the event's first tag (darker yellow, so white text stays readable). */
function posterBackground(tag: string | undefined) {
    const palette = tagPalette(tag)
    return palette === 'yellow' ? 'yellow.700' : `${palette}.600`
}

/** Long titles get a smaller font so they fit on the poster. */
function titleFontSize(title: string, compact: boolean) {
    if (compact) {
        if (title.length > 30) return 'sm'
        if (title.length > 16) return 'md'
        return 'lg'
    }
    if (title.length > 30) return '3xl'
    if (title.length > 16) return '4xl'
    return '5xl'
}

export interface EventPosterProps {
    event: CampusEvent
    clubName: string
    /** Compact sizing for smaller containers like the calendar hover preview. */
    size?: 'sm' | 'md'
}

/**
 * The event's flyer in a 4:5 (Instagram post) frame. Uses `event.posterUrl` when the
 * event has one; otherwise draws a simple flyer from the title, club and date.
 */
export function EventPoster({ event, clubName, size = 'md' }: EventPosterProps) {
    const compact = size === 'sm'

    if (event.posterUrl) {
        return (
            <Image
                src={event.posterUrl}
                alt={`Poster for ${event.title}`}
                w="full"
                h="full"
                aspectRatio="4 / 5"
                objectFit="cover"
            />
        )
    }

    const background = posterBackground(event.tags[0])
    const date = new Date(event.start)
    const month = date.toLocaleDateString('en-US', { month: 'short' })

    return (
        <Flex
            role="img"
            aria-label={`Poster for ${event.title}`}
            direction="column"
            justify="space-between"
            w="full"
            h="full"
            aspectRatio="4 / 5"
            p={compact ? '3' : '8'}
            color="white"
            bg={background}
        >
            <Text
                fontSize={compact ? '2xs' : 'xs'}
                fontWeight="bold"
                textTransform="uppercase"
                letterSpacing="widest"
                opacity="0.9"
                lineClamp={compact ? '2' : undefined}
            >
                {clubName}
            </Text>

            <Text
                fontSize={titleFontSize(event.title, compact)}
                fontWeight="black"
                lineHeight={compact ? '1.05' : '0.95'}
                letterSpacing="tight"
                textTransform="uppercase"
                wordBreak="break-word"
                lineClamp={compact ? '4' : undefined}
            >
                {event.title}
            </Text>

            <Text
                fontSize={compact ? 'sm' : '2xl'}
                fontWeight="black"
                textTransform="uppercase"
                letterSpacing="tight"
            >
                {month} {date.getDate()}
            </Text>
        </Flex>
    )
}
